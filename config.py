import urllib.request
import urllib.error

print("Token loaded:", bool(GITHUB_TOKEN))

req = urllib.request.Request(
    "https://api.github.com/user",
    headers={
        "Authorization": f"Bearer {GITHUB_TOKEN}",
        "Accept": "application/vnd.github+json"
    }
)

try:
    response = urllib.request.urlopen(req)
    print("GitHub authentication: SUCCESS", response.status)
except urllib.error.HTTPError as e:
    print("GitHub authentication: FAILED", e.code)