export interface RestaurantOut {
  id: string;
  name: string;
  image: string | null;
  created_at: string;
}

export interface PickOut {
  id: string;
  restaurant_id: string;
  picked_at: string;
  week_number: number;
  year: number;
  name: string;
  image: string | null;
}
