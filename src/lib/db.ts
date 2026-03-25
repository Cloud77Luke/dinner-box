'use client';

import { db, ref, get, set, push, remove } from './firebase';
import { RestaurantOut, PickOut } from './types';

function getWeekNumber(date: Date = new Date()): number {
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
  return Math.ceil((days + startOfYear.getDay() + 1) / 7);
}

export async function getAllRestaurants(): Promise<RestaurantOut[]> {
  const snapshot = await get(ref(db, 'restaurants'));
  const data = snapshot.val() || {};
  return Object.values(data) as RestaurantOut[];
}

export async function addRestaurant(name: string, image: string | null): Promise<RestaurantOut> {
  const restaurantsRef = ref(db, 'restaurants');
  const newRef = push(restaurantsRef);
  const restaurant: RestaurantOut = {
    id: newRef.key!,
    name,
    image: image || null,
    created_at: new Date().toISOString(),
  };
  await set(newRef, restaurant);
  return restaurant;
}

export async function deleteRestaurant(id: string): Promise<void> {
  await remove(ref(db, `restaurants/${id}`));
}

export async function getRecentPicks(weeks: number = 2): Promise<PickOut[]> {
  const snapshot = await get(ref(db, 'picks'));
  const data = snapshot.val() || {};
  const allPicks = Object.values(data) as PickOut[];

  const now = new Date();
  const currentWeek = getWeekNumber(now);
  const currentYear = now.getFullYear();

  return allPicks
    .filter(pick => {
      if (pick.year === currentYear) {
        const diff = currentWeek - pick.week_number;
        return diff >= 0 && diff < weeks;
      }
      if (pick.year === currentYear - 1 && currentWeek === 1) {
        return pick.week_number >= 52 - weeks + 1;
      }
      return false;
    })
    .sort((a, b) => new Date(b.picked_at).getTime() - new Date(a.picked_at).getTime());
}

export async function addPick(restaurantId: string): Promise<PickOut> {
  const restaurants = await getAllRestaurants();
  const restaurant = restaurants.find(r => r.id === restaurantId);

  const picksRef = ref(db, 'picks');
  const newRef = push(picksRef);
  const now = new Date();
  const weekNumber = getWeekNumber(now);

  const pick: PickOut = {
    id: newRef.key!,
    restaurant_id: restaurantId,
    picked_at: now.toISOString(),
    week_number: weekNumber,
    year: now.getFullYear(),
    name: restaurant?.name || 'Unknown',
    image: restaurant?.image || null,
  };
  await set(newRef, pick);
  return pick;
}

export async function getThisWeekPicks(): Promise<PickOut[]> {
  const snapshot = await get(ref(db, 'picks'));
  const data = snapshot.val() || {};
  const allPicks = Object.values(data) as PickOut[];

  const now = new Date();
  const weekNumber = getWeekNumber(now);
  const year = now.getFullYear();

  return allPicks
    .filter(pick => pick.week_number === weekNumber && pick.year === year)
    .sort((a, b) => new Date(b.picked_at).getTime() - new Date(a.picked_at).getTime());
}

export async function getWeeklyHistory(): Promise<{ week: number; year: number; picks: PickOut[] }[]> {
  const snapshot = await get(ref(db, 'picks'));
  const data = snapshot.val() || {};
  const allPicks = Object.values(data) as PickOut[];

  const weekMap = new Map<string, { week: number; year: number; picks: PickOut[] }>();

  for (const pick of allPicks) {
    const key = `${pick.year}-${pick.week_number}`;
    if (!weekMap.has(key)) {
      weekMap.set(key, { week: pick.week_number, year: pick.year, picks: [] });
    }
    weekMap.get(key)!.picks.push(pick);
  }

  return Array.from(weekMap.values())
    .sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return b.week - a.week;
    })
    .slice(0, 20);
}
