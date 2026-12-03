import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const err = await signup(name, email, password);
    if (err) {
      setError(err);
    } else {
      navigate('/');
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0D1117', color: '#E6EDF3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace' }}>
      <form onSubmit={handleSubmit} style={{ background: '#161B22', padding: '2rem', borderRadius: '8px', border: '1px solid #30363D', width: '100%', maxWidth: '400px' }}>
        <h2 style={{ marginTop: 0, color: '#7C3AED' }}>PS08 — AutoDev Signup</h2>
        {error && <p style={{ color: '#F85149', fontSize: '0.9rem' }}>{error}</p>}
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.25rem' }}>Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required style={{ width: '100%', padding: '0.5rem', background: '#0D1117', color: '#E6EDF3', border: '1px solid #30363D', borderRadius: '4px' }} />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.25rem' }}>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '0.5rem', background: '#0D1117', color: '#E6EDF3', border: '1px solid #30363D', borderRadius: '4px' }} />
        </div>
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', marginBottom: '0.25rem' }}>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '0.5rem', background: '#0D1117', color: '#E6EDF3', border: '1px solid #30363D', borderRadius: '4px' }} />
        </div>
        <button type="submit" style={{ width: '100%', padding: '0.6rem', background: '#7C3AED', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
          Create Account
        </button>
        <p style={{ marginTop: '1rem', fontSize: '0.85rem' }}>
          Already have an account? <Link to="/login" style={{ color: '#7C3AED' }}>Login</Link>
        </p>
      </form>
    </div>
  );
}
