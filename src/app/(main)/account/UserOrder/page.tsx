import { cookies } from "next/headers";
import UserOrderClient from "./UserOrderClient";

async function getOrders() {

const cookieStore = await cookies();
const token = cookieStore.get("accessToken")?.value;

console.log(token, "token from cookies")

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/sales`, {
    cache: "no-store",
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "application/json",
    },
  });

  const data = await res.json();
  return data?.data || [];
}

export default async function OrdersPage() {
  const orders = await getOrders();

  return <UserOrderClient initialOrders={orders} />;
}