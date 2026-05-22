// lib/fetchAPI.ts

export type FetchOptions = RequestInit;

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api/v1";

export async function fetchAPI<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },

      // Next.js cache control
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(
        `Failed to fetch ${endpoint}: ${res.status}`
      );
    }

    const json = await res.json();

    // API returns { data: [...] }
    if (json && "data" in json) {
      return json.data as T;
    }

    // API returns direct object/array
    return json as T;
  } catch (error) {
    console.error(`[fetchAPI] ${endpoint}`, error);
    throw error;
  }
}


// export type FetchOptions = RequestInit;

// export async function fetchAPI<T>(
//   endpoint: string,
//   options: FetchOptions = {}
// ): Promise<T> {
//   const BASE_URL = import.meta.env.VITE_API_BASE_URL;

//   const res = await fetch(`${BASE_URL}${endpoint}`, {
//     ...options,
//     headers: {
//       "Content-Type": "application/json",
//       ...(options.headers || {}),
//     },
//   });

//   if (!res.ok) {
//     throw new Error(`Failed to fetch ${endpoint}: ${res.status}`);
//   }

//   return res.json(); // 👈 FULL RESPONSE RETURN
// }
