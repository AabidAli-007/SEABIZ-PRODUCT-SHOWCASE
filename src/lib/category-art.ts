/**
 * Category-specific art direction for the premium product image stage.
 *
 * These themes ONLY affect the presentation environment around the product
 * (background atmosphere, glow, floor). They never touch the real product
 * packaging. Keys are matched against a product's `displayCategory` (preferred)
 * or `category`, with keyword fallbacks so partial/legacy category strings
 * still resolve to a sensible theme.
 */

export interface CategoryArt {
  /** Human label used for fallbacks / audit. */
  label: string;
  /** Layered CSS background for the stage atmosphere. */
  background: string;
  /** Radial cursor-glow colour (rgba). */
  glow: string;
  /** Ambient corner glow colour (rgba). */
  ambient: string;
  /** Colour of the accent used for the fallback mark. */
  accent: string;
}

const THEMES: Record<string, CategoryArt> = {
  BEVERAGES: {
    label: "Beverages",
    // warm coffee/tea atmosphere with a subtle amber glow
    background:
      "radial-gradient(120% 90% at 50% 15%, #3a2418 0%, #241009 55%, #160a05 100%)",
    glow: "rgba(212,175,55,0.18)",
    ambient: "rgba(180,110,45,0.16)",
    accent: "#D4AF37",
  },
  DAIRY: {
    label: "Dairy",
    background:
      "radial-gradient(120% 90% at 50% 15%, #23303a 0%, #141d26 55%, #0c141b 100%)",
    glow: "rgba(190,214,235,0.16)",
    ambient: "rgba(120,170,210,0.14)",
    accent: "#Bcd6eb",
  },
  "SWEETS & CHOCOLATE": {
    label: "Sweets & Chocolate",
    background:
      "radial-gradient(120% 90% at 50% 15%, #3a1420 0%, #260b16 55%, #17070d 100%)",
    glow: "rgba(214,73,140,0.20)",
    ambient: "rgba(120,30,70,0.18)",
    accent: "#D6498C",
  },
  "SNACKS & BISCUITS": {
    label: "Snacks & Biscuits",
    background:
      "radial-gradient(120% 90% at 50% 15%, #3a2a12 0%, #261a0a 55%, #170f05 100%)",
    glow: "rgba(230,170,70,0.18)",
    ambient: "rgba(200,120,40,0.16)",
    accent: "#E6AA46",
  },
  "MASALA & SPICES": {
    label: "Masala & Spices",
    background:
      "radial-gradient(120% 90% at 50% 15%, #3d1c0e 0%, #2a1007 55%, #180806 100%)",
    glow: "rgba(232,120,40,0.20)",
    ambient: "rgba(170,40,25,0.18)",
    accent: "#E8783C",
  },
  GROCERY: {
    label: "Grocery",
    background:
      "radial-gradient(120% 90% at 50% 15%, #1e2c1e 0%, #141f14 55%, #0b140b 100%)",
    glow: "rgba(150,200,120,0.16)",
    ambient: "rgba(90,150,70,0.14)",
    accent: "#96C878",
  },
  "PERSONAL CARE": {
    label: "Personal Care",
    background:
      "radial-gradient(120% 90% at 50% 15%, #241f3a 0%, #171326 55%, #0d0a17 100%)",
    glow: "rgba(150,130,230,0.18)",
    ambient: "rgba(90,110,210,0.16)",
    accent: "#9682E6",
  },
  OTHER: {
    label: "Other",
    background:
      "radial-gradient(120% 90% at 50% 15%, #262a30 0%, #171b20 55%, #0c0f13 100%)",
    glow: "rgba(212,175,55,0.14)",
    ambient: "rgba(140,140,150,0.12)",
    accent: "#D4AF37",
  },
};

const DEFAULT_THEME = THEMES.OTHER;

/**
 * Resolve a category string (displayCategory or category) to an art theme.
 * Falls back to keyword matching, then to a neutral default.
 */
export function getCategoryArt(category?: string | null): CategoryArt {
  if (!category) return DEFAULT_THEME;
  const key = category.trim().toUpperCase();

  if (THEMES[key]) return THEMES[key];

  // keyword fallbacks for legacy / partial category strings
  if (/(COFFEE|TEA|BEVERAGE|DRINK|JUICE)/.test(key)) return THEMES.BEVERAGES;
  if (/(DAIRY|MILK|GHEE|BUTTER|CHEESE|CURD)/.test(key)) return THEMES.DAIRY;
  if (/(CHOCOLATE|SWEET|CANDY|DESSERT)/.test(key)) return THEMES["SWEETS & CHOCOLATE"];
  if (/(SNACK|BISCUIT|PAPAD|APPALAM|CHIP|NAMKEEN)/.test(key)) return THEMES["SNACKS & BISCUITS"];
  if (/(MASALA|SPICE|POWDER|PICKLE|PASTE)/.test(key)) return THEMES["MASALA & SPICES"];
  if (/(GROCERY|RICE|FLOUR|OIL|DAL|LENTIL|GRAIN|ATTA)/.test(key)) return THEMES.GROCERY;
  if (/(PERSONAL|CARE|SOAP|SHAMPOO|BEAUTY|HYGIENE)/.test(key)) return THEMES["PERSONAL CARE"];

  return DEFAULT_THEME;
}
