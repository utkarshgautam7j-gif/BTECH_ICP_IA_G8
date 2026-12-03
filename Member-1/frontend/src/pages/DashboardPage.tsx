import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Project } from '@autodev/shared';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function DashboardPage() {
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Project[]>('/projects').then((res) => {
      if (res.success) setProjects(res.data);
    });
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await apiFetch<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    });
    if (!res.success) {
      setError(res.error.message);
    } else {
      setProjects([res.data, ...projects]);
      setName('');
      setDescription('');
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0D1117', color: '#E6EDF3', fontFamily: 'monospace', padding: '2rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #30363D', paddingBottom: '1rem', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0, color: '#7C3AED' }}>PS08 — AutoDev Dashboard</h1>
        <div>
          <span style={{ marginRight: '1rem', color: '#3FB950' }}>{user?.email}</span>
          <button onClick={logout} style={{ background: '#F85149', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </header>

      <section style={{ background: '#161B22', padding: '1.5rem', borderRadius: '8px', border: '1px solid #30363D', marginBottom: '2rem' }}>
        <h2 style={{ marginTop: 0 }}>Create New Project</h2>
        {error && <p style={{ color: '#F85149' }}>{error}</p>}
        <form onSubmit={handleCreate} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)} required style={{ padding: '0.5rem', background: '#0D1117', color: '#E6EDF3', border: '1px solid #30363D', borderRadius: '4px', flex: '1 1 200px' }} />
          <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} style={{ padding: '0.5rem', background: '#0D1117', color: '#E6EDF3', border: '1px solid #30363D', borderRadius: '4px', flex: '2 1 300px' }} />
          <button type="submit" style={{ background: '#7C3AED', color: '#fff', border: 'none', padding: '0.5rem 1.25rem', borderRadius: '4px', cursor: 'pointer' }}>
            + Create
          </button>
        </form>
      </section>

      <section>
        <h2>Your Projects ({projects.length})</h2>
        <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
          {projects.map((p) => {
            const id = p.id || (p as unknown as { _id: string })._id;
            return (
              <Link key={id} to={`/projects/${id}`} style={{ textDecoration: 'none', color: 'inherit', background: '#161B22', padding: '1.25rem', borderRadius: '8px', border: '1px solid #30363D', display: 'block' }}>
                <h3 style={{ marginTop: 0, color: '#7C3AED' }}>{p.name}</h3>
                <p style={{ color: '#8B949E', fontSize: '0.9rem' }}>{p.description || 'No description'}</p>
                <span style={{ fontSize: '0.8rem', color: p.githubRepository ? '#3FB950' : '#D29922' }}>
                  {p.githubRepository ? `Repo: ${p.githubRepository.fullName}` : 'GitHub not connected'}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
