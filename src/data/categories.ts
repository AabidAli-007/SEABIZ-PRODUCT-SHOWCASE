export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  subcategories: string[];
  accent: string;
}

export const categories: Category[] = [
  {
    id: "01",
    name: "BEVERAGES",
    slug: "BEVERAGES",
    description: "Tea, Coffee, Health Drinks & Juice Powders",
    subcategories: ["TEA & COFFEE", "HEALTH DRINKS", "JUICE POWDERS"],
    accent: "#7C3AED",
  },
  {
    id: "02",
    name: "DAIRY",
    slug: "DAIRY",
    description: "Milk, Milk Powders, Ghee & Lassi",
    subcategories: ["MILK", "MILK POWDERS", "GHEE", "LASSI"],
    accent: "#3B82F6",
  },
  {
    id: "03",
    name: "SWEETS & CHOCOLATE",
    slug: "SWEETS & CHOCOLATE",
    description: "Chocolates, Indian Sweets & Bakery Items",
    subcategories: ["CHOCOLATES", "INDIAN SWEETS", "BAKERY ITEMS"],
    accent: "#D41469",
  },
  {
    id: "04",
    name: "SNACKS & BISCUITS",
    slug: "SNACKS & BISCUITS",
    description: "Biscuits, Indian Snacks, Appalam & Pappadam",
    subcategories: ["BISCUITS", "INDIAN SNACKS", "APPALAM & PAPPADAM"],
    accent: "#FF4D1F",
  },
  {
    id: "05",
    name: "GROCERY",
    slug: "GROCERY",
    description: "Basmati Rice, Noodles, Ready Mixes, Pickles & Pastes",
    subcategories: ["BASMATI RICE", "NOODLES & VERMICELLI", "READY MIXES", "PICKLES & PASTES", "HONEY"],
    accent: "#16A34A",
  },
  {
    id: "06",
    name: "MASALA & SPICES",
    slug: "MASALA & SPICES",
    description: "Premium spice blends by Everest, MDH & Shan",
    subcategories: ["EVEREST", "MDH", "SHAN"],
    accent: "#D97706",
  },
  {
    id: "07",
    name: "PERSONAL CARE",
    slug: "PERSONAL CARE",
    description: "Deodorants, Shampoo, Toothpaste & Toiletries",
    subcategories: ["DEODORANT & PERFUMES", "SHAMPOO & CONDITIONER", "TOOTHPASTE & MOUTH WASH", "OTHER TOILETRIES"],
    accent: "#8B5CF6",
  },
];
