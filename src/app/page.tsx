'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getAllRestaurants, addPick, getRecentPicks } from '@/lib/db';
import { RestaurantOut, PickOut } from '@/lib/types';

export default function HomePage() {
  const [restaurants, setRestaurants] = useState<RestaurantOut[]>([]);
  const [picked, setPicked] = useState<PickOut | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const auth = localStorage.getItem('dinner-box-auth');
    if (!auth) {
      router.push('/login');
      return;
    }
    loadData();
  }, [router]);

  const loadData = async () => {
    const data = await getAllRestaurants();
    setRestaurants(data);
  };

  const handlePick = async () => {
    setLoading(true);
    try {
      const allRestaurants = await getAllRestaurants();
      if (allRestaurants.length === 0) {
        alert('没有餐厅可选择，请先添加餐厅！');
        return;
      }

      const recentPicks = await getRecentPicks(2);
      const currentWeek = Math.ceil((new Date().getDate()) / 7);
      const currentYear = new Date().getFullYear();

      const recentRestaurantIds = new Set(
        recentPicks
          .filter(p => {
            return p.year === currentYear &&
              (p.week_number === currentWeek || p.week_number === currentWeek - 1 || (currentWeek === 1 && p.week_number === 52));
          })
          .map(p => p.restaurant_id)
      );

      const availableRestaurants = allRestaurants.filter(r => !recentRestaurantIds.has(r.id));

      let selected: RestaurantOut;
      if (availableRestaurants.length === 0) {
        selected = allRestaurants[Math.floor(Math.random() * allRestaurants.length)];
      } else {
        selected = availableRestaurants[Math.floor(Math.random() * availableRestaurants.length)];
      }

      const newPick = await addPick(selected.id);
      setPicked(newPick);
      loadData();
    } catch (err) {
      console.error(err);
      alert('抽选失败');
    }
    setLoading(false);
  };

  return (
    <div className="container">
      <header>
        <h1>Dinner Box</h1>
        <nav>
          <Link href="/restaurants">餐厅管理</Link>
          <Link href="/summary">本周总结</Link>
          <Link href="/history">历史记录</Link>
        </nav>
      </header>

      <div className="card">
        {picked ? (
          <div className="pick-result">
            <img src={picked.image || 'https://picsum.photos/200?grayscale'} alt={picked.name} />
            <h2>{picked.name}</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '20px' }}>今晚就去这家！</p>
            <button className="btn btn-secondary" onClick={() => setPicked(null)}>
              重新抽选
            </button>
          </div>
        ) : (
          <div className="pick-result">
            <h2>今晚吃什么？</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '30px', marginTop: '10px' }}>
              {restaurants.length} 家餐厅可选
            </p>
            <button
              className="btn"
              onClick={handlePick}
              disabled={loading || restaurants.length === 0}
            >
              {loading ? '抽选中...' : '开始抽选'}
            </button>
            {restaurants.length === 0 && (
              <p style={{ marginTop: '20px', color: 'rgba(255,255,255,0.5)' }}>
                请先 <Link href="/restaurants" style={{ color: '#f5576c' }}>添加餐厅</Link>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
