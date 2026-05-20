// services/productService.ts

import { fetchAPI } from "@/lib/fetchAPI";


export const getProductsByTag = async (tag: string,) => {
  // আপনার কুয়েরি অনুযায়ী: ?marketingTags=new
  return await fetchAPI<any[]>(`/product?marketingTags=${tag}`);
};