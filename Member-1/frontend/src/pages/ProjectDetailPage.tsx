import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { GitHubRepositoryRef, Project, Run, Task } from '@autodev/shared';
import { apiFetch } from '../api/client';

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [repos, setRepos] = useState<GitHubRepositoryRef[]>([]);
  const [ghToken, setGhToken] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) return;
    apiFetch<Project>(`/projects/${projectId}`).then((r) => r.success && setProject(r.data));
    apiFetch<Task[]>(`/projects/${projectId}/tasks`).then((r) => r.success && setTasks(r.data));
    apiFetch<Run[]>(`/projects/${projectId}/runs`).then((r) => r.success && setRuns(r.data));
  }, [projectId]);

  async function handleConnectGitHub(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch<{ message: string }>(`/projects/${projectId}/github/token`, {
      method: 'POST',
      body: JSON.stringify({ token: ghToken }),
    });
    setMessage(res.success ? res.data.message : res.error.message);
    setGhToken('');
  }

  async function handleLoadRepos() {
    const res = await apiFetch<GitHubRepositoryRef[]>(`/projects/${projectId}/github/repos`);
    if (res.success) setRepos(res.data);
    else setMessage(res.error.message);
  }

  async function handleSelectRepo(repo: GitHubRepositoryRef) {
    const res = await apiFetch<Project>(`/projects/${projectId}/github/repo`, {
      method: 'POST',
      body: JSON.stringify(repo),
    });
    if (res.success) {
      setProject(res.data);
      setMessage(`Selected ${repo.fullName}`);
    }
  }

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch<Task>(`/projects/${projectId}/tasks`, {
      method: 'POST',
      body: JSON.stringify({ title: taskTitle }),
    });
    if (res.success) {
      setTasks([res.data, ...tasks]);
      setTaskTitle('');
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0D1117', color: '#E6EDF3', fontFamily: 'monospace', padding: '2rem' }}>
      <Link to="/" style={{ color: '#7C3AED' }}>← Back to Dashboard</Link>
      <h1 style={{ color: '#7C3AED' }}>{project?.name || 'Project'}</h1>
      {message && <p style={{ color: '#3FB950' }}>{message}</p>}

      <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        <section style={{ background: '#161B22', padding: '1.25rem', borderRadius: '8px', border: '1px solid #30363D' }}>
          <h3 style={{ marginTop: 0 }}>GitHub Connection (Member 1)</h3>
          <form onSubmit={handleConnectGitHub} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <input type="password" placeholder="GitHub Personal Access Token" value={ghToken} onChange={(e) => setGhToken(e.target.value)} style={{ flex: 1, padding: '0.4rem', background: '#0D1117', color: '#E6EDF3', border: '1px solid #30363D' }} />
            <button type="submit" style={{ background: '#7C3AED', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', cursor: 'pointer' }}>Save</button>
          </form>
          <button onClick={handleLoadRepos} style={{ background: '#30363D', color: '#E6EDF3', border: 'none', padding: '0.4rem 0.8rem', cursor: 'pointer' }}>List Repositories</button>
          {repos.map((r) => (
            <div key={r.fullName} style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
              <span>{r.fullName}</span>
              <button onClick={() => handleSelectRepo(r)} style={{ background: '#3FB950', color: '#0D1117', border: 'none', padding: '0.2rem 0.5rem', cursor: 'pointer' }}>Select</button>
            </div>
          ))}
        </section>

        <section style={{ background: '#161B22', padding: '1.25rem', borderRadius: '8px', border: '1px solid #30363D' }}>
          <h3 style={{ marginTop: 0 }}>Tasks (Member 2)</h3>
          <form onSubmit={handleCreateTask} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <input placeholder="New task title" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} required style={{ flex: 1, padding: '0.4rem', background: '#0D1117', color: '#E6EDF3', border: '1px solid #30363D' }} />
            <button type="submit" style={{ background: '#7C3AED', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', cursor: 'pointer' }}>Add</button>
          </form>
          {tasks.map((t) => {
            const id = t.id || (t as unknown as { _id: string })._id;
            return (
              <div key={id} style={{ padding: '0.4rem 0', borderBottom: '1px solid #30363D' }}>
                <span>{t.title}</span> <span style={{ color: '#D29922', fontSize: '0.8rem' }}>[{t.status}]</span>
              </div>
            );
          })}
        </section>

        <section style={{ background: '#161B22', padding: '1.25rem', borderRadius: '8px', border: '1px solid #30363D' }}>
          <h3 style={{ marginTop: 0 }}>Automation Runs (Member 3 & 4)</h3>
          {runs.length === 0 ? <p style={{ color: '#8B949E' }}>No runs yet.</p> : runs.map((r) => {
            const id = r.id || (r as unknown as { _id: string })._id;
            return (
              <div key={id} style={{ padding: '0.4rem 0', borderBottom: '1px solid #30363D' }}>
                <span>Run {id.slice(-6)}</span> — <span style={{ color: r.status === 'Succeeded' ? '#3FB950' : '#F85149' }}>{r.status}</span>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
