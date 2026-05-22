// ✅ SERVER COMPONENT — no 'use client' needed
// Static content — renders on server, no JS sent to browser for this
"use client";
import Link from "next/link";
import { Facebook, Instagram, Twitter, Youtube, Phone, MapPin } from "lucide-react";

export function TopBar() {
  return (
    <div className="bg-primary text-topbar-foreground text-xs hidden md:block">
      <div className="container flex items-center justify-between h-9">
        <div className="flex items-center gap-5">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" /> Gulshan-1, Dhaka
          </span>
          <a
            href="tel:01337938322"
            className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
          >
            <Phone className="h-3.5 w-3.5" /> 013-2388-1122
          </a>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/privacy" className="hover:opacity-80 transition-opacity">Privacy Policy</Link>
          <Link href="/refund" className="hover:opacity-80 transition-opacity">Refund Policy</Link>
          <Link href="/track" className="hover:opacity-80 transition-opacity">Track Order</Link>
          <span className="h-3 w-px bg-topbar-foreground/30" />
          <div className="flex items-center gap-2.5">
            <a href="#" aria-label="Facebook" className="hover:opacity-80 transition-opacity">
              <Facebook className="h-3.5 w-3.5" />
            </a>
            <a href="#" aria-label="Instagram" className="hover:opacity-80 transition-opacity">
              <Instagram className="h-3.5 w-3.5" />
            </a>
            <a href="#" aria-label="Twitter" className="hover:opacity-80 transition-opacity">
              <Twitter className="h-3.5 w-3.5" />
            </a>
            <a href="#" aria-label="YouTube" className="hover:opacity-80 transition-opacity">
              <Youtube className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
