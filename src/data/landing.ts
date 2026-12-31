export interface NavLinkItem {
  label: string;
  href: string;
  variant?: "default" | "highlight" | "primary";
}

export interface StepItem {
  step: string;
  title: string;
  description: string;
  icon: "map-pin" | "menu-list" | "assistant";
}

export interface CategoryItem {
  title: string;
  description: string;
  image: string;
  alt: string;
  href: string;
  tag: string;
}

export interface BenefitItem {
  title: string;
  description: string;
  icon: "location" | "wallet" | "book" | "spark";
}

export interface RoleLinkItem {
  label: string;
  href: string;
  note: string;
}

export const NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Discover Food", href: "/discover" },
  { label: "AI Assistant", href: "/assistant", variant: "highlight" },
  { label: "Login", href: "/login" },
  { label: "Get Started", href: "/signup", variant: "primary" },
];

export const HOW_IT_WORKS_STEPS: StepItem[] = [
  {
    step: "01",
    title: "Discover Nearby Food",
    description:
      "Find messes, hotels, and canteens around your preferred location.",
    icon: "map-pin",
  },
  {
    step: "02",
    title: "Explore Menus and Prices",
    description:
      "Check available dishes, compare prices, and find food that matches your budget.",
    icon: "menu-list",
  },
  {
    step: "03",
    title: "Get AI Assistance",
    description:
      "Ask the AI assistant to find meals, compare options, and plan your food expenses.",
    icon: "assistant",
  },
];

export const FOOD_CATEGORIES: CategoryItem[] = [
  {
    title: "Mess",
    description:
      "Home-style daily meals and monthly tiffin plans near PGs and hostels.",
    image: "/images/category-mess.jpg",
    alt: "Home-style Indian mess meal thali with dal, rice, rotis, sabzi, and buttermilk",
    href: "/discover?category=mess",
    tag: "Daily Plans",
  },
  {
    title: "Hotels",
    description:
      "Local family hotels and eateries serving fresh breakfasts, lunches, and dinners.",
    image: "/images/category-hotels.jpg",
    alt: "Fresh curry, rotis, naan, and jeera rice served at a local Indian hotel",
    href: "/discover?category=hotels",
    tag: "Dine-in & Takeaway",
  },
  {
    title: "Canteens",
    description:
      "Quick campus snacks, south Indian tiffins, chai, and light plates between classes.",
    image: "/images/category-canteens.jpg",
    alt: "Crisp masala dosa with sambar, chutney, and a glass of chai on a canteen tray",
    href: "/discover?category=canteens",
    tag: "Quick Bites",
  },
  {
    title: "Budget Meals",
    description:
      "Filling, pocket-friendly meal bowls and combos curated for student budgets.",
    image: "/images/category-budget-meals.jpg",
    alt: "Affordable bowl of rajma chawal with sliced onions, cilantro, and lime",
    href: "/discover?category=budget-meals",
    tag: "Under ₹100",
  },
];

export const EXAMPLE_AI_QUERIES: string[] = [
  "Find vegetarian meals under ₹100 near me.",
  "Suggest meals for a ₹500 weekly budget.",
  "Show me nearby messes with today's menu.",
  "Compare affordable lunch options.",
];

export const WHY_CHOOSE_BENEFITS: BenefitItem[] = [
  {
    title: "Find Nearby Food",
    description:
      "Discover food establishments based on your preferred location.",
    icon: "location",
  },
  {
    title: "Budget-Friendly Choices",
    description: "Explore meals that fit your spending limit.",
    icon: "wallet",
  },
  {
    title: "Easy Menu Discovery",
    description:
      "Check food options and prices without visiting multiple establishments.",
    icon: "book",
  },
  {
    title: "AI-Powered Assistance",
    description:
      "Get help with meal discovery, comparisons, and budget planning.",
    icon: "spark",
  },
];

export const FOOTER_NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Discover Food", href: "/discover" },
  { label: "AI Assistant", href: "/assistant" },
  { label: "Login", href: "/login" },
  { label: "Get Started", href: "/signup" },
];

export const FOOTER_ROLE_LINKS: RoleLinkItem[] = [
  {
    label: "Student / Food Seeker",
    href: "/discover",
    note: "Explore meals & menus",
  },
  {
    label: "Owner",
    href: "/owner",
    note: "Manage mess or eatery",
  },
  {
    label: "Regional Admin",
    href: "/admin",
    note: "Oversee local listings",
  },
];
