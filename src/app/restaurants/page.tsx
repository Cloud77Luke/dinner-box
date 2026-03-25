'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getAllRestaurants, addRestaurant, deleteRestaurant } from '@/lib/db';
import { RestaurantOut } from '@/lib/types';

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<RestaurantOut[]>([]);
  const [newName, setNewName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const auth = localStorage.getItem('dinner-box-auth');
    if (!auth) {
      router.push('/login');
      return;
    }
    const savedTheme = localStorage.getItem('dinner-box-theme');
    setIsDark(savedTheme === 'dark');
    loadRestaurants();
  }, [router]);

  const loadRestaurants = async () => {
    const data = await getAllRestaurants();
    setRestaurants(data);
  };

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    localStorage.setItem('dinner-box-theme', newDark ? 'dark' : 'light');
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setUploading(true);
    try {
      await addRestaurant(newName, null);
      setNewName('');
      loadRestaurants();
    } catch (err) {
      console.error(err);
    }
    setUploading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除这家餐厅？')) return;
    await deleteRestaurant(id);
    loadRestaurants();
  };

  return (
    <div className={`container ${isDark ? 'dark' : 'light'}`}>
      <header>
        <h1>餐厅管理</h1>
        <div className="header-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="切换主题">
            {isDark ? '🌙' : '☀️'}
          </button>
          <nav>
            <Link href="/">抽选</Link>
            <Link href="/summary">本周总结</Link>
            <Link href="/history">历史记录</Link>
          </nav>
        </div>
      </header>

      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>添加餐厅</h2>
        <form onSubmit={handleAdd}>
          <input
            type="text"
            className="input"
            placeholder="餐厅名称"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button type="submit" className="btn" disabled={uploading || !newName.trim()}>
            {uploading ? '添加中...' : '添加餐厅'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>我的餐厅 ({restaurants.length})</h2>
        {restaurants.length === 0 ? (
          <div className="empty-state">
            <p>还没有餐厅，快去添加吧！</p>
          </div>
        ) : (
          <div className="restaurant-grid">
            {restaurants.map((r) => (
              <div key={r.id} className="restaurant-card no-image">
                <div className="name">{r.name}</div>
                <button
                  onClick={() => handleDelete(r.id)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    marginTop: '15px',
                    background: 'rgba(245, 87, 108, 0.15)',
                    color: '#f5576c',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  删除
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
