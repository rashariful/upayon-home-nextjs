import React, { useEffect, useState } from "react";
import axios from "axios";
import { Modal, Empty, message } from "antd";
import Invoice from "./Invoice";

interface OrderItem {
  _id: string;
  name: string;
  price: number;
  quantity: number;
  variantSku?: string;
  thumbnail?: {
    url: string;
  };
  product?: {
    thumbnail?: {
      url: string;
    };
  };
}

interface Order {
  _id: string;
  orderId: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  grandTotal: number;
  subTotal: number;
  deliveryCharge: number;
  paidAmount: number;
  due: number;
  createdAt: string;
  customer: {
    name: string;
    number: string;
    email?: string;
    address: string;
  };
  items: OrderItem[];
}

// Status configuration
const STATUS_COLOR: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  "ready to delivery": "bg-blue-100 text-blue-800",
  delivered: "bg-green-100 text-green-800",
  canceled: "bg-red-100 text-red-800",
  returned: "bg-purple-100 text-purple-800",
  "no answer": "bg-gray-100 text-gray-800",
};

// Simple Skeleton
const OrderSkeleton = () => (
  <div className="bg-white rounded-xl border p-5 animate-pulse">
    <div className="flex justify-between mb-4">
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 rounded w-24"></div>
        <div className="h-5 bg-gray-200 rounded w-32"></div>
      </div>
      <div className="h-8 bg-gray-200 rounded w-24"></div>
    </div>
    <div className="space-y-3">
      <div className="h-20 bg-gray-200 rounded"></div>
      <div className="h-20 bg-gray-200 rounded"></div>
    </div>
    <div className="flex justify-between mt-4 pt-3 border-t">
      <div className="h-4 bg-gray-200 rounded w-40"></div>
      <div className="h-8 bg-gray-200 rounded w-28"></div>
    </div>
  </div>
);

function UserOrder() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [openInvoice, setOpenInvoice] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        const response = await axios.get(
          `${import.meta.env.VITE_REACT_APP_ROOT}/sales`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setOrders(response?.data?.data || []);
      } catch (error: any) {
        message.error(error?.response?.data?.message || "Failed to fetch orders");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {[1, 2, 3].map((i) => (
          <OrderSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
        <p className="text-gray-500 mt-1">View and track your orders</p>
      </div>

      {/* Empty State */}
      {orders.length === 0 && (
        <div className="bg-white rounded-xl border p-12 text-center">
          <Empty description="No orders found" />
        </div>
      )}

      {/* Orders List */}
      <div className="space-y-6">
        {orders.map((order) => {
          const statusColor = STATUS_COLOR[order.status?.toLowerCase()] || "bg-gray-100 text-gray-800";
          
          return (
            <div key={order._id} className="bg-white rounded-xl border overflow-hidden shadow-sm hover:shadow-md transition">
              {/* Order Header */}
              <div className="bg-gray-50 px-5 py-4 border-b flex flex-wrap justify-between items-center gap-3">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Order ID</p>
                  <p className="font-semibold text-gray-900">{order.orderId}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                
                <div>
                  <p className="text-xs text-gray-500 uppercase">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium capitalize mt-1 ${statusColor}`}>
                    {order.status}
                  </span>
                </div>
                
                <div>
                  <p className="text-xs text-gray-500 uppercase">Total</p>
                  <p className="text-xl font-bold text-gray-900">
                    ৳{Math.round(order.grandTotal || 0).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Order Items */}
              <div className="divide-y">
                {order.items?.map((item) => (
                  <div key={item._id} className="p-4 flex gap-4">
                    <img
                      src={item?.product?.thumbnail?.url || item?.thumbnail?.url || "/placeholder.png"}
                      alt={item.name}
                      className="w-16 h-16 rounded-lg object-cover border"
                      onError={(e) => ((e.target as HTMLImageElement).src = "/placeholder.png")}
                    />
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{item.name}</h3>
                      {item.variantSku && (
                        <p className="text-xs text-gray-500">SKU: {item.variantSku}</p>
                      )}
                      <div className="flex gap-4 mt-2 text-sm text-gray-600">
                        <span>Qty: {item.quantity}</span>
                        <span>Price: ৳{Math.round(item.price)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Item Total</p>
                      <p className="font-semibold">৳{Math.round(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Footer */}
              <div className="bg-gray-50 px-5 py-4 border-t flex flex-wrap justify-between items-center gap-4">
                <div className="text-sm space-y-1">
                  <p><span className="font-medium">Customer:</span> {order.customer?.name}</p>
                  <p><span className="font-medium">Phone:</span> {order.customer?.number}</p>
                  <p className="text-gray-600"><span className="font-medium">Address:</span> {order.customer?.address}</p>
                </div>
                
                <div className="text-right">
                  <div className="space-y-1 text-sm">
                    <p>Delivery: ৳{Math.round(order.deliveryCharge || 0)}</p>
                    <p>Paid: ৳{Math.round(order.paidAmount || 0)}</p>
                    {order.due > 0 && <p className="text-red-600 font-medium">Due: ৳{Math.round(order.due)}</p>}
                  </div>
                  <button
                    onClick={() => {
                      setSelectedOrder(order);
                      setOpenInvoice(true);
                    }}
                    className="mt-3 px-5 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg text-sm font-medium transition"
                  >
                    View Invoice
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Invoice Modal */}
      <Modal
        open={openInvoice}
        onCancel={() => setOpenInvoice(false)}
        footer={null}
        width={1000}
        centered
        destroyOnClose
      >
        {selectedOrder && <Invoice order={selectedOrder} />}
      </Modal>
    </div>
  );
}

export default UserOrder;