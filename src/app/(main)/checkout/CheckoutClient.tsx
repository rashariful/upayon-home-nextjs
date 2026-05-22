"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useShop } from "@/context/ShopContext";
import { fetchAPI } from "@/lib/fetchAPI";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import { Truck, CreditCard, CheckCircle2 } from "lucide-react";

export default function CheckoutClient() {
  const router = useRouter();
  const { cart, cartTotal, clearCart } = useShop();

  const [step, setStep] = useState(0);

  const [shipping, setShipping] = useState({
    name: "",
    phone: "",
    address: "",
    email: "",
    city: "Dhaka",
  });

  const [payment, setPayment] = useState("cod");

  const shippingCharge = cartTotal >= 10000 ? 0 : 60;
  const total = cartTotal + shippingCharge;

  if (!cart.length) {
    router.push("/cart");
    return null;
  }

  // PLACE ORDER
  const placeOrder = async () => {
    const payload = {
      customer: {
        name: shipping.name,
        number: shipping.phone,
        address: shipping.address,
        email: shipping.email,
      },
      deliveryType: shipping.city?.toLowerCase().includes("dhaka") ? 1 : 2,
      deliveryCharge: shippingCharge,
      paymentMethod: payment,
      subTotal: cartTotal,
      grandTotal: total,
      status: "pending",
      items: cart.map((i: any) => ({
        product: i.product._id,
        name: i.product.name,
        price: i.product.price,
        quantity: i.qty,
      })),
    };

    const res = await fetchAPI("/sales", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (res?._id || res?.orderId) {
      clearCart();
      router.push(`/order-success?id=${res._id || res.orderId}`);
    } else {
      alert("Order failed");
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 grid lg:grid-cols-3 gap-6">
      
      {/* LEFT SIDE */}
      <div className="lg:col-span-2 space-y-6">
        <h1 className="text-3xl font-bold">Checkout</h1>

        {/* STEP INDICATOR */}
        <div className="flex gap-3 text-sm">
          {["Shipping", "Payment", "Review"].map((s, i) => (
            <div
              key={s}
              className={`px-3 py-1 rounded-full ${
                i <= step ? "bg-black text-white" : "bg-gray-200"
              }`}
            >
              {s}
            </div>
          ))}
        </div>

        {/* STEP 1 - SHIPPING */}
        {step === 0 && (
          <div className="border rounded-xl p-6 space-y-4">
            <h2 className="flex items-center gap-2 font-semibold">
              <Truck /> Shipping Information
            </h2>

            <div className="space-y-3">
              <Input
                placeholder="Full Name"
                value={shipping.name}
                onChange={(e) =>
                  setShipping({ ...shipping, name: e.target.value })
                }
              />

              <Input
                placeholder="Phone"
                value={shipping.phone}
                onChange={(e) =>
                  setShipping({ ...shipping, phone: e.target.value })
                }
              />

              <Input
                placeholder="Address"
                value={shipping.address}
                onChange={(e) =>
                  setShipping({ ...shipping, address: e.target.value })
                }
              />

              <Input
                placeholder="Email"
                value={shipping.email}
                onChange={(e) =>
                  setShipping({ ...shipping, email: e.target.value })
                }
              />
            </div>

            <Button
              className="w-full"
              onClick={() => setStep(1)}
              disabled={!shipping.name || !shipping.phone || !shipping.address}
            >
              Continue to Payment
            </Button>
          </div>
        )}

        {/* STEP 2 - PAYMENT */}
        {step === 1 && (
          <div className="border rounded-xl p-6 space-y-4">
            <h2 className="flex items-center gap-2 font-semibold">
              <CreditCard /> Payment Method
            </h2>

            <RadioGroup value={payment} onValueChange={setPayment}>
              <label className="flex items-center gap-2 border p-3 rounded-lg">
                <RadioGroupItem value="cod" />
                Cash on Delivery
              </label>

              <label className="flex items-center gap-2 border p-3 rounded-lg">
                <RadioGroupItem value="bkash" />
                bKash
              </label>

              <label className="flex items-center gap-2 border p-3 rounded-lg">
                <RadioGroupItem value="card" />
                Card Payment
              </label>
            </RadioGroup>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(0)}>
                Back
              </Button>

              <Button onClick={() => setStep(2)}>
                Review Order
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3 - REVIEW */}
        {step === 2 && (
          <div className="border rounded-xl p-6 space-y-4">
            <h2 className="flex items-center gap-2 font-semibold">
              <CheckCircle2 /> Review Order
            </h2>

            <div className="text-sm space-y-1">
              <p>Name: {shipping.name}</p>
              <p>Phone: {shipping.phone}</p>
              <p>Address: {shipping.address}</p>
              <p>Payment: {payment}</p>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>

              <Button onClick={placeOrder}>
                Place Order · ৳{total}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT SIDEBAR */}
      <div className="border rounded-xl p-6 h-fit sticky top-20">
        <h3 className="font-semibold mb-4">Order Summary</h3>

        <div className="space-y-2 text-sm">
          {cart.map((i: any) => (
            <div key={i.product._id} className="flex justify-between">
              <span>
                {i.product.name} × {i.qty}
              </span>
              <span>৳{i.product.price * i.qty}</span>
            </div>
          ))}
        </div>

        <hr className="my-3" />

        <div className="text-sm space-y-1">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>৳{cartTotal}</span>
          </div>

          <div className="flex justify-between">
            <span>Shipping</span>
            <span>{shippingCharge === 0 ? "FREE" : `৳${shippingCharge}`}</span>
          </div>

          <div className="flex justify-between font-bold text-lg">
            <span>Total</span>
            <span>৳{total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}