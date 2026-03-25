'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { verifyPassword, getPasswordHint } from '@/lib/auth';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyPassword(password)) {
      localStorage.setItem('dinner-box-auth', 'true');
      router.push('/');
    } else {
      setError('密码错误');
      setPassword('');
    }
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <h1>Dinner Box</h1>
        <p style={{ marginBottom: '30px', color: 'rgba(255,255,255,0.6)' }}>
          今晚吃什么？
        </p>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            className="input"
            placeholder="输入密码"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
          {error && <p style={{ color: '#f5576c', marginBottom: '15px' }}>{error}</p>}
          <button type="submit" className="btn" style={{ width: '100%' }}>
            进入
          </button>
        </form>
        <p style={{ marginTop: '20px', fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)' }}>
          提示: {getPasswordHint()}
        </p>
      </div>
    </div>
  );
}
