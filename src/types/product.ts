export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  category: string | null;
  vatCategory: string;
  createdAt: string;
  updatedAt: string;
  archived: boolean;
}
