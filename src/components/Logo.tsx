import { Link } from "react-router-dom";
import { Leaf } from "lucide-react";

export const Logo = ({ light = false }: { light?: boolean }) => (
  <Link to="/" className="flex items-center gap-2 group">
    <div className="relative h-10 w-10 rounded-xl gradient-hero grid place-items-center shadow-soft transition-transform group-hover:scale-105">
      <Leaf className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
      <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-secondary ring-2 ring-background grid place-items-center">
        <span className="h-1.5 w-1.5 rounded-full bg-secondary-foreground" />
      </span>
    </div>
    <div className="leading-tight uppercase">
      <div className={`font-extrabold text-base ${light ? "text-primary-foreground" : "text-foreground"}`}>
        Upayon
      </div>
      <div className={`text-[11px] font-semibold uppercase tracking-widest ${light ? "text-primary-foreground/80" : "text-secondary"}`}>
Delivering joy. shapingllives      </div>
    </div>
  </Link>
);
