"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, ChevronDown, ChevronRight } from "lucide-react";
import * as Icons from "lucide-react";
import { useEffect } from "react";

/* =========================================================
   TYPES & HELPERS
========================================================= */
const Icon = ({
  name,
  className,
}: {
  name: string;
  className?: string;
}) => {
  const C = (Icons as any)[name] ?? Icons.Circle;
  return <C className={className} />;
};

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/products?badge=hot", label: "Offers" },
  { to: "/category", label: "Categories" },
  { to: "/products", label: "products" },
  { to: "/hot", label: "Hot Deals" },
  { to: "/new", label: "New Arrivals" },
  { to: "/brand", label: "Brands" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

/* =========================================================
   CATEGORY NAV
========================================================= */
export const CategoryNav = ({
  mobileOpen,
  onClose,
  categories,
}: {
  mobileOpen: boolean;
  onClose: () => void;
  categories: any[];
}) => {
  const pathname = usePathname();

  useEffect(() => {
    const style = document.createElement("style");

    style.textContent = `
      .custom-scrollbar::-webkit-scrollbar {
        width: 4px;
      }

      .custom-scrollbar::-webkit-scrollbar-track {
        background: rgba(0, 0, 0, 0.05);
      }

      .custom-scrollbar::-webkit-scrollbar-thumb {
        background: rgba(0, 0, 0, 0.2);
        border-radius: 10px;
      }
    `;

    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <>
      {/* Desktop Nav */}
      <div className="bg-card border-y border-border hidden lg:block">
        <div className="container flex items-center justify-center h-12 gap-2">
          {navLinks.map((l) => {
            const isActive =
              pathname === l.to ||
              (l.to !== "/" && pathname.startsWith(l.to));

            return (
              <Link
                key={l.to}
                href={l.to}
                className={`px-6 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-primary"
                    : "text-foreground hover:text-primary"
                }`}
              >
                {l.label}
              </Link>
            );
          })}

          <div className="ml-auto flex items-center gap-5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Icons.Truck className="h-4 w-4 text-secondary" />
              Free delivery over ৳1000
            </span>

            <a
              href="tel:01323881122"
              className="flex items-center gap-1.5 font-semibold text-foreground"
            >
              <Icons.Phone className="h-4 w-4 text-primary" />
              013-2388-1122
            </a>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-foreground/40 z-50 lg:hidden"
            onClick={onClose}
          />

          <aside className="fixed top-0 left-0 h-full w-[85%] max-w-sm bg-card z-50 lg:hidden shadow-hover overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-border bg-primary text-primary-foreground sticky top-0 z-10">
              <span className="font-bold">All Categories</span>

              <button onClick={onClose} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="py-2">
              {categories?.map((c) => {
                const children = c.children ?? [];

                return (
                  <details
                    key={c._id}
                    className="group border-b border-border last:border-0"
                  >
                    <summary className="flex items-center justify-between px-4 py-3 cursor-pointer list-none hover:bg-accent">
                      <Link
                        href={`/products?category=${c.slug}`}
                        onClick={onClose}
                        className="flex items-center gap-3 font-medium text-sm flex-1"
                      >
                        {c.thumbnail ? (
                          <img
                            src={c.thumbnail}
                            alt={c.name}
                            className="w-5 h-5 object-contain"
                          />
                        ) : (
                          <Icon
                            name={c.icon || "Grid"}
                            className="h-4 w-4 text-primary"
                          />
                        )}

                        {c.name}
                      </Link>

                      {children.length > 0 && (
                        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                      )}
                    </summary>

                    {children.length > 0 && (
                      <div className="bg-muted/40 pb-2">
                        {children.map((s: any) => (
                          <Link
                            key={s._id}
                            href={`/products?category=${c.slug}&subcategory=${s.slug}`}
                            onClick={onClose}
                            className="flex items-center gap-3 pl-12 pr-4 py-2 text-sm hover:text-primary transition-colors"
                          >
                            {s.thumbnail ? (
                              <img
                                src={s.thumbnail}
                                alt={s.name}
                                className="w-4 h-4 object-contain"
                              />
                            ) : (
                              <Icon
                                name="Circle"
                                className="h-3 w-3 text-muted-foreground"
                              />
                            )}

                            {s.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </details>
                );
              })}
            </div>
          </aside>
        </>
      )}
    </>
  );
};

/* =========================================================
   CATEGORY SIDEBAR
========================================================= */
export const CategorySidebar = ({
  categories,
}: {
  categories: any[];
}) => {
  useEffect(() => {
    const style = document.createElement("style");

    style.textContent = `
      .custom-scrollbar::-webkit-scrollbar {
        width: 4px;
      }

      .custom-scrollbar::-webkit-scrollbar-track {
        background: rgba(0, 0, 0, 0.05);
      }

      .custom-scrollbar::-webkit-scrollbar-thumb {
        background: rgba(0, 0, 0, 0.2);
        border-radius: 10px;
      }
    `;

    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  if (!categories || categories.length === 0) return null;

  return (
    <aside className="hidden lg:flex flex-col w-72 shrink-0 bg-card border border-border rounded-md self-start h-full overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 bg-primary text-primary-foreground rounded-t-md shrink-0">
        <h3 className="font-bold text-sm uppercase tracking-wide">
          All Categories
        </h3>

        <Link
          href="/categories"
          className="text-xs font-semibold hover:underline opacity-90 transition-opacity"
        >
          See All ›
        </Link>
      </div>

      <ul className="py-2 overflow-y-auto overflow-x-hidden flex-1 custom-scrollbar">
        {categories.map((c) => (
          <li key={c._id} className="group/cat relative">
            <Link
              href={`/products?category=${c.slug}`}
              className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm hover:bg-primary/10 hover:text-primary transition-colors whitespace-nowrap group"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                {c.thumbnail ? (
                  <div className="w-6 h-6 rounded-md bg-muted/30 flex items-center justify-center overflow-hidden shrink-0">
                    <img
                      src={c.thumbnail}
                      alt={c.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon
                      name={c.icon || "Grid"}
                      className="h-3.5 w-3.5 text-primary"
                    />
                  </div>
                )}

                <span className="truncate">{c.name}</span>
              </div>

              {c.children?.length > 0 && (
                <ChevronRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 shrink-0 transition-all group-hover:translate-x-0.5" />
              )}
            </Link>

            {c.children?.length > 0 && (
              <div className="invisible opacity-0 group-hover/cat:visible group-hover/cat:opacity-100 transition-all duration-200 absolute left-full top-0 ml-1 w-64 bg-card border border-border rounded-md shadow-xl z-[100] py-2">
                <div className="max-h-96 overflow-y-auto custom-scrollbar">
                  {c.children.map((sub: any) => (
                    <Link
                      key={sub._id}
                      href={`/products?category=${c.slug}&subcategory=${sub.slug}`}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-primary/10 hover:text-primary transition-colors"
                    >
                      {sub.thumbnail ? (
                        <div className="w-5 h-5 rounded bg-muted/30 flex items-center justify-center overflow-hidden shrink-0">
                          <img
                            src={sub.thumbnail}
                            alt={sub.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded bg-primary/10 flex items-center justify-center shrink-0">
                          <Icon
                            name="Circle"
                            className="h-3 w-3 text-primary"
                          />
                        </div>
                      )}

                      <span className="truncate">{sub.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </aside>
  );
};