import "server-only";
import { createClient } from "@/lib/supabase/server";
import type {
  DietaryType,
  Establishment,
  EstablishmentType,
  MealCategory,
  MenuItem,
  MenuUpdateStatus,
} from "@/types/food";

interface DatabaseMenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number | string;
  category: string;
  dietary: string;
  is_available: boolean;
}

interface DatabaseEstablishment {
  id: string;
  slug: string;
  name: string;
  type: string;
  description: string | null;
  address: string;
  area: string;
  owner_display_name: string | null;
  phone: string | null;
  email: string | null;
  opening_hours: string | null;
  rating: number | string | null;
  image_url: string | null;
  image_alt: string | null;
  highlights: string[] | null;
  status: string;
  menu_updated_at: string | null;
  regions: { name: string } | { name: string }[] | null;
  menu_items: DatabaseMenuItem[] | null;
}

function mapEstablishmentType(type: string): EstablishmentType {
  switch (type) {
    case "mess":
      return "Mess";
    case "hotel":
      return "Hotels";
    case "canteen":
      return "Canteens";
    case "budget_meals":
      return "Budget Meals";
    default:
      throw new Error(`Unknown establishment type: ${type}`);
  }
}

function mapMealCategory(category: string): MealCategory {
  switch (category) {
    case "breakfast":
      return "Breakfast";
    case "lunch":
      return "Lunch";
    case "snacks":
      return "Snacks";
    case "dinner":
      return "Dinner";
    default:
      throw new Error(`Unknown menu category: ${category}`);
  }
}

function mapDietaryType(dietary: string): DietaryType {
  switch (dietary) {
    case "vegetarian":
      return "Vegetarian";
    case "non_vegetarian":
      return "Non-Vegetarian";
    default:
      throw new Error(`Unknown dietary type: ${dietary}`);
  }
}

function getMenuUpdateStatus(
  updatedAt: string | null
): MenuUpdateStatus {
  if (!updatedAt) return "Outdated";

  const updatedDate = new Date(updatedAt);

  if (Number.isNaN(updatedDate.getTime())) return "Outdated";

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const updateDay = new Date(
    updatedDate.getFullYear(),
    updatedDate.getMonth(),
    updatedDate.getDate()
  );

  const daysDifference = Math.floor(
    (today.getTime() - updateDay.getTime()) / (24 * 60 * 60 * 1000)
  );

  if (daysDifference <= 0) return "Updated Today";
  if (daysDifference <= 2) return "Updated 2d ago";

  return "Outdated";
}

function mapDatabaseEstablishment(
  row: DatabaseEstablishment
): Establishment {
  const availableMenuItems = (row.menu_items ?? []).filter(
    (item) => item.is_available
  );

  const menu: MenuItem[] = availableMenuItems.map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description ?? undefined,
    price: Number(item.price),
    category: mapMealCategory(item.category),
    dietary: mapDietaryType(item.dietary),
    available: item.is_available,
  }));

  const region = Array.isArray(row.regions)
    ? row.regions[0]?.name
    : row.regions?.name;

  const prices = menu.map((item) => item.price);

  const dietaryOptions = Array.from(
    new Set(menu.map((item) => item.dietary))
  );

  return {
    id: row.slug,
    name: row.name,
    type: mapEstablishmentType(row.type),
    description: row.description ?? "",
    address: row.address,
    area: row.area,
    region: region ?? "Unknown region",
    ownerName: row.owner_display_name,
    phone: row.phone,
    email: row.email,
    hours: row.opening_hours,
    rating: row.rating === null ? null : Number(row.rating),
    startingPrice: prices.length > 0 ? Math.min(...prices) : 0,
    image: row.image_url,
    alt: row.image_alt ?? `${row.name} establishment`,
    highlights: row.highlights ?? [],
    dietaryOptions,
    status: "Active",
    lastMenuUpdate: row.menu_updated_at ?? "Not updated",
    menuUpdateStatus: getMenuUpdateStatus(row.menu_updated_at),
    menu,
  };
}

export async function getActiveEstablishments(): Promise<Establishment[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("establishments")
    .select(`
      id,
      slug,
      name,
      type,
      description,
      address,
      area,
      owner_display_name,
      phone,
      email,
      opening_hours,
      rating,
      image_url,
      image_alt,
      highlights,
      status,
      menu_updated_at,
      regions(name),
      menu_items(
        id,
        name,
        description,
        price,
        category,
        dietary,
        is_available
      )
    `)
    .eq("status", "active")
    .order("name");

  if (error) {
    console.error("Failed to fetch establishments:", error.message);
    throw new Error("Unable to load food establishments.");
  }

  return ((data ?? []) as unknown as DatabaseEstablishment[]).map(
    mapDatabaseEstablishment
  );
}



export async function getActiveEstablishmentBySlug(
  slug: string
): Promise<Establishment | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("establishments")
    .select(`
      id,
      slug,
      name,
      type,
      description,
      address,
      area,
      owner_display_name,
      phone,
      email,
      opening_hours,
      rating,
      image_url,
      image_alt,
      highlights,
      status,
      menu_updated_at,
      regions(name),
      menu_items(
        id,
        name,
        description,
        price,
        category,
        dietary,
        is_available
      )
    `)
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch establishment:", error.message);
    throw new Error("Unable to load establishment details.");
  }

  if (!data) return null;

  return mapDatabaseEstablishment(
    data as unknown as DatabaseEstablishment
  );
}
