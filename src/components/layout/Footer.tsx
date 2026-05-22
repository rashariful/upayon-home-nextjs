"use client";

import Link from "next/link";
import Image from "next/image";

import {
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  ChevronRight,
  Send,
  BadgeCheck,
} from "lucide-react";

import logo from "@/assets/logo.png";
import sslcommerz from "@/assets/ssl_logo.png";

export const Footer = () => {
  const year = new Date().getFullYear();

  const socialLinks = [
    { Icon: Facebook, label: "Facebook", color: "hover:bg-blue-600" },
    { Icon: Instagram, label: "Instagram", color: "hover:bg-pink-600" },
    { Icon: Twitter, label: "Twitter", color: "hover:bg-sky-600" },
    { Icon: Youtube, label: "Youtube", color: "hover:bg-red-600" },
  ];

  return (
    <footer className="bg-gradient-to-b from-gray-900 to-gray-950 text-white mt-20">
      {/* MAIN FOOTER */}
      <div className="container py-12 grid md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">

        {/* BRAND */}
        <div className="space-y-5">
          <div className="bg-white/5 inline-block rounded-xl p-3 -ml-3 backdrop-blur-sm">
            <Image src={logo} alt="Logo" width={64} height={64} />
          </div>

          <p className="text-sm text-white/70 leading-relaxed">
            Upayon Company – A subsidiary of{" "}
            <a
              href="https://www.orbitexbangladesh.com/"
              target="_blank"
              className="text-primary font-bold hover:underline"
            >
              Orbitex Bangladesh
            </a>
            , your trusted source in Bangladesh for premium garment spare parts and industrial essentials.
          </p>

          <div className="flex gap-2 pt-2">
            <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full">
              <BadgeCheck className="h-4 w-4 text-green-400" />
              <span className="text-xs">100% Authentic Products</span>
            </div>
          </div>

          {/* CONTACT */}
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-orange-400 mt-0.5" />
              <span className="text-white/70">
                Road-13. House-59. Nikunja 2,
                <br />
                Khilkhet, Dhaka 1229
              </span>
            </div>

            <a
              href="tel:01323881122"
              className="flex items-center gap-3 text-white/70 hover:text-orange-400"
            >
              <Phone className="h-4 w-4 text-orange-400" />
              013-2388-1122
            </a>

            <a
              href="mailto:support@upayon.com.bd"
              className="flex items-center gap-3 text-white/70 hover:text-orange-400"
            >
              <Mail className="h-4 w-4 text-orange-400" />
              support@upayon.com.bd
            </a>
          </div>

          {/* SOCIAL */}
          <div className="flex gap-3">
            {socialLinks.map(({ Icon, label, color }, i) => (
              <a
                key={i}
                href="#"
                aria-label={label}
                className={`h-10 w-10 rounded-full bg-white/5 grid place-items-center transition-all hover:scale-110 ${color}`}
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {/* SHOP */}
        <div>
          <h4 className="font-bold text-sm uppercase mb-4 text-orange-400">
            Shop
          </h4>

          <ul className="space-y-2.5 text-sm">
            {[
              { href: "/shop", label: "All Products" },
              { href: "/shop?category=fresh-produce", label: "Fresh Produce" },
              { href: "/shop?category=meat-fish", label: "Meat & Fish" },
              { href: "/shop?category=spices", label: "Spices & Herbs" },
              { href: "/shop?badge=hot", label: "Hot Deals 🔥" },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-white/70 hover:text-orange-400 flex items-center gap-1 group"
                >
                  <ChevronRight className="h-3 w-3 group-hover:translate-x-1" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* COMPANY */}
        <div>
          <h4 className="font-bold text-sm uppercase mb-4 text-orange-400">
            Company
          </h4>

          <ul className="space-y-2.5 text-sm">
            {[
              { href: "/about", label: "About Us" },
              { href: "/contact", label: "Contact" },
              { href: "/privacy", label: "Privacy Policy" },
              { href: "/refund", label: "Refund Policy" },
              { href: "/track", label: "Track Order" },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-white/70 hover:text-orange-400 flex items-center gap-1 group"
                >
                  <ChevronRight className="h-3 w-3 group-hover:translate-x-1" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* NEWSLETTER */}
        <div className="space-y-6">
          <div>
            <h4 className="font-bold text-sm uppercase mb-4 text-orange-400">
              Newsletter
            </h4>

            <div className="relative">
              <input
                type="email"
                placeholder="Your email"
                className="w-full h-11 px-4 pr-12 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/40"
              />

              <button className="absolute right-1 top-1 h-9 w-9 bg-orange-500 rounded-md grid place-items-center">
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* SSL */}
          <div className="bg-green-600/20 border border-green-500/30 rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <ShieldCheck className="h-5 w-5 text-green-400" />
              <span className="text-green-400 font-bold text-sm">
                SSL Secure Payment
              </span>
            </div>

            <div className="bg-white rounded-lg p-3">
              <Image
                src={sslcommerz}
                alt="SSLCommerz"
                width={200}
                height={60}
                className="mx-auto"
              />
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM */}
      <div className="border-t border-white/10 py-6 text-xs text-white/50">
        <div className="container flex flex-col md:flex-row justify-between gap-3">
          <span>© {year} Upayon. All rights reserved.</span>

          <span>
            Made with <span className="text-red-400">♥</span> in Dhaka by{" "}
            <a
              href="https://www.digitalagencypark.com/"
              className="text-orange-400 hover:underline"
            >
              Digital Agency Park
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
};