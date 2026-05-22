"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useShop } from "@/context/ShopContext";
import { useAuth } from "@/context/AuthContext";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import {
  CheckCircle2,
  ChevronRight,
  Truck,
  CreditCard,
  ClipboardCheck,
} from "lucide-react";

import { useGtmEvents } from "@/hooks/useGtmEvents";
import { fetchAPI } from "@/lib/fetchAPI";

const steps = ["Shipping", "Payment", "Review"];

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useShop();
  const { user } = useAuth();
  const router = useRouter();

  const { trackInitialCheckout, trackPurchase, trackEvent } = useGtmEvents();

  const [step, setStep] = useState(0);

  const [shipping, setShipping] = useState({
    name: user?.name ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
    email: user?.email ?? "",
    city: "Dhaka",
    note: "",
  });

  const [payment, setPayment] = useState("cod");

  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const ship = cartTotal >= 10000 ? 0 : 60;
  const total = cartTotal + ship - discount;

  // Redirect if cart empty (Next.js way)
  useEffect(() => {
    if (cart.length === 0) {
      router.replace("/cart");
    }
  }, [cart, router]);

  useEffect(() => {
    if (cart.length > 0) {
      trackInitialCheckout({
        ecommerce: {
          currency: "BDT",
          value: cartTotal,
          items: cart.map(({ product, qty }) => ({
            item_id: product._id,
            item_name: product.name,
            price: product.discountPrice || product.price,
            quantity: qty,
          })),
        },
      });
    }
  }, [cart, cartTotal, trackInitialCheckout]);

  const applyCoupon = async () => {
    try {
      if (!couponCode) return alert("Enter coupon code");

      setCouponLoading(true);

      const res = await fetchAPI("/coupon/apply", {
        method: "POST",
        body: JSON.stringify({
          code: couponCode,
          cartTotal,
        }),
      });

      if (res.discount !== undefined) {
        setDiscount(res.discount);
        setAppliedCoupon(res.coupon);
      } else {
        alert(res.message || "Coupon apply failed");
      }
    } catch (err) {
      console.error(err);
      alert("Coupon apply failed");
    } finally {
      setCouponLoading(false);
    }
  };

  const placeOrder = async () => {
    try {
      const orderPayload = {
        customer: {
          name: shipping.name,
          number: shipping.phone,
          address: shipping.address,
          email: shipping.email,
        },
        deliveryType: shipping.city?.toLowerCase().includes("dhaka") ? 1 : 2,
        deliveryCharge: ship,
        paymentMethod: payment,
        paidAmount: payment !== "cod" ? total : 0,
        subTotal: cartTotal,
        grandTotal: total,
        due: payment === "cod" ? total : 0,
        note: shipping.note || "",
        couponCode: appliedCoupon || "",
        status: "pending",
        items: cart.map((i) => ({
          product: i.product._id,
          name: i.product.name,
          price: i.product.discountPrice || i.product.price,
          quantity: i.qty,
          thumbnail: { url: i.product?.thumbnail?.url || "" },
        })),
      };

      const result = await fetchAPI("/sales", {
        method: "POST",
        body: JSON.stringify(orderPayload),
      });

      if (result && (result.orderId || result._id)) {
        const order = result;

        trackPurchase({
          order_id: order.orderId || order._id,
          value: total,
          currency: "BDT",
          customer_name: shipping.name,
          phone_number: shipping.phone,
          delivery_area: shipping.city,
          items: cart.map((i) => ({
            id: i.product._id,
            name: i.product.name,
            price: i.product.discountPrice || i.product.price,
            quantity: i.qty,
          })),
        });

        clearCart();
        router.push(`/order-success?id=${order._id || order.orderId}`);
      } else {
        alert("Order failed. Please try again.");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred while placing your order.");
    }
  };

  if (cart.length === 0) return null;

  return (
    <div className="container py-10 max-w-5xl">
      <h1 className="text-3xl font-extrabold mb-6">Checkout</h1>

      {/* STEP INDICATOR */}
      <div className="flex items-center justify-between mb-8 bg-card rounded-2xl p-5 border">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-3 flex-1">
            <div
              className={`h-9 w-9 rounded-full grid place-items-center ${
                i <= step ? "bg-primary text-white" : "bg-muted"
              }`}
            >
              {i < step ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
            </div>
            <span className="hidden sm:inline text-sm font-semibold">
              {s}
            </span>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        {/* LEFT */}
        <div className="bg-card rounded-2xl border p-6">
          {step === 0 && (
            <>
              <div className="flex items-center gap-2 mb-5">
                <Truck className="h-5 w-5" />
                <h2 className="text-xl font-bold">Shipping Information</h2>
              </div>

              <Input
                placeholder="Full Name"
                value={shipping.name}
                onChange={(e) =>
                  setShipping({ ...shipping, name: e.target.value })
                }
              />

              <Input
                placeholder="Phone"
                className="mt-3"
                value={shipping.phone}
                onChange={(e) =>
                  setShipping({ ...shipping, phone: e.target.value })
                }
              />

              <Input
                placeholder="Address"
                className="mt-3"
                value={shipping.address}
                onChange={(e) =>
                  setShipping({ ...shipping, address: e.target.value })
                }
              />

              <Button className="mt-6" onClick={() => setStep(1)}>
                Continue <ChevronRight />
              </Button>
            </>
          )}

          {step === 1 && (
            <>
              <div className="flex items-center gap-2 mb-5">
                <CreditCard className="h-5 w-5" />
                <h2 className="text-xl font-bold">Payment</h2>
              </div>

              <RadioGroup value={payment} onValueChange={setPayment}>
                <label>
                  <RadioGroupItem value="cod" /> Cash on Delivery
                </label>
                <label>
                  <RadioGroupItem value="bkash" /> bKash
                </label>
              </RadioGroup>

              <div className="flex gap-3 mt-6">
                <Button variant="outline" onClick={() => setStep(0)}>
                  Back
                </Button>
                <Button onClick={() => setStep(2)}>Review</Button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="flex items-center gap-2 mb-5">
                <ClipboardCheck className="h-5 w-5" />
                <h2 className="text-xl font-bold">Review Order</h2>
              </div>

              <Button onClick={() => setStep(1)} variant="outline">
                Back
              </Button>

              <Button className="ml-3" onClick={placeOrder}>
                Place Order · ৳{total}
              </Button>
            </>
          )}
        </div>

        {/* RIGHT */}
        <aside className="bg-card border p-6 rounded-2xl h-fit">
          <h3 className="font-bold mb-3">Summary</h3>
          <div className="text-sm">Subtotal: ৳{cartTotal}</div>
          <div className="text-sm">Shipping: ৳{ship}</div>
          <div className="font-bold mt-2">Total: ৳{total}</div>

          <Link href="/cart" className="text-xs block mt-4">
            ← Edit Cart
          </Link>
        </aside>
      </div>
    </div>
  );
}