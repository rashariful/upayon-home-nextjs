"use client";

// ✅ Tiny Client Component island — only this button is interactive
// The entire ProductSection grid is Server-rendered HTML
// Only this small "Add to Cart" button hydrates on client

import { useState } from "react";
import { ShoppingCart, Check } from "lucide-react";
import { useShop } from "@/context/ShopContext";

interface AddToCartButtonProps {
  product: any;
  className?: string;
  fullWidth?: boolean;
}

export function AddToCartButton({
  product,
  className = "",
  fullWidth = true,
}: AddToCartButtonProps) {
  const { addToCart } = useShop();
  const [added, setAdded] = useState(false);
  const isOutOfStock = product.stockStatus === "out_of_stock";

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;

    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <button
      onClick={handleAdd}
      disabled={isOutOfStock}
      className={`
        flex items-center justify-center gap-1.5 h-8 rounded-lg text-xs font-semibold transition-all
        ${fullWidth ? "w-full" : "px-4"}
        ${isOutOfStock
          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
          : added
          ? "bg-green-500 text-white"
          : "bg-primary/10 text-primary hover:bg-primary hover:text-white"
        }
        ${className}
      `}
    >
      {added ? (
        <>
          <Check className="h-3.5 w-3.5" />
          Added!
        </>
      ) : (
        <>
          <ShoppingCart className="h-3.5 w-3.5" />
          {isOutOfStock ? "Out of Stock" : "Add to Cart"}
        </>
      )}
    </button>
  );
}
