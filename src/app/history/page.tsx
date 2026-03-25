'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getWeeklyHistory } from '@/lib/db';
import { PickOut } from '@/lib/types';

interface WeekData {
  week: number;
  year: number;
  picks: PickOut[];
}

export default function HistoryPage() {
  const [history, setHistory] = useState<WeekData[]>([]);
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
    const data = await getWeeklyHistory();
    setHistory(data);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  };

  return (
    <div className="container">
      <header>
        <h1>历史记录</h1>
        <nav>
          <Link href="/">抽选</Link>
          <Link href="/restaurants">餐厅管理</Link>
          <Link href="/summary">本周总结</Link>
        </nav>
      </header>

      {history.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <p>还没有历史记录</p>
            <p style={{ marginTop: '10px' }}>
              <Link href="/" style={{ color: '#f5576c' }}>去抽选</Link>
            </p>
          </div>
        </div>
      ) : (
        history.map((week) => (
          <div key={`${week.year}-${week.week}`} className="card">
            <h2 style={{ marginBottom: '15px', color: 'rgba(255,255,255,0.8)' }}>
              {week.year}年第{week.week}周
            </h2>
            {week.picks.map((pick) => (
              <div key={pick.id} className="history-item">
                <img
                  src={pick.image || `https://picsum.photos/seed/${pick.id}/60/60?grayscale`}
                  alt={pick.name}
                />
                <div>
                  <div className="name" style={{ fontWeight: 500 }}>{pick.name}</div>
                  <div className="date">{formatDate(pick.picked_at)}</div>
                </div>
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}
