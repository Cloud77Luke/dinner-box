'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getThisWeekPicks } from '@/lib/db';
import { PickOut } from '@/lib/types';

export default function SummaryPage() {
  const [picks, setPicks] = useState<PickOut[]>([]);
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
    loadData();
  }, [router]);

  const loadData = async () => {
    const data = await getThisWeekPicks();
    setPicks(data);
  };

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    localStorage.setItem('dinner-box-theme', newDark ? 'dark' : 'light');
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div className={`container ${isDark ? 'dark' : 'light'}`}>
      <header>
        <h1>本周总结</h1>
        <div className="header-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="切换主题">
            {isDark ? '🌙' : '☀️'}
          </button>
          <nav>
            <Link href="/">抽选</Link>
            <Link href="/restaurants">餐厅管理</Link>
            <Link href="/history">历史记录</Link>
          </nav>
        </div>
      </header>

      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>本周已抽选</h2>
        {picks.length === 0 ? (
          <div className="empty-state">
            <p>本周还没有抽选记录</p>
            <p style={{ marginTop: '10px' }}>
              <Link href="/">去抽选</Link>
            </p>
          </div>
        ) : (
          <div>
            {picks.map((pick) => (
              <div key={pick.id} className="history-item">
                <div>
                  <div style={{ fontWeight: 500 }}>{pick.name}</div>
                  <div className="date">{formatDate(pick.picked_at)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '15px' }}>本周统计</h2>
        <p>
          共抽选了 <span style={{ color: '#f5576c', fontWeight: 600 }}>{picks.length}</span> 家餐厅
        </p>
      </div>
    </div>
  );
}
