export interface SnackItem {
  id: string;
  name: string;
  subtitle: string;
  category: "Popcorn" | "Beverage" | "Combos" | "Hot Food";
  price: number;
  veg: boolean;
  calories: string;
  accent: string;
  badge?: string;
}

export const SNACKS: SnackItem[] = [
  {
    id: "caramel-tub",
    name: "Gourmet Caramel & Cheese Tub",
    subtitle: "Large 240g · Freshly popped",
    category: "Popcorn",
    price: 340,
    veg: true,
    calories: "620 kcal",
    accent: "#f59e0b",
    badge: "Bestseller",
  },
  {
    id: "salted-butter",
    name: "Classic Butter Popcorn",
    subtitle: "Medium 160g · Real melted butter",
    category: "Popcorn",
    price: 260,
    veg: true,
    calories: "440 kcal",
    accent: "#fbbf24",
  },
  {
    id: "nachos-salsa",
    name: "Peri-Peri Nachos & Queso",
    subtitle: "Warm tortilla chips · Jalapeno dip",
    category: "Hot Food",
    price: 290,
    veg: true,
    calories: "490 kcal",
    accent: "#ef4444",
  },
  {
    id: "paneer-tikka-wrap",
    name: "Smoked Paneer Tikka Roll",
    subtitle: "Delivered to your seat during interval",
    category: "Hot Food",
    price: 310,
    veg: true,
    calories: "510 kcal",
    accent: "#f97316",
  },
  {
    id: "cold-brew",
    name: "Iced Hazelnut Cold Brew",
    subtitle: "450ml · Single-estate Chikmagalur",
    category: "Beverage",
    price: 220,
    veg: true,
    calories: "140 kcal",
    accent: "#a16207",
  },
  {
    id: "couple-combo",
    name: "Cineverse Couple Combo",
    subtitle: "1 Jumbo Tub + 2 Cold Drinks + Nachos",
    category: "Combos",
    price: 690,
    veg: true,
    calories: "1180 kcal",
    accent: "#10b981",
    badge: "Save ₹160",
  },
];
