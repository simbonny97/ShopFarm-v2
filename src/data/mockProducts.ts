import type { Product, SellerInfo } from "@/types";

/**
 * Demo data for the Phase 1.5 UI only.
 * Replaced by Firestore (products collection) in the Firebase phase.
 */
export const MOCK_SELLERS: Record<string, SellerInfo> = {
  "s-farmfresh": {
    id: "s-farmfresh",
    name: "FarmFresh Agritech",
    market: "Wuse Market, Abuja",
    initials: "FA",
    rating: 4.8,
    reviewsCount: 214,
    phone: "+234 801 234 5678",
    badge: "Top Farmer",
  },
  "s-greenvalley": {
    id: "s-greenvalley",
    name: "Green Valley Farms",
    market: "Gosa Market, Abuja",
    initials: "GV",
    rating: 4.6,
    reviewsCount: 98,
    phone: "+234 802 345 6789",
  },
  "s-harvestpoint": {
    id: "s-harvestpoint",
    name: "Harvest Point Co-op",
    market: "Karmo Market, Abuja",
    initials: "HP",
    rating: 4.7,
    reviewsCount: 152,
    phone: "+234 803 456 7890",
  },
  "s-kubwafresh": {
    id: "s-kubwafresh",
    name: "Kubwa Fresh Supply",
    market: "Kubwa Market, Abuja",
    initials: "KF",
    rating: 4.5,
    reviewsCount: 76,
    phone: "+234 804 567 8901",
  },
  "s-nyanyagrain": {
    id: "s-nyanyagrain",
    name: "Nyanya Grain Traders",
    market: "Nyanya Market, Abuja",
    initials: "NG",
    rating: 4.4,
    reviewsCount: 61,
    phone: "+234 805 678 9012",
  },
  "s-mararabacass": {
    id: "s-mararabacass",
    name: "Mararaba Cassava Co.",
    market: "Mararaba Market, Abuja",
    initials: "MC",
    rating: 4.3,
    reviewsCount: 44,
    phone: "+234 806 789 0123",
  },
  "s-gwagwgreen": {
    id: "s-gwagwgreen",
    name: "Gwagwalada Greenfields",
    market: "Gwagwalada Market, Abuja",
    initials: "GG",
    rating: 4.6,
    reviewsCount: 89,
    phone: "+234 807 890 1234",
  },
  "s-kujefarm": {
    id: "s-kujefarm",
    name: "Kuje Farm Collective",
    market: "Kuje Market, Abuja",
    initials: "KC",
    rating: 4.7,
    reviewsCount: 118,
    phone: "+234 808 901 2345",
  },
  "s-gosapoultry": {
    id: "s-gosapoultry",
    name: "Gosa Poultry Farm",
    market: "Gosa Market, Abuja",
    initials: "GP",
    rating: 4.9,
    reviewsCount: 176,
    phone: "+234 809 012 3456",
  },
  "s-wusefruit": {
    id: "s-wusefruit",
    name: "Wuse Fruit Market",
    market: "Wuse Market, Abuja",
    initials: "WM",
    rating: 4.5,
    reviewsCount: 67,
    phone: "+234 810 123 4567",
  },
};

const DAY = 86_400_000;
const NOW = Date.now();

const sellerProduct = (
  sellerId: string,
  input: Omit<
    Product,
    "id" | "sellerId" | "sellerName" | "createdAt" | "organic" | "inStock"
  > &
    Partial<Pick<Product, "organic" | "inStock">>
): Product => {
  const seller = MOCK_SELLERS[sellerId];
  return {
    organic: true,
    inStock: true,
    ...input,
    id: input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    sellerId,
    sellerName: seller?.name ?? "ShopFarm Seller",
    createdAt: NOW - Math.floor(Math.random() * 30) * DAY,
  };
};

