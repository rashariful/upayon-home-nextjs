import { useState, useEffect } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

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

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useShop();
  const { user } = useAuth();
  const nav = useNavigate();

  // ✅ GTM
  const { trackInitialCheckout, trackPurchase, trackEvent } = useGtmEvents();

  const [step, setStep] = useState(0);

  // ================= SHIPPING =================
  const [shipping, setShipping] = useState({
    name: user?.name ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
    email: user?.email ?? "",
    city: "Dhaka",
    note: "",
  });

  const [payment, setPayment] = useState("cod");

  // ================= COUPON STATES =================
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  // ================= SHIPPING CHARGE =================
  const ship = cartTotal >= 10000 ? 0 : 60;

  // ================= TOTAL =================
  const total = cartTotal + ship - discount;

  // ✅ Track initial checkout when component mounts or cart changes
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

  if (cart.length === 0) return <Navigate to="/cart" replace />;

  // ================= APPLY COUPON =================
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
      console.log(res);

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

  // ================= PLACE ORDER =================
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
        paidAmount: payment !== "cod" ? total : 0, // If not COD, assume paid online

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

          thumbnail: {
            url: i.product?.thumbnail?.url || "",
          },
        })),
      };

      const result = await fetchAPI("/sales", {
        method: "POST",
        body: JSON.stringify(orderPayload),
      });

      // ✅ Check if response has orderId or _id (meaning success)
      if (result && (result.orderId || result._id)) {
        const order = result;

        // Track purchase event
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

        // Clear cart only after successful order creation
        clearCart();

        // Navigate to order success page
        nav(`/order-success?id=${order._id || order.orderId}`);
      } else {
        console.error("Order creation failed:", result);
        alert("Order failed. Please try again.");
      }
    } catch (error) {
      console.error("Order failed:", error);
      alert("An error occurred while placing your order. Please try again.");
    }
  };

  return (
    <div>
      <div className="container py-10 max-w-5xl">
        <h1 className="text-3xl font-extrabold mb-6">Checkout</h1>

        {/* Stepper */}
        <div className="flex items-center justify-between mb-8 bg-card rounded-2xl p-5 border border-border">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-3 flex-1">
              <div
                className={`h-9 w-9 rounded-full grid place-items-center text-sm font-bold shrink-0 ${
                  i <= step
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {i < step ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
              </div>

              <span
                className={`text-sm font-semibold ${
                  i <= step ? "text-foreground" : "text-muted-foreground"
                } hidden sm:inline`}
              >
                {s}
              </span>

              {i < steps.length - 1 && (
                <ChevronRight className="h-4 w-4 text-muted-foreground mx-2" />
              )}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-[1fr_360px] gap-8">
          {/* LEFT */}
          <div className="bg-card rounded-2xl border border-border p-6 md:p-8">
            {/* STEP 1: SHIPPING */}
            {step === 0 && (
              <>
                <div className="flex items-center gap-2 mb-5">
                  <Truck className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-bold">Shipping Information</h2>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Full Name *</Label>
                    <Input
                      placeholder="Enter your full name"
                      value={shipping.name}
                      onChange={(e) =>
                        setShipping({
                          ...shipping,
                          name: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <Label>Phone *</Label>
                    <Input
                      placeholder="Enter your phone number"
                      value={shipping.phone}
                      onChange={(e) =>
                        setShipping({
                          ...shipping,
                          phone: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label>Address *</Label>
                    <Input
                      placeholder="Enter your full address"
                      value={shipping.address}
                      onChange={(e) =>
                        setShipping({
                          ...shipping,
                          address: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Email </Label>
                    <Input
                      placeholder="Enter your Email address"
                      value={shipping.email}
                      onChange={(e) =>
                        setShipping({
                          ...shipping,
                          email: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <Label>City *</Label>
                    <Input
                      placeholder="Enter your city"
                      value={shipping.city}
                      onChange={(e) =>
                        setShipping({
                          ...shipping,
                          city: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <Label>Note (Optional)</Label>
                    <Input
                      placeholder="Special instructions or notes"
                      value={shipping.note}
                      onChange={(e) =>
                        setShipping({
                          ...shipping,
                          note: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <Button
                  className="mt-6"
                  size="lg"
                  onClick={() => {
                    trackEvent("add_shipping_info", {
                      ecommerce: {
                        currency: "BDT",
                        value: total,
                        shipping_tier: "Standard",
                        items: cart.map(({ product, qty }) => ({
                          item_id: product._id,
                          item_name: product.name,
                          price: product.discountPrice || product.price,
                          quantity: qty,
                        })),
                      },
                      customer_city: shipping.city,
                    });
                    setStep(1);
                  }}
                  disabled={
                    !shipping.name || !shipping.phone || !shipping.address
                  }
                >
                  Continue to Payment
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </>
            )}

            {/* STEP 2: PAYMENT */}
            {step === 1 && (
              <>
                <div className="flex items-center gap-2 mb-5">
                  <CreditCard className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-bold">Payment Method</h2>
                </div>

                <RadioGroup
                  value={payment}
                  onValueChange={setPayment}
                  className="space-y-3"
                >
                  {[
                    {
                      id: "cod",
                      label: "Cash on Delivery",
                      desc: "Pay when you receive",
                    },
                    {
                      id: "bkash",
                      label: "bKash",
                      desc: "Send money to 013-2388-1122",
                    },
                    {
                      id: "nagad",
                      label: "Nagad",
                      desc: "Send money to 013-2388-1122",
                    },
                    {
                      id: "card",
                      label: "Card Payment",
                      desc: "Visa / Mastercard",
                    },
                  ].map((p) => (
                    <label
                      key={p.id}
                      className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                        payment === p.id
                          ? "border-primary bg-accent"
                          : "border-border hover:border-primary/40"
                      }`}
                    >
                      <RadioGroupItem value={p.id} />
                      <div>
                        <div className="font-semibold">{p.label}</div>
                        <div className="text-xs text-muted-foreground">
                          {p.desc}
                        </div>
                      </div>
                    </label>
                  ))}
                </RadioGroup>

                <div className="flex gap-3 mt-6">
                  <Button variant="outline" onClick={() => setStep(0)}>
                    ← Back
                  </Button>

                  <Button
                    onClick={() => {
                      trackEvent("add_payment_info", {
                        ecommerce: {
                          currency: "BDT",
                          value: total,
                          payment_type: payment,
                          items: cart.map(({ product, qty }) => ({
                            item_id: product._id,
                            item_name: product.name,
                            price: product.discountPrice || product.price,
                            quantity: qty,
                          })),
                        },
                      });
                      setStep(2);
                    }}
                  >
                    Review Order
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </>
            )}

            {/* STEP 3: REVIEW ORDER */}
            {step === 2 && (
              <>
                <div className="flex items-center gap-2 mb-5">
                  <ClipboardCheck className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-bold">Review Your Order</h2>
                </div>

                <div className="space-y-4 mb-5">
                  <div className="border border-border rounded-xl divide-y divide-border">
                    {cart.map(({ product, qty }) => {
                      const price = product.discountPrice || product.price;
                      return (
                        <div
                          key={product._id}
                          className="flex items-center gap-3 p-3"
                        >
                          <img
                            src={product?.thumbnail?.url}
                            className="h-12 w-12 rounded-lg object-cover"
                            alt={product.name}
                          />
                          <div className="flex-1 text-sm">
                            <div className="font-semibold">{product.name}</div>
                            <div className="text-xs text-muted-foreground">
                              ৳{price} × {qty}
                            </div>
                          </div>
                          <div className="font-bold">৳{price * qty}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    ← Back
                  </Button>
                  <Button onClick={placeOrder}>Place Order · ৳{total}</Button>
                </div>
              </>
            )}
          </div>

          {/* RIGHT SIDEBAR - Order Summary with Coupon */}
          <aside className="bg-card rounded-2xl border border-border p-6 h-fit shadow-card sticky top-32">
            <h3 className="font-bold text-lg mb-4">Order Summary</h3>

            <div className="space-y-2.5 text-sm mb-3 max-h-60 overflow-y-auto">
              {cart.map(({ product, qty }) => {
                const price = product.discountPrice || product.price;
                return (
                  <div key={product._id} className="flex justify-between gap-2">
                    <span className="text-muted-foreground line-clamp-1">
                      {product.name} × {qty}
                    </span>
                    <span className="font-semibold whitespace-nowrap">
                      ৳{price * qty}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* COUPON SECTION */}
            <div className="mb-4 pt-2">
              <Label>Coupon Code</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter coupon"
                  disabled={discount > 0}
                />
                <Button
                  onClick={applyCoupon}
                  disabled={couponLoading || discount > 0}
                  variant={discount > 0 ? "outline" : "default"}
                >
                  {discount > 0 ? "Applied" : "Apply"}
                </Button>
              </div>
              {discount > 0 && (
                <p className="text-green-600 text-sm mt-2">
                  Discount Applied - ৳{discount}
                </p>
              )}
            </div>

            {/* TOTALS */}
            <div className="border-t border-border pt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold">৳{cartTotal}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-semibold">
                  {ship === 0 ? (
                    <span className="text-secondary">FREE</span>
                  ) : (
                    `৳${ship}`
                  )}
                </span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-৳{discount}</span>
                </div>
              )}

              <div className="flex justify-between items-baseline border-t border-border pt-2 mt-2">
                <span className="font-bold">Total</span>
                <span className="text-2xl font-extrabold text-primary">
                  ৳{total}
                </span>
              </div>
            </div>

            <Link
              to="/cart"
              className="block text-center text-xs text-muted-foreground hover:text-primary mt-4"
            >
              ← Edit Cart
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

// import { useState, useEffect } from "react";
// import { Link, Navigate, useNavigate } from "react-router-dom";

// import { useShop } from "@/context/ShopContext";
// import { useAuth } from "@/context/AuthContext";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";

// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

// import {
//   CheckCircle2,
//   ChevronRight,
//   Truck,
//   CreditCard,
//   ClipboardCheck,
// } from "lucide-react";

// import { useGtmEvents } from "@/hooks/useGtmEvents";
// import { fetchAPI } from "@/lib/fetchAPI";

// const steps = ["Shipping", "Payment", "Review"];

// const Checkout = () => {
//   const { cart, cartTotal, clearCart } = useShop();
//   const { user } = useAuth();
//   const nav = useNavigate();

//   const { trackInitialCheckout, trackPurchase, trackEvent } =
//     useGtmEvents();

//   const [step, setStep] = useState(0);

//   // ================= SHIPPING =================
//   const [shipping, setShipping] = useState({
//     name: user?.name ?? "",
//     phone: user?.phone ?? "",
//     address: user?.address ?? "",
//     city: "Dhaka",
//     note: "",
//   });

//   const [payment, setPayment] = useState("cod");

//   // ================= COUPON STATES =================
//   const [couponCode, setCouponCode] = useState("");
//   const [discount, setDiscount] = useState(0);
//   const [appliedCoupon, setAppliedCoupon] = useState(null);
//   const [couponLoading, setCouponLoading] = useState(false);

//   // ================= SHIPPING CHARGE =================
//   const ship = cartTotal >= 1000 ? 0 : 60;

//   // ================= TOTAL =================
//   const total = cartTotal + ship - discount;

//   // ================= TRACK CHECKOUT =================
//   useEffect(() => {
//     if (cart.length > 0) {
//       trackInitialCheckout({
//         ecommerce: {
//           currency: "BDT",
//           value: cartTotal,
//           items: cart.map(({ product, qty }) => ({
//             item_id: product._id,
//             item_name: product.name,
//             price: product.discountPrice || product.price,
//             quantity: qty,
//           })),
//         },
//       });
//     }
//   }, [cart, cartTotal, trackInitialCheckout]);

//   if (cart.length === 0) return <Navigate to="/cart" replace />;

//   // ================= APPLY COUPON =================
//   const applyCoupon = async () => {
//     try {
//       if (!couponCode) return alert("Enter coupon code");

//       setCouponLoading(true);

//       const res = await fetchAPI("/coupon/apply", {
//         method: "POST",
//         body: JSON.stringify({
//           code: couponCode,
//           cartTotal,
//         }),
//       });
//       console.log(res)

//         setDiscount(res.discount);
//         setAppliedCoupon(res.coupon);

//     } catch (err) {
//       console.error(err);
//       alert("Coupon apply failed");
//     } finally {
//       setCouponLoading(false);
//     }
//   };

//   // ================= PLACE ORDER =================
//   const placeOrder = async () => {
//     try {
//       const orderPayload = {
//         customer: {
//           name: shipping.name,
//           number: shipping.phone,
//           address: shipping.address,
//         },

//         deliveryType: shipping.city
//           ?.toLowerCase()
//           .includes("dhaka")
//           ? 1
//           : 2,

//         deliveryCharge: ship,

//         paymentMethod: payment,
//         paidAmount: 0,

//         subTotal: cartTotal,
//         grandTotal: total,
//         due: total,

//         note: shipping.note || "",

//         couponCode: appliedCoupon || "",

//         status: "pending",

//         items: cart.map((i) => ({
//           product: i.product._id,
//           name: i.product.name,
//           price:
//             i.product.discountPrice || i.product.price,
//           quantity: i.qty,
//           image: {
//             url: i.product?.thumbnail?.url || "",
//           },
//         })),
//       };

//       const result = await fetchAPI("/sales", {
//         method: "POST",
//         body: JSON.stringify(orderPayload),
//       });

//       if (result && (result._id || result.orderId)) {
//         trackPurchase({
//           order_id: result._id || result.orderId,
//           value: total,
//           currency: "BDT",
//           items: cart.map((i) => ({
//             id: i.product._id,
//             name: i.product.name,
//             price:
//               i.product.discountPrice || i.product.price,
//             quantity: i.qty,
//           })),
//         });

//         clearCart();

//         nav(
//           `/order-success?id=${
//             result._id || result.orderId
//           }`
//         );
//       } else {
//         alert("Order failed");
//       }
//     } catch (err) {
//       console.error(err);
//       alert("Something went wrong");
//     }
//   };

//   // ================= UI =================
//   return (
//     <div className="container py-10 max-w-5xl">
//       <h1 className="text-3xl font-extrabold mb-6">
//         Checkout
//       </h1>

//       <div className="grid lg:grid-cols-[1fr_360px] gap-8">
//         {/* LEFT */}
//         <div className="bg-card rounded-2xl border p-6 md:p-8">

//           {/* SHIPPING STEP */}
//           {step === 0 && (
//             <>
//               <h2 className="font-bold mb-4">
//                 Shipping Info
//               </h2>

//               <Input
//                 placeholder="Name"
//                 value={shipping.name}
//                 onChange={(e) =>
//                   setShipping({
//                     ...shipping,
//                     name: e.target.value,
//                   })
//                 }
//               />

//               <Input
//                 className="mt-3"
//                 placeholder="Phone"
//                 value={shipping.phone}
//                 onChange={(e) =>
//                   setShipping({
//                     ...shipping,
//                     phone: e.target.value,
//                   })
//                 }
//               />

//               <Input
//                 className="mt-3"
//                 placeholder="Address"
//                 value={shipping.address}
//                 onChange={(e) =>
//                   setShipping({
//                     ...shipping,
//                     address: e.target.value,
//                   })
//                 }
//               />

//               <Button
//                 className="mt-4"
//                 onClick={() => setStep(1)}
//                 disabled={
//                   !shipping.name ||
//                   !shipping.phone ||
//                   !shipping.address
//                 }
//               >
//                 Next
//               </Button>
//             </>
//           )}

//           {/* PAYMENT STEP */}
//           {step === 1 && (
//             <>
//               <h2 className="font-bold mb-4">
//                 Payment
//               </h2>

//               <RadioGroup
//                 value={payment}
//                 onValueChange={setPayment}
//               >
//                 <label>
//                   <RadioGroupItem value="cod" />
//                   Cash on Delivery
//                 </label>
//               </RadioGroup>

//               <div className="flex gap-3 mt-4">
//                 <Button
//                   variant="outline"
//                   onClick={() => setStep(0)}
//                 >
//                   Back
//                 </Button>

//                 <Button
//                   onClick={() => setStep(2)}
//                 >
//                   Next
//                 </Button>
//               </div>
//             </>
//           )}

//           {/* REVIEW STEP */}
//           {step === 2 && (
//             <>
//               <h2 className="font-bold mb-4">
//                 Review Order
//               </h2>

//               <Button onClick={placeOrder}>
//                 Place Order · ৳{total}
//               </Button>
//             </>
//           )}
//         </div>

//         {/* RIGHT */}
//         <aside className="bg-card border rounded-2xl p-6">

//           {/* COUPON */}
//           <div className="mb-4">
//             <Label>Coupon Code</Label>

//             <div className="flex gap-2 mt-2">
//               <Input
//                 value={couponCode}
//                 onChange={(e) =>
//                   setCouponCode(e.target.value)
//                 }
//                 placeholder="Enter coupon"
//               />

//               <Button
//                 onClick={applyCoupon}
//                 disabled={couponLoading}
//               >
//                 Apply
//               </Button>
//             </div>

//             {discount > 0 && (
//               <p className="text-green-600 text-sm mt-2">
//                 Discount Applied - ৳{discount}
//               </p>
//             )}
//           </div>

//           {/* TOTAL */}
//           <div className="border-t pt-3 text-sm">
//             <div className="flex justify-between">
//               <span>Subtotal</span>
//               <span>৳{cartTotal}</span>
//             </div>

//             <div className="flex justify-between">
//               <span>Shipping</span>
//               <span>৳{ship}</span>
//             </div>

//             {discount > 0 && (
//               <div className="flex justify-between text-green-600">
//                 <span>Discount</span>
//                 <span>-৳{discount}</span>
//               </div>
//             )}

//             <div className="flex justify-between font-bold mt-2">
//               <span>Total</span>
//               <span>৳{total}</span>
//             </div>
//           </div>

//           <Link to="/cart" className="text-xs block mt-3">
//             ← Edit Cart
//           </Link>
//         </aside>
//       </div>
//     </div>
//   );
// };

// export default Checkout;

// import { useState, useEffect } from "react";
// import { Link, Navigate, useNavigate } from "react-router-dom";

// import { useShop } from "@/context/ShopContext";
// import { useAuth } from "@/context/AuthContext";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";

// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

// import {
//   CheckCircle2,
//   ChevronRight,
//   Truck,
//   CreditCard,
//   ClipboardCheck,
// } from "lucide-react";

// import { useGtmEvents } from "@/hooks/useGtmEvents";
// import { fetchAPI } from "@/lib/fetchAPI";

// const steps = ["Shipping", "Payment", "Review"];

// const Checkout = () => {
//   const { cart, cartTotal, clearCart } = useShop();

//   const { user, addOrder } = useAuth();

//   const nav = useNavigate();

//   // ✅ GTM
//   const { trackInitialCheckout, trackPurchase, trackEvent } = useGtmEvents();

//   const [step, setStep] = useState(0);

//   const [shipping, setShipping] = useState({
//     name: user?.name ?? "",
//     phone: user?.phone ?? "",
//     address: user?.address ?? "",
//     city: "Dhaka",
//     note: "",
//   });

//   const [payment, setPayment] = useState("cod");

//   // ✅ Track initial checkout when component mounts or cart changes
//   useEffect(() => {
//     if (cart.length > 0) {
//       trackInitialCheckout({
//         ecommerce: {
//           currency: "BDT",
//           value: cartTotal,
//           items: cart.map(({ product, qty }) => ({
//             item_id: product._id,
//             item_name: product.name,
//             price: product.discountPrice || product.price,
//             quantity: qty,
//           })),
//         },
//       });
//     }
//   }, [cart, cartTotal, trackInitialCheckout]);

//   if (cart.length === 0) return <Navigate to="/cart" replace />;

//   const ship = cartTotal >= 1000 ? 0 : 60;

//   const total = cartTotal + ship;

//   // ✅ PURCHASE
//   const placeOrder = async () => {
//     try {
//       const orderPayload = {
//         customer: {
//           name: shipping.name,
//           number: shipping.phone,
//           address: shipping.address,
//         },

//         deliveryType: shipping.city?.toLowerCase().includes("dhaka") ? 1 : 2,

//         deliveryCharge: ship,

//         paymentMethod: payment,
//         paidAmount: 0,

//         subTotal: cartTotal,
//         grandTotal: total,
//         due: total,

//         note: shipping.note || "",

//         status: "pending",

//         items: cart.map((i) => ({
//           product: i.product._id,
//           name: i.product.name,
//           price: i.product.discountPrice || i.product.price,
//           quantity: i.qty,
//           image: {
//             url: i.product?.thumbnail?.url || "",
//           },
//         })),
//       };

//       const result = await fetchAPI("/sales", {
//         method: "POST",
//         body: JSON.stringify(orderPayload),
//       });

//       // ✅ FIXED: Check if response has orderId or _id (meaning success)
//       if (result && (result.orderId || result._id)) {
//         const order = result;

//         // Track purchase event
//         trackPurchase({
//           order_id: order.orderId || order._id,
//           value: total,
//           currency: "BDT",
//           customer_name: shipping.name,
//           phone_number: shipping.phone,
//           delivery_area: shipping.city,
//           items: cart.map((i) => ({
//             id: i.product._id,
//             name: i.product.name,
//             price: i.product.discountPrice || i.product.price,
//             quantity: i.qty,
//           })),
//         });

//         // Clear cart only after successful order creation
//         clearCart();

//         // Navigate to order success page
//         nav(`/order-success?id=${order._id || order.orderId}`);
//       } else {
//         console.error("Order creation failed:", result);
//       }
//     } catch (error) {
//       console.error("Order failed:", error);
//       alert("An error occurred while placing your order. Please try again.");
//     }
//   };

//   return (
//     <div>
//       <div className="container py-10 max-w-5xl">
//         <h1 className="text-3xl font-extrabold mb-6">Checkout</h1>

//         {/* Stepper */}
//         <div className="flex items-center justify-between mb-8 bg-card rounded-2xl p-5 border border-border">
//           {steps.map((s, i) => (
//             <div key={s} className="flex items-center gap-3 flex-1">
//               <div
//                 className={`h-9 w-9 rounded-full grid place-items-center text-sm font-bold shrink-0 ${
//                   i <= step
//                     ? "bg-primary text-primary-foreground"
//                     : "bg-muted text-muted-foreground"
//                 }`}
//               >
//                 {i < step ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
//               </div>

//               <span
//                 className={`text-sm font-semibold ${
//                   i <= step ? "text-foreground" : "text-muted-foreground"
//                 } hidden sm:inline`}
//               >
//                 {s}
//               </span>

//               {i < steps.length - 1 && (
//                 <ChevronRight className="h-4 w-4 text-muted-foreground mx-2" />
//               )}
//             </div>
//           ))}
//         </div>

//         <div className="grid lg:grid-cols-[1fr_360px] gap-8">
//           {/* LEFT */}
//           <div className="bg-card rounded-2xl border border-border p-6 md:p-8">
//             {/* STEP 1 */}
//             {step === 0 && (
//               <>
//                 <div className="flex items-center gap-2 mb-5">
//                   <Truck className="h-5 w-5 text-primary" />

//                   <h2 className="text-xl font-bold">Shipping Information</h2>
//                 </div>

//                 <div className="grid md:grid-cols-2 gap-4">
//                   <div>
//                     <Label>Full Name *</Label>
//                     <Input
//                       placeholder="Enter your full name"
//                       value={shipping.name}
//                       onChange={(e) =>
//                         setShipping({
//                           ...shipping,
//                           name: e.target.value,
//                         })
//                       }
//                     />
//                   </div>

//                   <div>
//                     <Label>Phone *</Label>
//                     <Input
//                       placeholder="Enter your phone number"
//                       value={shipping.phone}
//                       onChange={(e) =>
//                         setShipping({
//                           ...shipping,
//                           phone: e.target.value,
//                         })
//                       }
//                     />
//                   </div>

//                   <div className="md:col-span-2">
//                     <Label>Address *</Label>
//                     <Input
//                       placeholder="Enter your full address"
//                       value={shipping.address}
//                       onChange={(e) =>
//                         setShipping({
//                           ...shipping,
//                           address: e.target.value,
//                         })
//                       }
//                     />
//                   </div>

//                   <div>
//                     <Label>City *</Label>
//                     <Input
//                       placeholder="Enter your city"
//                       value={shipping.city}
//                       onChange={(e) =>
//                         setShipping({
//                           ...shipping,
//                           city: e.target.value,
//                         })
//                       }
//                     />
//                   </div>

//                   <div>
//                     <Label>Note (Optional)</Label>
//                     <Input
//                       placeholder="Special instructions or notes"
//                       value={shipping.note}
//                       onChange={(e) =>
//                         setShipping({
//                           ...shipping,
//                           note: e.target.value,
//                         })
//                       }
//                     />
//                   </div>
//                 </div>

//                 {/* ✅ SHIPPING EVENT */}
//                 <Button
//                   className="mt-6"
//                   size="lg"
//                   onClick={() => {
//                     trackEvent("add_shipping_info", {
//                       ecommerce: {
//                         currency: "BDT",

//                         value: total,

//                         shipping_tier: "Standard",

//                         items: cart.map(({ product, qty }) => ({
//                           item_id: product._id,

//                           item_name: product.name,

//                           price: product.discountPrice || product.price,

//                           quantity: qty,
//                         })),
//                       },

//                       customer_city: shipping.city,
//                     });

//                     setStep(1);
//                   }}
//                   disabled={
//                     !shipping.name || !shipping.phone || !shipping.address
//                   }
//                 >
//                   Continue to Payment
//                   <ChevronRight className="h-4 w-4 ml-1" />
//                 </Button>
//               </>
//             )}

//             {/* STEP 2 */}
//             {step === 1 && (
//               <>
//                 <div className="flex items-center gap-2 mb-5">
//                   <CreditCard className="h-5 w-5 text-primary" />

//                   <h2 className="text-xl font-bold">Payment Method</h2>
//                 </div>

//                 <RadioGroup
//                   value={payment}
//                   onValueChange={setPayment}
//                   className="space-y-3"
//                 >
//                   {[
//                     {
//                       id: "cod",
//                       label: "Cash on Delivery",
//                       desc: "Pay when you receive",
//                     },

//                     {
//                       id: "bkash",
//                       label: "bKash",
//                       desc: "Send money to 013-2388-1122",
//                     },

//                     {
//                       id: "nagad",
//                       label: "Nagad",
//                       desc: "Send money to 013-2388-1122",
//                     },

//                     {
//                       id: "card",
//                       label: "Card Payment",
//                       desc: "Visa / Mastercard",
//                     },
//                   ].map((p) => (
//                     <label
//                       key={p.id}
//                       className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
//                         payment === p.id
//                           ? "border-primary bg-accent"
//                           : "border-border hover:border-primary/40"
//                       }`}
//                     >
//                       <RadioGroupItem value={p.id} />

//                       <div>
//                         <div className="font-semibold">{p.label}</div>

//                         <div className="text-xs text-muted-foreground">
//                           {p.desc}
//                         </div>
//                       </div>
//                     </label>
//                   ))}
//                 </RadioGroup>

//                 <div className="flex gap-3 mt-6">
//                   <Button variant="outline" onClick={() => setStep(0)}>
//                     ← Back
//                   </Button>

//                   {/* ✅ PAYMENT EVENT */}
//                   <Button
//                     onClick={() => {
//                       trackEvent("add_payment_info", {
//                         ecommerce: {
//                           currency: "BDT",

//                           value: total,

//                           payment_type: payment,

//                           items: cart.map(({ product, qty }) => ({
//                             item_id: product._id,

//                             item_name: product.name,

//                             price: product.discountPrice || product.price,

//                             quantity: qty,
//                           })),
//                         },
//                       });

//                       setStep(2);
//                     }}
//                   >
//                     Review Order
//                     <ChevronRight className="h-4 w-4 ml-1" />
//                   </Button>
//                 </div>
//               </>
//             )}

//             {/* STEP 3 */}
//             {step === 2 && (
//               <>
//                 <div className="flex items-center gap-2 mb-5">
//                   <ClipboardCheck className="h-5 w-5 text-primary" />

//                   <h2 className="text-xl font-bold">Review Your Order</h2>
//                 </div>

//                 <div className="space-y-4 mb-5">
//                   <div className="border border-border rounded-xl divide-y divide-border">
//                     {cart.map(({ product, qty }) => {
//                       const price = product.discountPrice || product.price;

//                       return (
//                         <div
//                           key={product._id}
//                           className="flex items-center gap-3 p-3"
//                         >
//                           <img
//                             src={product?.thumbnail?.url}
//                             className="h-12 w-12 rounded-lg object-cover"
//                             alt={product.name}
//                           />

//                           <div className="flex-1 text-sm">
//                             <div className="font-semibold">{product.name}</div>

//                             <div className="text-xs text-muted-foreground">
//                               ৳{price} × {qty}
//                             </div>
//                           </div>

//                           <div className="font-bold">৳{price * qty}</div>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 </div>

//                 <div className="flex gap-3">
//                   <Button variant="outline" onClick={() => setStep(1)}>
//                     ← Back
//                   </Button>

//                   {/* ✅ PURCHASE */}
//                   <Button onClick={placeOrder}>Place Order · ৳{total}</Button>
//                 </div>
//               </>
//             )}
//           </div>

//           {/* RIGHT */}
//           <aside className="bg-card rounded-2xl border border-border p-6 h-fit shadow-card sticky top-32">
//             <h3 className="font-bold text-lg mb-4">Order Summary</h3>

//             <div className="space-y-2.5 text-sm mb-3 max-h-60 overflow-y-auto">
//               {cart.map(({ product, qty }) => {
//                 const price = product.discountPrice || product.price;

//                 return (
//                   <div key={product._id} className="flex justify-between gap-2">
//                     <span className="text-muted-foreground line-clamp-1">
//                       {product.name} × {qty}
//                     </span>

//                     <span className="font-semibold whitespace-nowrap">
//                       ৳{price * qty}
//                     </span>
//                   </div>
//                 );
//               })}
//             </div>

//             <div className="border-t border-border pt-3 space-y-2 text-sm">
//               <div className="flex justify-between">
//                 <span className="text-muted-foreground">Subtotal</span>

//                 <span className="font-semibold">৳{cartTotal}</span>
//               </div>

//               <div className="flex justify-between">
//                 <span className="text-muted-foreground">Shipping</span>

//                 <span className="font-semibold">
//                   {ship === 0 ? (
//                     <span className="text-secondary">FREE</span>
//                   ) : (
//                     `৳${ship}`
//                   )}
//                 </span>
//               </div>

//               <div className="flex justify-between items-baseline border-t border-border pt-2">
//                 <span className="font-bold">Total</span>

//                 <span className="text-2xl font-extrabold text-primary">
//                   ৳{total}
//                 </span>
//               </div>
//             </div>

//             <Link
//               to="/cart"
//               className="block text-center text-xs text-muted-foreground hover:text-primary mt-4"
//             >
//               ← Edit Cart
//             </Link>
//           </aside>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Checkout;

// import { useState } from "react";
// import { Link, Navigate, useNavigate } from "react-router-dom";

// import { useShop } from "@/context/ShopContext";
// import { useAuth } from "@/context/AuthContext";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";

// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

// import {
//   CheckCircle2,
//   ChevronRight,
//   Truck,
//   CreditCard,
//   ClipboardCheck,
// } from "lucide-react";

// import { useGtmEvents } from "@/hooks/useGtmEvents";
// import { fetchAPI } from "@/lib/fetchAPI";

// const steps = ["Shipping", "Payment", "Review"];

// const Checkout = () => {
//   const { cart, cartTotal, clearCart } = useShop();

//   const { user, addOrder } = useAuth();

//   const nav = useNavigate();

//   // ✅ GTM
//   const { trackInitialCheckout, trackPurchase, trackEvent } = useGtmEvents();

//   const [step, setStep] = useState(0);

//   const [shipping, setShipping] = useState({
//     name: user?.name ?? "",
//     phone: user?.phone ?? "",
//     address: user?.address ?? "",
//     city: "Dhaka",
//     note: "",
//   });

//   const [payment, setPayment] = useState("cod");

//   if (cart.length === 0) return <Navigate to="/cart" replace />;

//   const ship = cartTotal >= 1000 ? 0 : 60;

//   const total = cartTotal + ship;

//   // ✅ PURCHASE
// const placeOrder = async () => {
//   try {
//     const orderPayload = {
//       customer: {
//         name: shipping.name,
//         number: shipping.phone,
//         address: shipping.address,
//       },

//       deliveryType: shipping.city?.toLowerCase().includes("dhaka") ? 1 : 2,

//       deliveryCharge: ship,

//       paymentMethod: payment,
//       paidAmount: 0,

//       subTotal: cartTotal,
//       grandTotal: total,
//       due: total,

//       note: shipping.note || "",

//       status: "pending",

//       items: cart.map((i) => ({
//         product: i.product._id,
//         name: i.product.name,
//         price: i.product.discountPrice || i.product.price,
//         quantity: i.qty,
//         image: {
//           url: i.product?.thumbnail?.url || "",
//         },
//       })),
//     };

//     const result = await fetchAPI("/sales", {
//       method: "POST",
//       body: JSON.stringify(orderPayload),
//     });

//     // ✅ SAFE RESPONSE HANDLING
//     const order = result?.data;

//     if (result?.success && order) {
//       trackPurchase({
//         order_id: order.orderId || order._id,
//         value: total,
//         currency: "BDT",
//         customer_name: shipping.name,
//         phone_number: shipping.phone,
//         delivery_area: shipping.city,
//         items: cart.map((i) => ({
//           id: i.product._id,
//           name: i.product.name,
//           price: i.product.discountPrice || i.product.price,
//           quantity: i.qty,
//         })),
//       });

//       clearCart();

//       nav(`/order-success?id=${order._id}`);
//     }
//   } catch (error) {
//     console.error("Order failed:", error);
//   }
// };

//   // const placeOrder = () => {
//   //   const order = {
//   //     id: `BCH${Date.now().toString().slice(-7)}`,

//   //     date: new Date().toISOString(),

//   //     items: cart.map((i) => ({
//   //       name: i.product.name,
//   //       qty: i.qty,

//   //       price: i.product.discountPrice || i.product.price,

//   //       image: i.product?.thumbnail?.url,

//   //       productId: i.product._id,

//   //       slug: i.product.slug,
//   //     })),

//   //     subtotal: cartTotal,

//   //     shipping: ship,

//   //     total,

//   //     status: "Processing" as const,

//   //     shippingAddress: {
//   //       name: shipping.name,
//   //       phone: shipping.phone,
//   //       address: shipping.address,
//   //       city: shipping.city,
//   //     },

//   //     payment:
//   //       payment === "cod"
//   //         ? "Cash on Delivery"
//   //         : payment === "bkash"
//   //           ? "bKash"
//   //           : payment === "nagad"
//   //             ? "Nagad"
//   //             : "Card",
//   //   };

//   //   // ✅ PURCHASE EVENT
//   //   trackPurchase({
//   //     order_id: order.id,

//   //     value: total,

//   //     currency: "BDT",

//   //     customer_name: shipping.name,

//   //     phone_number: shipping.phone,

//   //     delivery_area: shipping.city,

//   //     items: cart.map((i) => ({
//   //       id: i.product._id,

//   //       name: i.product.name,

//   //       price: i.product.discountPrice || i.product.price,

//   //       quantity: i.qty,
//   //     })),
//   //   });

//   //   if (user) addOrder(order);

//   //   clearCart();

//   //   nav(`/order-success?id=${order.id}`);
//   // };

//   return (
//     <div>
//       <div className="container py-10 max-w-5xl">
//         <h1 className="text-3xl font-extrabold mb-6">Checkout</h1>

//         {/* Stepper */}
//         <div className="flex items-center justify-between mb-8 bg-card rounded-2xl p-5 border border-border">
//           {steps.map((s, i) => (
//             <div key={s} className="flex items-center gap-3 flex-1">
//               <div
//                 className={`h-9 w-9 rounded-full grid place-items-center text-sm font-bold shrink-0 ${
//                   i <= step
//                     ? "bg-primary text-primary-foreground"
//                     : "bg-muted text-muted-foreground"
//                 }`}
//               >
//                 {i < step ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
//               </div>

//               <span
//                 className={`text-sm font-semibold ${
//                   i <= step ? "text-foreground" : "text-muted-foreground"
//                 } hidden sm:inline`}
//               >
//                 {s}
//               </span>

//               {i < steps.length - 1 && (
//                 <ChevronRight className="h-4 w-4 text-muted-foreground mx-2" />
//               )}
//             </div>
//           ))}
//         </div>

//         <div className="grid lg:grid-cols-[1fr_360px] gap-8">
//           {/* LEFT */}
//           <div className="bg-card rounded-2xl border border-border p-6 md:p-8">
//             {/* STEP 1 */}
//             {step === 0 && (
//               <>
//                 <div className="flex items-center gap-2 mb-5">
//                   <Truck className="h-5 w-5 text-primary" />

//                   <h2 className="text-xl font-bold">Shipping Information</h2>
//                 </div>

//                 <div className="grid md:grid-cols-2 gap-4">
//                   <div>
//                     <Label>Full Name *</Label>

//                     <Input
//                       value={shipping.name}
//                       onChange={(e) =>
//                         setShipping({
//                           ...shipping,
//                           name: e.target.value,
//                         })
//                       }
//                     />
//                   </div>

//                   <div>
//                     <Label>Phone *</Label>

//                     <Input
//                       value={shipping.phone}
//                       onChange={(e) =>
//                         setShipping({
//                           ...shipping,
//                           phone: e.target.value,
//                         })
//                       }
//                     />
//                   </div>

//                   <div className="md:col-span-2">
//                     <Label>Address *</Label>

//                     <Input
//                       value={shipping.address}
//                       onChange={(e) =>
//                         setShipping({
//                           ...shipping,
//                           address: e.target.value,
//                         })
//                       }
//                     />
//                   </div>

//                   <div>
//                     <Label>City *</Label>

//                     <Input
//                       value={shipping.city}
//                       onChange={(e) =>
//                         setShipping({
//                           ...shipping,
//                           city: e.target.value,
//                         })
//                       }
//                     />
//                   </div>

//                   <div>
//                     <Label>Note</Label>

//                     <Input
//                       value={shipping.note}
//                       onChange={(e) =>
//                         setShipping({
//                           ...shipping,
//                           note: e.target.value,
//                         })
//                       }
//                     />
//                   </div>
//                 </div>

//                 {/* ✅ SHIPPING EVENT */}
//                 <Button
//                   className="mt-6"
//                   size="lg"
//                   onClick={() => {
//                     trackEvent("add_shipping_info", {
//                       ecommerce: {
//                         currency: "BDT",

//                         value: total,

//                         shipping_tier: "Standard",

//                         items: cart.map(({ product, qty }) => ({
//                           item_id: product._id,

//                           item_name: product.name,

//                           price: product.discountPrice || product.price,

//                           quantity: qty,
//                         })),
//                       },

//                       customer_city: shipping.city,
//                     });

//                     setStep(1);
//                   }}
//                   disabled={
//                     !shipping.name || !shipping.phone || !shipping.address
//                   }
//                 >
//                   Continue to Payment
//                   <ChevronRight className="h-4 w-4 ml-1" />
//                 </Button>
//               </>
//             )}

//             {/* STEP 2 */}
//             {step === 1 && (
//               <>
//                 <div className="flex items-center gap-2 mb-5">
//                   <CreditCard className="h-5 w-5 text-primary" />

//                   <h2 className="text-xl font-bold">Payment Method</h2>
//                 </div>

//                 <RadioGroup
//                   value={payment}
//                   onValueChange={setPayment}
//                   className="space-y-3"
//                 >
//                   {[
//                     {
//                       id: "cod",
//                       label: "Cash on Delivery",
//                       desc: "Pay when you receive",
//                     },

//                     {
//                       id: "bkash",
//                       label: "bKash",
//                       desc: "Send money to 013-2388-1122",
//                     },

//                     {
//                       id: "nagad",
//                       label: "Nagad",
//                       desc: "Send money to 013-2388-1122",
//                     },

//                     {
//                       id: "card",
//                       label: "Card Payment",
//                       desc: "Visa / Mastercard",
//                     },
//                   ].map((p) => (
//                     <label
//                       key={p.id}
//                       className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
//                         payment === p.id
//                           ? "border-primary bg-accent"
//                           : "border-border hover:border-primary/40"
//                       }`}
//                     >
//                       <RadioGroupItem value={p.id} />

//                       <div>
//                         <div className="font-semibold">{p.label}</div>

//                         <div className="text-xs text-muted-foreground">
//                           {p.desc}
//                         </div>
//                       </div>
//                     </label>
//                   ))}
//                 </RadioGroup>

//                 <div className="flex gap-3 mt-6">
//                   <Button variant="outline" onClick={() => setStep(0)}>
//                     ← Back
//                   </Button>

//                   {/* ✅ PAYMENT EVENT */}
//                   <Button
//                     onClick={() => {
//                       trackEvent("add_payment_info", {
//                         ecommerce: {
//                           currency: "BDT",

//                           value: total,

//                           payment_type: payment,

//                           items: cart.map(({ product, qty }) => ({
//                             item_id: product._id,

//                             item_name: product.name,

//                             price: product.discountPrice || product.price,

//                             quantity: qty,
//                           })),
//                         },
//                       });

//                       setStep(2);
//                     }}
//                   >
//                     Review Order
//                     <ChevronRight className="h-4 w-4 ml-1" />
//                   </Button>
//                 </div>
//               </>
//             )}

//             {/* STEP 3 */}
//             {step === 2 && (
//               <>
//                 <div className="flex items-center gap-2 mb-5">
//                   <ClipboardCheck className="h-5 w-5 text-primary" />

//                   <h2 className="text-xl font-bold">Review Your Order</h2>
//                 </div>

//                 <div className="space-y-4 mb-5">
//                   <div className="border border-border rounded-xl divide-y divide-border">
//                     {cart.map(({ product, qty }) => {
//                       const price = product.discountPrice || product.price;

//                       return (
//                         <div
//                           key={product._id}
//                           className="flex items-center gap-3 p-3"
//                         >
//                           <img
//                             src={product?.thumbnail?.url}
//                             className="h-12 w-12 rounded-lg object-cover"
//                           />

//                           <div className="flex-1 text-sm">
//                             <div className="font-semibold">{product.name}</div>

//                             <div className="text-xs text-muted-foreground">
//                               ৳{price} × {qty}
//                             </div>
//                           </div>

//                           <div className="font-bold">৳{price * qty}</div>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 </div>

//                 <div className="flex gap-3">
//                   <Button variant="outline" onClick={() => setStep(1)}>
//                     ← Back
//                   </Button>

//                   {/* ✅ PURCHASE */}
//                   <Button onClick={placeOrder}>Place Order · ৳{total}</Button>
//                 </div>
//               </>
//             )}
//           </div>

//           {/* RIGHT */}
//           <aside className="bg-card rounded-2xl border border-border p-6 h-fit shadow-card sticky top-32">
//             <h3 className="font-bold text-lg mb-4">Order Summary</h3>

//             <div className="space-y-2.5 text-sm mb-3 max-h-60 overflow-y-auto">
//               {cart.map(({ product, qty }) => {
//                 const price = product.discountPrice || product.price;

//                 return (
//                   <div key={product._id} className="flex justify-between gap-2">
//                     <span className="text-muted-foreground line-clamp-1">
//                       {product.name} × {qty}
//                     </span>

//                     <span className="font-semibold whitespace-nowrap">
//                       ৳{price * qty}
//                     </span>
//                   </div>
//                 );
//               })}
//             </div>

//             <div className="border-t border-border pt-3 space-y-2 text-sm">
//               <div className="flex justify-between">
//                 <span className="text-muted-foreground">Subtotal</span>

//                 <span className="font-semibold">৳{cartTotal}</span>
//               </div>

//               <div className="flex justify-between">
//                 <span className="text-muted-foreground">Shipping</span>

//                 <span className="font-semibold">
//                   {ship === 0 ? (
//                     <span className="text-secondary">FREE</span>
//                   ) : (
//                     `৳${ship}`
//                   )}
//                 </span>
//               </div>

//               <div className="flex justify-between items-baseline border-t border-border pt-2">
//                 <span className="font-bold">Total</span>

//                 <span className="text-2xl font-extrabold text-primary">
//                   ৳{total}
//                 </span>
//               </div>
//             </div>

//             <Link
//               to="/cart"
//               className="block text-center text-xs text-muted-foreground hover:text-primary mt-4"
//             >
//               ← Edit Cart
//             </Link>
//           </aside>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Checkout;
