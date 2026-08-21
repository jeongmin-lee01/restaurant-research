export interface Restaurant {
  id: string;
  name: string;
  category: string;
  address: string;
  tel: string | null;
  hours: string | null;
  lat: number | null;
  lng: number | null;
}

export interface RestaurantListResponse {
  items: Restaurant[];
  page: number;
  size: number;
  totalCount: number;
  totalPages: number;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}
