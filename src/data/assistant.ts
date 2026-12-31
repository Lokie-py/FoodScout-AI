export const ASSISTANT_SUGGESTED_PROMPTS: string[] = [
  "Find vegetarian meals under ₹100 near me.",
  "Suggest affordable lunch options.",
  "Plan my meals for a ₹500 weekly budget.",
  "Show nearby messes with today's menu.",
  "Compare two food establishments.",
];

export function getMockAssistantResponse(userMessage: string): string {
  const normalized = userMessage.toLowerCase();

  if (normalized.includes("weekly") || normalized.includes("500") || normalized.includes("plan")) {
    return (
      "Demo response (not real AI): Once the AI backend is connected, FoodScout-AI will break down your weekly budget across breakfast, lunch, snacks, and dinner using live menu prices.\n\n" +
      "For now, you can browse affordable meals under ₹100 on the Discover Food page using the Budget Meals category and price range filter."
    );
  }

  if (normalized.includes("compare")) {
    return (
      "Demo response (not real AI): Once backend tool calling is implemented, I will compare real establishment menus, ratings, distances, and starting prices side by side.\n\n" +
      "This preview does not generate live establishment comparisons yet. You can open individual establishment pages from Discover Food to compare sample menus manually."
    );
  }

  if (normalized.includes("mess") || normalized.includes("today")) {
    return (
      "Demo response (not real AI): When connected to the database, I will retrieve today's updated menus from nearby messes and show dish availability.\n\n" +
      "For this frontend prototype, select the Mess filter on the Discover Food page to explore sample mess listings."
    );
  }

  if (normalized.includes("vegetarian") || normalized.includes("veg") || normalized.includes("100")) {
    return (
      "Demo response (not real AI): In the full version, I will filter live establishments by location, Vegetarian preference, and your ₹100 budget limit.\n\n" +
      "No real AI or live search is connected yet. Try setting Dietary Preference to Vegetarian and Max Price to ₹100 on the Discover Food page."
    );
  }

  if (normalized.includes("lunch") || normalized.includes("affordable")) {
    return (
      "Demo response (not real AI): Once connected to real food data and the AI model, I will recommend lunch dishes tailored to your area and spending limit.\n\n" +
      "This chat interface is currently running in local demonstration mode with mock replies."
    );
  }

  return (
    "Demo response (not real AI): Thanks for trying the FoodScout-AI chat interface. No live AI service or database is connected in this frontend phase, so I cannot search real establishments or invent live menu details.\n\n" +
    "You can explore the sample listings on Discover Food, filter by category or budget, and view sample daily menus."
  );
}
