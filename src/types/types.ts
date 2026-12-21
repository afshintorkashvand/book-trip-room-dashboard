export interface Book {
  id: string;
  title: string;
  category: string;
}

export interface Trip {
  id: string;
  title: string;
  price: number;
}

export interface Room {
  id: string;
  title: string;
  capacity: number;
}

export interface ItemsResponse<T> {
  items: T[];
}

export type NewBook ={
  title: string;
  category: string;
}

export type NewTrip = {
  title: string;
  price: number;
};

export type NewRoom ={
  title: string;
  capacity:number
}