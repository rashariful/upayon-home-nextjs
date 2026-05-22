import { fetchAPI } from "@/lib/fetchAPI";
import WishlistClient from "./WishlistClient";

// Server page optimization headers metadata definition
export const metadata = {
  title: "My Wishlist | Upayon",
  description: "Save your favorite products to buy later.",
};

export default async function WishlistPage() {
  let products: any[] = [];
  
  try {
    // 🚀 Server side direct data fetching (No useEffect layout jumps)
    products = await fetchAPI<any[]>("/product");
  } catch (err) {
    console.error("Failed to load products on server side:", err);
  }

  // Pure data structure pass hobe interactive client wrapper dynamic state mechanism er kache
  return <WishlistClient products={products} />;
}