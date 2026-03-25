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
    const data = await getWeeklyHistory();
    setHistory(data);
  };

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    localStorage.setItem('dinner-box-theme', newDark ? 'dark' : 'light');
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  };

  return (
    <div className={`container ${isDark ? 'dark' : 'light'}`}>
      <header>
        <h1>历史记录</h1>
        <div className="header-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="切换主题">
            {isDark ? '🌙' : '☀️'}
          </button>
          <nav>
            <Link href="/">抽选</Link>
            <Link href="/restaurants">餐厅管理</Link>
            <Link href="/summary">本周总结</Link>
          </nav>
        </div>
      </header>

      {history.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <p>还没有历史记录</p>
            <p style={{ marginTop: '10px' }}>
              <Link href="/">去抽选</Link>
            </p>
          </div>
        </div>
      ) : (
        history.map((week) => (
          <div key={`${week.year}-${week.week}`} className="card">
            <h2 style={{ marginBottom: '15px' }}>
              {week.year}年第{week.week}周
            </h2>
            {week.picks.map((pick) => (
              <div key={pick.id} className="history-item">
                <div>
                  <div style={{ fontWeight: 500 }}>{pick.name}</div>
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
