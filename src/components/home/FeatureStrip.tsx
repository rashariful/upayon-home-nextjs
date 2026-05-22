"use client";

import {
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
} from "lucide-react";

const features = [
  {
    icon: Truck,
    title: "Free Delivery",
    desc: "On orders over ৳1000",
  },
  {
    icon: ShieldCheck,
    title: "100% Fresh",
    desc: "Quality guarantee",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    desc: "7-day return policy",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    desc: "Always here to help",
  },
];

export const FeatureStrip = () => {
  return (
    <section className="container py-10">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-card rounded-2xl p-4 md:p-6 shadow-card border border-border">
        {features.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="flex items-center gap-4 px-2 py-2"
          >
            <div className="h-12 w-12 rounded-xl gradient-warm grid place-items-center shrink-0">
              <Icon className="h-5 w-5 text-primary" />
            </div>

            <div>
              <div className="font-bold text-sm">
                {title}
              </div>
              <div className="text-xs text-muted-foreground">
                {desc}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};