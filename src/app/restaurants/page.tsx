'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getAllRestaurants, addRestaurant, deleteRestaurant } from '@/lib/db';
import { RestaurantOut } from '@/lib/types';

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<RestaurantOut[]>([]);
  const [newName, setNewName] = useState('');
  const [newImage, setNewImage] = useState('');
  const [uploading, setUploading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const auth = localStorage.getItem('dinner-box-auth');
    if (!auth) {
      router.push('/login');
      return;
    }
    loadRestaurants();
  }, [router]);

  const loadRestaurants = async () => {
    const data = await getAllRestaurants();
    setRestaurants(data);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setUploading(true);
    try {
      await addRestaurant(newName, newImage || null);
      setNewName('');
      setNewImage('');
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
    <div className="container">
      <header>
        <h1>餐厅管理</h1>
        <nav>
          <Link href="/">抽选</Link>
          <Link href="/summary">本周总结</Link>
          <Link href="/history">历史记录</Link>
        </nav>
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
          <input
            type="text"
            className="input"
            placeholder="图片 URL（可选，留空使用默认图片）"
            value={newImage}
            onChange={(e) => setNewImage(e.target.value)}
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
              <div key={r.id} className="restaurant-card">
                <img
                  src={r.image || `https://picsum.photos/seed/${r.id}/200/150?grayscale`}
                  alt={r.name}
                />
                <div className="name">{r.name}</div>
                <button
                  onClick={() => handleDelete(r.id)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    background: 'rgba(245, 87, 108, 0.2)',
                    color: '#f5576c',
                    border: 'none',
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
