
import json
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path, PurePosixPath

import config


class AgentError(Exception):
    """Expected user-facing agent error."""


def api_request(
    url: str,
    token: str,
    service: str,
    payload: dict | None = None,
    method: str | None = None,
) -> dict:
    body = json.dumps(payload).encode("utf-8") if payload is not None else None

    headers = {
        "Content-Type": "application/json",
        "User-Agent": "simple-python-coding-agent",
    }

    if service == "GitHub":
        headers["Authorization"] = f"Bearer {token}"
        headers["Accept"] = "application/vnd.github+json"
        headers["X-GitHub-Api-Version"] = "2022-11-28"

    elif service == "Gemini":
        headers["x-goog-api-key"] = token
        headers["Accept"] = "application/json"

    request = urllib.request.Request(
        url,
        data=body,
        headers=headers,
        method=method or ("POST" if payload is not None else "GET"),
    )

    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            return json.loads(response.read().decode("utf-8"))

    except urllib.error.HTTPError as error:
        details = error.read().decode("utf-8", errors="replace")
        raise AgentError(
            f"{service} request failed with HTTP {error.code}: {details}"
        ) from None

    except urllib.error.URLError as error:
        raise AgentError(
            f"{service} request failed: {error.reason}"
        ) from None

    except (UnicodeDecodeError, json.JSONDecodeError):
        raise AgentError(
            f"{service} returned an invalid response."
        ) from None

    except TimeoutError:
        raise AgentError(
            f"{service} request timed out."
        ) from None


def require_settings():
    def required(name, value):
        if not value:
            raise AgentError(f"Set {name} in .env.")
        return value

    return (
        required("GITHUB_TOKEN", config.GITHUB_TOKEN),
        required("GITHUB_OWNER", config.GITHUB_OWNER),
        required("GITHUB_REPO", config.GITHUB_REPO),
        required("GITHUB_BRANCH", config.GITHUB_BRANCH),
        required("GEMINI_API_KEY", config.GEMINI_API_KEY),
    )


