import { Link } from "react-router-dom";

import {
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  ShieldCheck,
  ChevronRight,
  Send,
  BadgeCheck,
  Truck,
  RefreshCw,
  Headphones,
} from "lucide-react";
import logo from "@/assets/logo.png";

import sslcommerz from "@/assets/ssl_logo.png";

export const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-b from-gray-900 to-gray-950 text-white mt-20">
      {/* MAIN FOOTER */}
      <div className="container py-12 grid md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
        {/* BRAND SECTION */}
        <div className="space-y-5">
          <div className="bg-white/5 inline-block rounded-xl p-3 -ml-3 backdrop-blur-sm">
            <img src={logo} alt="" className="rounded w-h-16 h- h-16" />
          </div>

          <p className="text-sm text-white/70 max-w-sm leading-relaxed">
            <div className="max-w-3xl mx-auto">
              <p className="text-gray-400  leading-7">
                Upayon Company – A subsidiary of{" "}
                <a
                  href="https://www.orbitexbangladesh.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary font-bold hover:underline"
                >
                  Orbitex Bangladesh
                </a>
                , your trusted source in Bangladesh for premium garment spare
                parts and industrial essentials, delivered fast with guaranteed
                quality and reliability.
              </p>
            </div>
          </p>

          <div className="flex gap-2 pt-2">
            <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full">
              <BadgeCheck className="h-4 w-4 text-green-400" />
              <span className="text-xs">100% Authentic Products</span>
            </div>
          </div>

          {/* CONTACT INFO */}
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-orange-400 mt-0.5 shrink-0" />
              <span className="text-white/70 text-sm">
                Road-13. House-59. Nikunja 2,
                <br />
                Khilkhet, Dhaka Bangladesh, 1229.
              </span>
            </div>

            <a
              href="tel:01323881122"
              className="flex items-center gap-3 text-white/70 hover:text-orange-400 transition-colors group"
            >
              <Phone className="h-4 w-4 text-orange-400 group-hover:scale-110 transition-transform" />
              <span>013-2388-1122</span>
            </a>

            <a
              href="mailto:support@upayon.com.bd"
              className="flex items-center gap-3 text-white/70 hover:text-orange-400 transition-colors group"
            >
              <Mail className="h-4 w-4 text-orange-400 group-hover:scale-110 transition-transform" />
              <span>support@upayon.com.bd</span>
            </a>
          </div>

          {/* SOCIAL LINKS */}
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-wider text-white/50 font-semibold">
              Follow Us
            </p>
            <div className="flex gap-3">
              {[
                {
                  Icon: Facebook,
                  color: "hover:bg-blue-600",
                  label: "Facebook",
                },
                {
                  Icon: Instagram,
                  color: "hover:bg-pink-600",
                  label: "Instagram",
                },
                { Icon: Twitter, color: "hover:bg-sky-600", label: "Twitter" },
                { Icon: Youtube, color: "hover:bg-red-600", label: "Youtube" },
              ].map(({ Icon, color, label }, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label={label}
                  className={`h-10 w-10 rounded-full bg-white/5 hover:text-white grid place-items-center transition-all duration-300 ${color} hover:scale-110`}
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* QUICK LINKS - SHOP */}
        <div>
          <h4 className="font-bold text-sm uppercase tracking-wider mb-4 text-orange-400">
            Shop
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link
                to="/shop"
                className="text-white/70 hover:text-orange-400 transition-colors flex items-center gap-1 group"
              >
                <ChevronRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                All Products
              </Link>
            </li>
            <li>
              <Link
                to="/shop?category=fresh-produce"
                className="text-white/70 hover:text-orange-400 transition-colors flex items-center gap-1 group"
              >
                <ChevronRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                Fresh Produce
              </Link>
            </li>
            <li>
              <Link
                to="/shop?category=meat-fish"
                className="text-white/70 hover:text-orange-400 transition-colors flex items-center gap-1 group"
              >
                <ChevronRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                Meat & Fish
              </Link>
            </li>
            <li>
              <Link
                to="/shop?category=spices"
                className="text-white/70 hover:text-orange-400 transition-colors flex items-center gap-1 group"
              >
                <ChevronRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                Spices & Herbs
              </Link>
            </li>
            <li>
              <Link
                to="/shop?badge=hot"
                className="text-white/70 hover:text-orange-400 transition-colors flex items-center gap-1 group"
              >
                <ChevronRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                Hot Deals 🔥
              </Link>
            </li>
          </ul>
        </div>

        {/* COMPANY */}
        <div>
          <h4 className="font-bold text-sm uppercase tracking-wider mb-4 text-orange-400">
            Company
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link
                to="/about"
                className="text-white/70 hover:text-orange-400 transition-colors flex items-center gap-1 group"
              >
                <ChevronRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                About Us
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                className="text-white/70 hover:text-orange-400 transition-colors flex items-center gap-1 group"
              >
                <ChevronRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                Contact
              </Link>
            </li>
            <li>
              <Link
                to="/privacy"
                className="text-white/70 hover:text-orange-400 transition-colors flex items-center gap-1 group"
              >
                <ChevronRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                to="/refund"
                className="text-white/70 hover:text-orange-400 transition-colors flex items-center gap-1 group"
              >
                <ChevronRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                Refund Policy
              </Link>
            </li>
            <li>
              <Link
                to="/track"
                className="text-white/70 hover:text-orange-400 transition-colors flex items-center gap-1 group"
              >
                <ChevronRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                Track Order
              </Link>
            </li>
          </ul>
        </div>

        {/* NEWSLETTER & SSL BANNER */}
        <div className="space-y-6">
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider mb-4 text-orange-400">
              Newsletter
            </h4>

            <p className="text-sm text-white/70 mb-3">
              Get exclusive deals & weekly offers
            </p>

            <form className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  placeholder="Your email address"
                  className="w-full h-11 px-4 pr-12 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-1 top-1 h-9 w-9 rounded-md bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center transition-colors"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>

          {/* SSL COMMERZ BANNER - EXTRA LARGE HORIZONTAL */}
          <div className="pt-4">
            <div className="bg-gradient-to-r from-green-600/30 to-green-500/20 rounded-xl p-5 border-2 border-green-500/40">
              <div className="flex flex-col items-center text-center">
                <div className="flex items-center gap-2 mb-3">
                  <ShieldCheck className="h-6 w-6 text-green-400" />
                  <span className="text-base font-bold text-green-400">
                    SSL Secure Payment Gateway
                  </span>
                </div>

                {/* EXTRA LARGE SSL BANNER - Full Width */}
                <div className="w-full bg-white rounded-xl p-4 my-2 shadow-xl">
                  <img
                    src={sslcommerz}
                    alt="SSLCommerz - Bangladesh's Leading Payment Gateway"
                    className="w-full h-auto object-contain"
                    style={{ maxHeight: "80px" }}
                  />
                </div>

                <div className="flex gap-4 mt-3 text-xs">
                  <span className="text-green-400">
                    ✓ 256-bit SSL Encryption
                  </span>
                  <span className="text-green-400">✓ PCI Certified</span>
                  <span className="text-green-400">✓ Secure Checkout</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="border-t border-white/10 bg-black/20">
        <div className="container py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <span>© {year} Upayon. All rights reserved.</span>

          <div className="flex gap-4">
            <Link
              to="/terms"
              className="hover:text-orange-400 transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              to="/privacy"
              className="hover:text-orange-400 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              to="/sitemap"
              className="hover:text-orange-400 transition-colors"
            >
              Sitemap
            </Link>
          </div>

          <span>
            Made with <span className="text-red-400">♥</span> in Dhaka,
            Bangladesh by{" "}
            <a
              href="https://www.digitalagencypark.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-400 hover:text-orange-300 hover:underline font-medium transition-colors"
            >
              Digital Agency Park
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
};