export const MOCK_PRODUCTS: Product[] = [
  sellerProduct("s-farmfresh", {
    name: "Fresh Tomatoes",
    description:
      "Juicy, sun-ripened tomatoes harvested this morning at the Wuse farms. Perfect for stews, soups and salads.",
    price: 5000,
    quantity: 40,
    marketId: "wuse",
    marketName: "Wuse",
    imageUrl:
      "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80",
    category: "Vegetables",
    unit: "per basket",
    rating: 4.9,
    reviewsCount: 120,
  }),
  sellerProduct("s-kujefarm", {
    name: "Fresh Tomatoes",
    description:
      "Farm-picked tomatoes from Kuje, hand-sorted and ready for the pot. Sweet, firm and full of flavour.",
    price: 4800,
    quantity: 25,
    marketId: "kuje",
    marketName: "Kuje",
    imageUrl:
      "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=600&q=80",
    category: "Vegetables",
    unit: "per basket",
    rating: 4.6,
    reviewsCount: 42,
  }),
  sellerProduct("s-greenvalley", {
    name: "Red Onions",
    description:
      "Bold, crisp red onions grown in Gosa. Long-lasting and excellent for fried stews and garnishes.",
    price: 4500,
    quantity: 60,
    marketId: "gosa",
    marketName: "Gosa",
    imageUrl:
      "https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=600&q=80",
    category: "Vegetables",
    unit: "per bag",
    rating: 4.7,
    reviewsCount: 88,
  }),
  sellerProduct("s-kubwafresh", {
    name: "Red Onions",
    description:
      "Fresh red onions delivered from Kubwa. Medium-sized, sweet and spicy — ideal for any kitchen.",
    price: 4700,
    quantity: 30,
    marketId: "kubwa",
    marketName: "Kubwa",
    imageUrl:
      "https://images.unsplash.com/photo-1518977956812-cd3dbadaaf31?auto=format&fit=crop&w=600&q=80",
    category: "Vegetables",
    unit: "per bag",
    rating: 4.5,
    reviewsCount: 35,
  }),
  sellerProduct("s-harvestpoint", {
    name: "Fresh Pepper (Atarodo)",
    description:
      "Hot and aromatic atarodo pepper from Karmo. The essential base for rich Nigerian pepper sauces.",
    price: 3800,
    quantity: 35,
    marketId: "karmo",
    marketName: "Karmo",
    imageUrl:
      "https://images.unsplash.com/photo-1587330979094-e2c94bbefb0e?auto=format&fit=crop&w=600&q=80",
    category: "Vegetables",
    unit: "per bag",
    rating: 4.8,
    reviewsCount: 74,
  }),
  sellerProduct("s-kujefarm", {
    name: "Fresh Pepper (Atarodo)",
    description:
      "Sun-dried and fresh atarodo from Kuje farms. Pungent, flavourful and free of chemicals.",
    price: 4000,
    quantity: 20,
    marketId: "kuje",
    marketName: "Kuje",
    imageUrl:
      "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=600&q=80",
    category: "Vegetables",
    unit: "per bag",
    rating: 4.6,
    reviewsCount: 29,
  }),
  sellerProduct("s-kubwafresh", {
    name: "White Yam",
    description:
      "Big, fresh tubers of white yam from Kubwa. Perfect for pounded yam, porridge or roasting.",
    price: 8500,
    quantity: 25,
    marketId: "kubwa",
    marketName: "Kubwa",
    imageUrl:
      "https://images.unsplash.com/photo-1597003923793-98f9a5bd5a8e?auto=format&fit=crop&w=600&q=80",
    category: "Roots & Tubers",
    unit: "per 4 tubers",
    rating: 4.7,
    reviewsCount: 63,
  }),
  sellerProduct("s-nyanyagrain", {
    name: "Local Rice",
    description:
      "High-quality Nigerian-grown rice from Nyanya. Soft, non-sticky and great for jollof.",
    price: 65000,
    quantity: 20,
    marketId: "nyanya",
    marketName: "Nyanya",
    imageUrl:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
    category: "Grains",
    unit: "per 50kg bag",
    rating: 4.8,
    reviewsCount: 57,
  }),
  sellerProduct("s-mararabacass", {
    name: "Garri",
    description:
      "White garri, freshly processed in Mararaba. Smooth to eat — great for soaking or making eba.",
    price: 45000,
    quantity: 30,
    marketId: "mararaba",
    marketName: "Mararaba",
    imageUrl:
      "https://images.unsplash.com/photo-1607301405390-d831c0178e5d?auto=format&fit=crop&w=600&q=80",
    category: "Roots & Tubers",
    unit: "per 50kg bag",
    rating: 4.6,
    reviewsCount: 48,
  }),
  sellerProduct("s-wusefruit", {
    name: "Plantain",
    description:
      "Ripe, sweet plantains from Wuse. Great fried, roasted or boiled with sauce.",
    price: 6000,
    quantity: 28,
    marketId: "wuse",
    marketName: "Wuse",
    imageUrl:
      "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80",
    category: "Fruits",
    unit: "per bunch",
    rating: 4.5,
    reviewsCount: 52,
  }),
  sellerProduct("s-kujefarm", {
    name: "Sweet Plantain",
    description:
      "Big sweet plantains grown on the Kuje plateau. Firm and golden, ready for the pan.",
    price: 5800,
    quantity: 18,
    marketId: "kuje",
    marketName: "Kuje",
    imageUrl:
      "https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&w=600&q=80",
    category: "Fruits",
    unit: "per bunch",
    rating: 4.7,
    reviewsCount: 33,
  }),
  sellerProduct("s-gosapoultry", {
    name: "Frozen Chicken",
    description:
      "Clean, well-dressed frozen chicken from Gosa Poultry Farm. Halal-processed and farm-raised.",
    price: 9500,
    quantity: 50,
    marketId: "gosa",
    marketName: "Gosa",
    imageUrl:
      "https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=600&q=80",
    category: "Meat & Poultry",
    unit: "per bird",
    rating: 4.9,
    reviewsCount: 141,
  }),
  sellerProduct("s-gwagwgreen", {
    name: "Green Pepper",
    description:
      "Crunchy green bell peppers from Gwagwalada. Sweet, fresh and full of vitamins.",
    price: 4200,
    quantity: 22,
    marketId: "gwagwalada",
    marketName: "Gwagwalada",
    imageUrl:
      "https://images.unsplash.com/photo-1589930619078-d10b0e64f1a0?auto=format&fit=crop&w=600&q=80",
    category: "Vegetables",
    unit: "per bag",
    rating: 4.4,
    reviewsCount: 27,
  }),
  sellerProduct("s-gwagwgreen", {
    name: "Fresh Tomatoes",
    description:
      "Bright, firm tomatoes from Gwagwalada greenhouses. Harvested daily for maximum freshness.",
    price: 5200,
    quantity: 16,
    marketId: "gwagwalada",
    marketName: "Gwagwalada",
    imageUrl:
      "https://images.unsplash.com/photo-1607301405390-d831c0178e5d?auto=format&fit=crop&w=600&q=80",
    category: "Vegetables",
    unit: "per basket",
    rating: 4.3,
    reviewsCount: 19,
  }),
];