def load_task(task_file: Path):
    if not task_file.is_file():
        raise AgentError(
            "task.json was not found. Add it with a top-level 'tasks' array."
        )

    try:
        data = json.loads(task_file.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        raise AgentError(
            f"task.json is invalid JSON: {error.msg} (line {error.lineno})."
        ) from None

    tasks = data.get("tasks") if isinstance(data, dict) else None

    if not isinstance(tasks, list):
        raise AgentError("task.json must contain a 'tasks' array.")

    for index, task in enumerate(tasks):
        if (
            isinstance(task, dict)
            and str(task.get("status", "")).upper() == "PENDING"
        ):
            if not task.get("id") or not isinstance(
                task.get("description"), str
            ):
                raise AgentError(
                    "Every pending task needs an 'id' and a text 'description'."
                )

            return data, index

    return data, None


def generate_files(task_id: str, description: str, api_key: str):
    prompt = (
        "You are a careful coding assistant. Implement the coding task "
        "in the project. Return only valid JSON with this exact structure: "
        '{"files":[{"path":"relative/path.py",'
        '"content":"complete file contents"}]}. '
        "Include every file to create or update. "
        "Do not use markdown fences or include explanations. "
        "Use project-relative paths. Do not include task.json. "
        "Do not include .env files, secrets, or credentials.\n\n"
        f"Task ID: {task_id}\n"
        f"Task description: {description}"
    )

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"{config.GEMINI_MODEL}:generateContent"
    )

    response = api_request(
        url,
        api_key,
        "Gemini",
        {
            "contents": [
                {
                    "parts": [
                        {"text": prompt}
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.2,
                "responseMimeType": "application/json",
            },
        },
    )

    try:
        content = response["candidates"][0]["content"]["parts"][0]["text"]
        result = json.loads(content)
        files = result["files"]

    except (KeyError, IndexError, TypeError, ValueError):
        raise AgentError(
            "Gemini did not return valid JSON in the required files format."
        ) from None

    if not isinstance(files, list) or not files:
        raise AgentError("Gemini did not generate any files.")

    validated_files = []
    seen_paths = set()

    for item in files:
        if not isinstance(item, dict):
            raise AgentError("Gemini returned an invalid file entry.")

        path = item.get("path")
        content = item.get("content")

        if not isinstance(path, str) or not isinstance(content, str):
            raise AgentError(
                "Each generated file needs a text path and content."
            )

        file_path = PurePosixPath(path)
        reserved = {part.casefold() for part in file_path.parts}

        if (
            not path
            or not file_path.parts
            or "\\" in path
            or file_path.is_absolute()
            or ".." in file_path.parts
            or ":" in file_path.parts[0]
            or ".git" in reserved
            or ".env" in reserved
            or path.casefold() == "task.json"
            or path.casefold() in seen_paths
        ):
            raise AgentError(
                f"Gemini returned an unsafe or duplicate path: {path!r}."
            )

        seen_paths.add(path.casefold())

        validated_files.append({
            "path": path,
            "content": content,
        })

    return validated_files


def commit_files(
    files,
    message,
    token,
    owner,
    repo,
    branch,
):
    repository_url = (
        f"https://api.github.com/repos/"
        f"{urllib.parse.quote(owner, safe='')}/"
        f"{urllib.parse.quote(repo, safe='')}"
    )

    encoded_branch = urllib.parse.quote(branch, safe="")

    # Get current branch reference
    reference = api_request(
        f"{repository_url}/git/ref/heads/{encoded_branch}",
        token,
        "GitHub",
    )

    parent_sha = reference["object"]["sha"]

    # Get latest commit
    parent = api_request(
        f"{repository_url}/git/commits/{parent_sha}",
        token,
        "GitHub",
    )

    base_tree = parent["tree"]["sha"]

    # Create file blobs
    tree_entries = []

    for file in files:
        blob = api_request(
            f"{repository_url}/git/blobs",
            token,
            "GitHub",
            {
                "content": file["content"],
                "encoding": "utf-8",
            },
        )

        tree_entries.append({
            "path": file["path"],
            "mode": "100644",
            "type": "blob",
            "sha": blob["sha"],
        })

    # Create new tree
    tree = api_request(
        f"{repository_url}/git/trees",
        token,
        "GitHub",
        {
            "base_tree": base_tree,
            "tree": tree_entries,
        },
    )

    # Create commit
    commit = api_request(
        f"{repository_url}/git/commits",
        token,
        "GitHub",
        {
            "message": message,
            "tree": tree["sha"],
            "parents": [parent_sha],
        },
    )

    # Update branch reference
    api_request(
        f"{repository_url}/git/refs/heads/{encoded_branch}",
        token,
        "GitHub",
        {
            "sha": commit["sha"],
            "force": False,
        },
        method="PATCH",
    )


def make_commit_message(task_id: str, description: str):
    safe_id = " ".join(task_id.split())[:16]
    prefix = f"Implement task {safe_id}: "
    summary = " ".join(description.split())
    available = max(1, 72 - len(prefix))

    return prefix + summary[:available].rstrip()


def run_agent():
    task_file = config.PROJECT_DIR / "task.json"

    data, task_index = load_task(task_file)

    if task_index is None:
        print("No pending tasks.")
        return

    task = data["tasks"][task_index]

    task_id = str(task["id"])
    description = task["description"].strip()

    if not description:
        raise AgentError("The pending task description cannot be empty.")

    token, owner, repo, branch, gemini_key = require_settings()

    print(f"Starting task: {task_id}")
    print("Generating code using Google Gemini...")

    files = generate_files(
        task_id,
        description,
        gemini_key,
    )

    # Mark task as completed
    updated_data = dict(data)
    updated_tasks = [dict(item) for item in data["tasks"]]

    updated_tasks[task_index]["status"] = "COMPLETED"
    updated_data["tasks"] = updated_tasks

    # Add updated task.json to commit
    files.append({
        "path": "task.json",
        "content": json.dumps(
            updated_data,
            indent=2,
            ensure_ascii=False,
        ) + "\n",
    })

    message = make_commit_message(task_id, description)

    print("Pushing generated code to GitHub...")

    commit_files(
        files,
        message,
        token,
        owner,
        repo,
        branch,
    )

    # Save generated files locally after successful push
    for file in files:
        destination = config.PROJECT_DIR.joinpath(
            *PurePosixPath(file["path"]).parts
        )

        destination.parent.mkdir(
            parents=True,
            exist_ok=True,
        )

        destination.write_text(
            file["content"],
            encoding="utf-8",
        )

    print(
        f"Task {task_id} completed and pushed to "
        f"{owner}/{repo} ({branch})."
    )


if __name__ == "__main__":
    try:
        run_agent()

    except AgentError as error:
        print(f"Error: {error}")

    except OSError as error:
        print(
            f"Error reading or writing project files: "
            f"{error.strerror or 'file operation failed'}."
        )
