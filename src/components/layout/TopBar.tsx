import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter, Youtube, Phone, MapPin } from "lucide-react";

export const TopBar = () => (
  <div className="bg-primary text-topbar-foreground text-xs hidden md:block">
    <div className="container flex items-center justify-between h-9">
      <div className="flex items-center gap-5">
        <span className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" /> Gulshan-1, Dhaka
        </span>
        <a href="tel:01337938322" className="flex items-center gap-1.5 hover:text-primary transition-colors">
          <Phone className="h-3.5 w-3.5" /> 013-2388-1122
        </a>
      </div>
      <div className="flex items-center gap-4">
        <Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
        <Link to="/refund" className="hover:text-primary transition-colors">Refund Policy</Link>
        <Link to="/track" className="hover:text-primary transition-colors">Track Order</Link>
        <span className="h-3 w-px bg-topbar-foreground/30" />
        <div className="flex items-center gap-2.5">
          <a href="#" aria-label="Facebook" className="hover:text-primary transition-colors"><Facebook className="h-3.5 w-3.5" /></a>
          <a href="#" aria-label="Instagram" className="hover:text-primary transition-colors"><Instagram className="h-3.5 w-3.5" /></a>
          <a href="#" aria-label="Twitter" className="hover:text-primary transition-colors"><Twitter className="h-3.5 w-3.5" /></a>
          <a href="#" aria-label="YouTube" className="hover:text-primary transition-colors"><Youtube className="h-3.5 w-3.5" /></a>
        </div>
      </div>
    </div>
  </div>
);
