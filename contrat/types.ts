export type Category = "LAPTOP" | "CAMERA" | "AUDIO";

export interface Item {
  id: number;
  name: string;
  category: Category;
}

export interface Loan {
  id: number;
  userId: number;
  itemId: number;
  dueAt: string;
  returnedAt?: string | null;
}

export interface Page<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}