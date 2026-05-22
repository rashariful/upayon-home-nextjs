"use client";

import React, { useState } from "react";
// import Invoice from "@/components/Invoice";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Invoice from "./Invoice";

interface OrderItem {
  _id: string;
  name: string;
  price: number;
  quantity: number;
  thumbnail?: { url: string };
  product?: { thumbnail?: { url: string } };
}

interface Order {
  _id: string;
  orderId: string;
  status: string;
  grandTotal: number;
  createdAt: string;
  customer: {
    name: string;
    number: string;
    address: string;
  };
  items: OrderItem[];
}

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  delivered: "bg-green-100 text-green-800",
  canceled: "bg-red-100 text-red-800",
};

export default function UserOrderClient({
  initialOrders,
}: {
  initialOrders: Order[];
}) {
  const [orders] = useState<Order[]>(initialOrders);
  console.log(
    orders, "from client side ordrs details"
  )
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold">My Orders</h1>

      <div className="space-y-6 mt-6">
        {orders?.map((order) => (
          <div key={order._id} className="border rounded-xl bg-white">
            
            {/* Header */}
            <div className="flex justify-between p-4 bg-gray-50">
              <div>
                <p className="text-xs text-gray-500">Order ID</p>
                <p className="font-semibold">{order.orderId}</p>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-sm ${
                  STATUS_COLOR[order.status] || "bg-gray-100"
                }`}
              >
                {order.status}
              </span>

              <p className="font-bold">
                ৳{order.grandTotal?.toLocaleString()}
              </p>
            </div>

            {/* Items */}
            <div>
              {order.items?.map((item) => (
                <div
                  key={item._id}
                  className="flex gap-4 p-4 border-t"
                >
                  <img
                    src={
                      item?.product?.thumbnail?.url ||
                      item?.thumbnail?.url ||
                      "/placeholder.png"
                    }
                    className="w-14 h-14 rounded object-cover"
                  />

                  <div className="flex-1">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-500">
                      Qty: {item.quantity}
                    </p>
                  </div>

                  <p>
                    ৳{(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="flex justify-between p-4 bg-gray-50">
              <div className="text-sm">
                <p>{order.customer.name}</p>
                <p>{order.customer.number}</p>
              </div>

              <button
                onClick={() => {
                  setSelectedOrder(order);
                  setOpen(true);
                }}
                className="bg-black text-white px-4 py-2 rounded"
              >
                View Invoice
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* shadcn Modal (Dialog) */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Invoice</DialogTitle>
          </DialogHeader>

          {selectedOrder && <Invoice order={selectedOrder} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}