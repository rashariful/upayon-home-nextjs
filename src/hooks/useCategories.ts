import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/fetchAPI";

export const useCategories = () => {
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchAPI("/category?limit=500");
        setCategories((res as any[]) || []);
      } catch (err) {
        console.error(err);
      }
    };

    load();
  }, []);

  return categories;
};