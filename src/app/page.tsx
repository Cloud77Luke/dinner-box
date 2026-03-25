'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getAllRestaurants, addPick, getRecentPicks } from '@/lib/db';
import { RestaurantOut, PickOut } from '@/lib/types';

type Phase = 'idle' | 'countdown' | 'spinning' | 'reveal';

export default function HomePage() {
  const [restaurants, setRestaurants] = useState<RestaurantOut[]>([]);
  const [picked, setPicked] = useState<PickOut | null>(null);
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [countdown, setCountdown] = useState(3);
  const [spinningName, setSpinningName] = useState('');
  const [isDark, setIsDark] = useState(false);
  const router = useRouter();
  const allRestaurantsRef = useRef<RestaurantOut[]>([]);

  useEffect(() => {
    const auth = localStorage.getItem('dinner-box-auth');
    if (!auth) {
      router.push('/login');
      return;
    }
    // Load theme preference
    const savedTheme = localStorage.getItem('dinner-box-theme');
    setIsDark(savedTheme === 'dark');
    loadData();
  }, [router]);

  const loadData = async () => {
    const data = await getAllRestaurants();
    setRestaurants(data);
    allRestaurantsRef.current = data;
  };

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    localStorage.setItem('dinner-box-theme', newDark ? 'dark' : 'light');
  };

  const handlePick = async () => {
    if (loading || restaurants.length === 0) return;

    setLoading(true);
    try {
      const allRestaurants = allRestaurantsRef.current.length > 0
        ? allRestaurantsRef.current
        : await getAllRestaurants();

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

      // Start animation sequence
      setPhase('countdown');
      setCountdown(3);

      // Countdown phase (3 seconds)
      for (let i = 3; i >= 1; i--) {
        setCountdown(i);
        await sleep(1000);
      }

      // Spinning phase (2 seconds) - fast scrolling names
      setPhase('spinning');
      const spinDuration = 2000;
      const interval = 80;
      const iterations = spinDuration / interval;
      let spinIndex = 0;

      const spinPromise = new Promise<void>((resolve) => {
        const spinInterval = setInterval(() => {
          const randomIdx = Math.floor(Math.random() * allRestaurants.length);
          setSpinningName(allRestaurants[randomIdx].name);
          spinIndex++;
          if (spinIndex >= iterations) {
            clearInterval(spinInterval);
            resolve();
          }
        }, interval);
      });

      await spinPromise;

      // Reveal phase
      const newPick = await addPick(selected.id);
      setPicked(newPick);
      setPhase('reveal');
      loadData();
    } catch (err) {
      console.error(err);
      alert('抽选失败');
      setPhase('idle');
    }
    setLoading(false);
  };

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const resetPick = () => {
    setPicked(null);
    setPhase('idle');
    setCountdown(3);
    setSpinningName('');
  };

  return (
    <div className={`container ${isDark ? 'dark' : 'light'}`}>
      <header>
        <h1>Dinner Box</h1>
        <div className="header-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="切换主题">
            {isDark ? '🌙' : '☀️'}
          </button>
          <nav>
            <Link href="/restaurants">餐厅管理</Link>
            <Link href="/summary">本周总结</Link>
            <Link href="/history">历史记录</Link>
          </nav>
        </div>
      </header>

      <div className="card">
        {phase === 'countdown' && (
          <div className="pick-animation countdown">
            <div className="countdown-number">{countdown}</div>
            <p>准备抽选...</p>
          </div>
        )}

        {phase === 'spinning' && (
          <div className="pick-animation spinning">
            <div className="spinning-name">{spinningName}</div>
            <p>选餐中...</p>
          </div>
        )}

        {phase === 'reveal' && picked && (
          <div className="pick-animation reveal">
            <div className="reveal-icon">🎉</div>
            <h2 className="reveal-name">{picked.name}</h2>
            <p className="reveal-subtitle">今晚就去这家！</p>
            <button className="btn btn-secondary" onClick={resetPick}>
              重新抽选
            </button>
          </div>
        )}

        {phase === 'idle' && !picked && (
          <div className="pick-result">
            <h2>今晚吃什么？</h2>
            <p className="subtitle">{restaurants.length} 家餐厅可选</p>
            <button
              className="btn"
              onClick={handlePick}
              disabled={loading || restaurants.length === 0}
            >
              {loading ? '抽选中...' : '开始抽选'}
            </button>
            {restaurants.length === 0 && (
              <p className="hint">
                请先 <Link href="/restaurants">添加餐厅</Link>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
