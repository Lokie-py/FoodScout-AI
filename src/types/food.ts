
export type EstablishmentType =
  | "Mess"
  | "Hotels"
  | "Canteens"
  | "Budget Meals";

export type MealCategory = "Breakfast" | "Lunch" | "Snacks" | "Dinner";

export type DietaryType = "Vegetarian" | "Non-Vegetarian";

export type EstablishmentStatus = "Active" | "Pending" | "Inactive";

export type MenuUpdateStatus = "Updated Today" | "Updated 2d ago" | "Outdated";

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: MealCategory;
  dietary: DietaryType;
  available: boolean;
  description?: string;
}

export interface Establishment {
  id: string;
  name: string;
  type: EstablishmentType;
  description: string;
  address: string;
  area: string;
  region: string;
  ownerName: string | null;
  phone: string | null;
  email: string | null;
  hours: string | null;
  rating: number | null;
  distanceKm?: number;
  startingPrice: number;
  image: string | null;
  alt: string;
  highlights: string[];
  dietaryOptions: DietaryType[];
  status: EstablishmentStatus;
  lastMenuUpdate: string;
  menuUpdateStatus: MenuUpdateStatus;
  menu: MenuItem[];
}

export interface ChatMessageData {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  isMock?: boolean;
}
