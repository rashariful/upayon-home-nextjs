import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { PackageSearch, CheckCircle2, Truck, PackageCheck, Clock } from "lucide-react";

const steps = [
  { key: "Processing", icon: Clock, label: "Order Placed" },
  { key: "Shipped", icon: Truck, label: "Out for Delivery" },
  { key: "Delivered", icon: PackageCheck, label: "Delivered" },
];

const TrackOrder = () => {
  const { orders } = useAuth();
  const [id, setId] = useState("");
  const [found, setFound] = useState<typeof orders[number] | null | undefined>(undefined);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const o = orders.find((x) => x.id.toLowerCase() === id.trim().toLowerCase());
    setFound(o ?? null);
  };

  const currentIdx = found ? steps.findIndex((s) => s.key === found.status) : -1;

  return (
    <div>
      <div className="container py-12 max-w-2xl">
        <div className="text-center mb-8">
          <div className="h-14 w-14 rounded-2xl gradient-hero grid place-items-center mx-auto mb-3">
            <PackageSearch className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-2">Track Your Order</h1>
          <p className="text-muted-foreground">Enter your order ID to see live status</p>
        </div>

        <form onSubmit={search} className="bg-card border border-border rounded-2xl p-6 mb-6">
          <Label>Order ID</Label>
          <div className="flex gap-2 mt-2">
            <Input value={id} onChange={(e) => setId(e.target.value)} placeholder="e.g. BCH1234567" required />
            <Button type="submit">Track</Button>
          </div>
        </form>

        {found === null && (
          <div className="bg-destructive/10 border border-destructive/30 text-destructive rounded-2xl p-5 text-center font-semibold">
            No order found with that ID. Please check and try again.
          </div>
        )}

        {found && (
          <div className="bg-card border border-border rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
              <div>
                <div className="text-xs text-muted-foreground">Order ID</div>
                <div className="font-bold text-lg">#{found.id}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-muted-foreground">Total</div>
                <div className="font-extrabold text-xl text-primary">৳{found.total}</div>
              </div>
            </div>

            <div className="relative flex justify-between mb-6 px-2">
              <div className="absolute top-5 left-8 right-8 h-1 bg-muted rounded-full" />
              <div className="absolute top-5 left-8 h-1 bg-secondary rounded-full transition-all" style={{ width: `calc((100% - 4rem) * ${currentIdx / (steps.length - 1)})` }} />
              {steps.map((s, i) => {
                const Icon = i <= currentIdx ? CheckCircle2 : s.icon;
                return (
                  <div key={s.key} className="relative z-10 flex flex-col items-center gap-2">
                    <div className={`h-11 w-11 rounded-full grid place-items-center ${i <= currentIdx ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className={`text-xs font-semibold ${i <= currentIdx ? "text-foreground" : "text-muted-foreground"}`}>{s.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="text-sm bg-muted/40 rounded-xl p-4">
              <div className="font-semibold mb-1">Shipping to</div>
              <div className="text-muted-foreground">{found.shippingAddress.name} · {found.shippingAddress.phone}</div>
              <div className="text-muted-foreground">{found.shippingAddress.address}, {found.shippingAddress.city}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default TrackOrder;
