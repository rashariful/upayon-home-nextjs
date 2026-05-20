import { Link, NavLink } from "react-router-dom";
import { X, ChevronDown, ChevronRight } from "lucide-react";
import * as Icons from "lucide-react";

/* =========================================================
   TYPES & HELPERS
========================================================= */
const Icon = ({ name, className }: { name: string; className?: string }) => {
  const C = (Icons as any)[name] ?? Icons.Circle;
  return <C className={className} />;
};

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/shop?badge=hot", label: "Offers" },
  { to: "/category", label: "Categories" },
  { to: "/shop", label: "Shop" },
  { to: "/hot", label: "Hot Deals" },
  { to: "/new", label: "New Arrivals" },
  { to: "/brand", label: "Brands" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

/* =========================================================
   CATEGORY NAV (MOBILE DRAWER & DESKTOP HORIZONTAL)
========================================================= */
export const CategoryNav = ({
  mobileOpen,
  onClose,
  categories, // 🎯 সরাসরি প্যারেন্ট (Home) থেকে ডাটা আসছে
}: {
  mobileOpen: boolean;
  onClose: () => void;
  categories: any[];
}) => {

  return (
    <>
      {/* Desktop horizontal nav */}
      <div className="bg-card border-y border-border hidden lg:block">
        <div className="container flex items-center justify-center h-12 gap-2">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `px-6 py-2 text-sm font-medium transition-colors ${
                  isActive ? "text-primary" : "text-foreground hover:text-primary"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}

          <div className="ml-auto flex items-center gap-5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Icons.Truck className="h-4 w-4 text-secondary" /> Free delivery over ৳1000
            </span>
            <a href="tel:01337938322" className="flex items-center gap-1.5 font-semibold text-foreground">
              <Icons.Phone className="h-4 w-4 text-primary" /> 013-2388-1122
            </a>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 bg-foreground/40 z-50 lg:hidden" onClick={onClose} />
          <aside className="fixed top-0 left-0 h-full w-[85%] max-w-sm bg-card z-50 lg:hidden shadow-hover overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-border bg-primary text-primary-foreground sticky top-0 z-10">
              <span className="font-bold">All Categories</span>
              <button onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>

            <div className="py-2">
              {categories?.map((c) => {
                const children = c.children ?? [];
                return (
                  <details key={c._id} className="group border-b border-border last:border-0">
                    <summary className="flex items-center justify-between px-4 py-3 cursor-pointer list-none hover:bg-accent">
                      <Link to={`/shop?category=${c.slug}`} onClick={onClose} className="flex items-center gap-3 font-medium text-sm flex-1">
                        {c.thumbnail ? (
                          <img src={c.thumbnail} alt={c.name} className="w-5 h-5 object-contain" />
                        ) : (
                          <Icon name={c.icon || "Grid"} className="h-4 w-4 text-primary" />
                        )}
                        {c.name}
                      </Link>
                      {children.length > 0 && <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />}
                    </summary>

                    {children.length > 0 && (
                      <div className="bg-muted/40 pb-2">
                        {children.map((s) => (
                          <Link key={s._id} to={`/shop?category=${c.slug}&subcategory=${s.slug}`} onClick={onClose} className="flex items-center gap-3 pl-12 pr-4 py-2 text-sm hover:text-primary transition-colors">
                            {s.thumbnail ? (
                              <img src={s.thumbnail} alt={s.name} className="w-4 h-4 object-contain" />
                            ) : (
                              <Icon name="Circle" className="h-3 w-3 text-muted-foreground" />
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
   CATEGORY SIDEBAR (DESKTOP LEFT SIDEBAR)
========================================================= */
export const CategorySidebar = ({ categories }: { categories: any[] }) => {
  // 🎯 কোনো লোডিং স্টেট বা হুক নেই, ডাটা না থাকলে কিছুই দেখাবে না
  
  if (!categories || categories.length === 0) return null;

  return (
    <aside className="hidden lg:flex flex-col w-72 shrink-0 bg-card border border-border rounded-md self-start h-full overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 bg-primary text-primary-foreground rounded-t-md shrink-0">
        <h3 className="font-bold text-sm uppercase tracking-wide">All Categories</h3>
        <Link to="/categories" className="text-xs font-semibold hover:underline opacity-90 transition-opacity">See All ›</Link>
      </div>

      <ul className="py-2 overflow-y-auto overflow-x-hidden flex-1 custom-scrollbar">
        {categories.map((c) => (
          <li key={c._id} className="group/cat relative">
            <Link to={`/shop?category=${c.slug}`} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm hover:bg-primary/10 hover:text-primary transition-colors whitespace-nowrap group">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                {c.thumbnail ? (
                  <div className="w-6 h-6 rounded-md bg-muted/30 flex items-center justify-center overflow-hidden shrink-0">
                    <img src={c.thumbnail} alt={c.name} className="w-full h-full object-contain" />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon name={c.icon || "Grid"} className="h-3.5 w-3.5 text-primary" />
                  </div>
                )}
                <span className="truncate">{c.name}</span>
              </div>
              {c.children?.length > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 shrink-0 transition-all group-hover:translate-x-0.5" />}
            </Link>

            {c.children?.length > 0 && (
              <div className="invisible opacity-0 group-hover/cat:visible group-hover/cat:opacity-100 transition-all duration-200 absolute left-full top-0 ml-1 w-64 bg-card border border-border rounded-md shadow-xl z-[100] py-2">
                <div className="max-h-96 overflow-y-auto custom-scrollbar">
                  {c.children.map((sub) => (
                    <Link key={sub._id} to={`/shop?category=${c.slug}&subcategory=${sub.slug}`} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-primary/10 hover:text-primary transition-colors group/sub">
                      {sub.thumbnail ? (
                        <div className="w-5 h-5 rounded bg-muted/30 flex items-center justify-center overflow-hidden shrink-0">
                          <img src={sub.thumbnail} alt={sub.name} className="w-full h-full object-contain" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded bg-primary/10 flex items-center justify-center shrink-0">
                          <Icon name="Circle" className="h-3 w-3 text-primary" />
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

/* Custom Scrollbar Styles */
const scrollbarStyles = `
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.05); }
.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.2); border-radius: 10px; }
`;
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = scrollbarStyles;
  document.head.appendChild(style);
}

// import { Link, NavLink } from "react-router-dom";
// import { X, ChevronDown, ChevronRight } from "lucide-react";
// import * as Icons from "lucide-react";

// import { fetchAPI } from "@/lib/fetchAPI";
// import { useEffect, useState } from "react";
// import { useCategories } from "@/hooks/useCategories";

// /* =========================================================
//    TYPES
// ========================================================= */

// type RawCategory = {
//   _id: string;
//   name: string;
//   slug: string;
//   thumbnail?: string;
//   icon?: string;
//   isActive?: boolean;
//   parentCategory?: {
//     _id: string;
//     name: string;
//     slug: string;
//     thumbnail?: string;
//     parentCategory?: any;
//   } | null;
//   createdAt?: string;
//   updatedAt?: string;
// };

// type CategoryGroup = {
//   _id: string;
//   name: string;
//   slug: string;
//   thumbnail?: string;
//   icon?: string;
//   children: RawCategory[];
// };

// /* =========================================================
//    COMPONENTS & HOOKS
// ========================================================= */

// const Icon = ({ name, className }: { name: string; className?: string }) => {
//   const C = (Icons as any)[name] ?? Icons.Circle;
//   return <C className={className} />;
// };

// const navLinks = [
//   { to: "/", label: "Home" },
//   { to: "/shop?badge=hot", label: "Offers" },
//   { to: "/category", label: "Categories" },
//   { to: "/shop", label: "Shop" },
//   { to: "/hot", label: "Hot Deals" },
//   { to: "/new", label: "New Arrivals" },
//   { to: "/brand", label: "Brands" },
//   { to: "/about", label: "About" },
//   { to: "/contact", label: "Contact" },
// ];

// export const CategoryNav = ({
//   mobileOpen,
//   onClose,
// }: {
//   mobileOpen: boolean;
//   onClose: () => void;
// }) => {
//   const [categories, setCategories] = useState<CategoryGroup[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const loadCategories = async () => {
//       try {
//         setLoading(true);

//         const data = await fetchAPI<RawCategory[]>("/category?limit=500");

//         const grouped = data.reduce(
//           (acc: Record<string, CategoryGroup>, cat: RawCategory) => {
//             // Check if it's a parent category (no parentCategory OR parentCategory is null)
//             if (!cat.parentCategory || cat.parentCategory === null) {
//               // Initialize parent category
//               if (!acc[cat._id]) {
//                 acc[cat._id] = {
//                   _id: cat._id,
//                   name: cat.name,
//                   slug: cat.slug,
//                   thumbnail: cat.thumbnail,
//                   icon: cat.icon,
//                   children: [],
//                 };
//               } else {
//                 // Update existing parent
//                 acc[cat._id].name = cat.name;
//                 acc[cat._id].slug = cat.slug;
//                 acc[cat._id].thumbnail = cat.thumbnail;
//                 acc[cat._id].icon = cat.icon;
//               }
//             } 
//             // Check if it's a child category (has parentCategory object)
//             else if (cat.parentCategory && cat.parentCategory._id) {
//               const parentId = cat.parentCategory._id;
//               const parentName = cat.parentCategory.name;
//               const parentSlug = cat.parentCategory.slug;
//               const parentThumbnail = cat.parentCategory.thumbnail;

//               // Create parent if it doesn't exist
//               if (!acc[parentId]) {
//                 acc[parentId] = {
//                   _id: parentId,
//                   name: parentName,
//                   slug: parentSlug,
//                   thumbnail: parentThumbnail,
//                   children: [],
//                 };
//               }

//               // Add child to parent's children array if not already added
//               const isAlreadyAdded = acc[parentId].children.some(
//                 (c) => c._id === cat._id,
//               );

//               if (!isAlreadyAdded) {
//                 acc[parentId].children.push({
//                   ...cat,
//                 });
//               }
//             }

//             return acc;
//           },
//           {},
//         );

//         // Sort categories by name
//         const sortedCategories = Object.values(grouped).sort((a, b) => 
//           a.name.localeCompare(b.name)
//         );

//         // Sort children by name
//         sortedCategories.forEach(cat => {
//           cat.children.sort((a, b) => a.name.localeCompare(b.name));
//         });

//         setCategories(sortedCategories);
//       } catch (error) {
//         console.error("Category fetch failed:", error);
//         setCategories([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     loadCategories();
//   }, []);

//   return (
//     <>
//       {/* Desktop horizontal nav */}
//       <div className="bg-card border-y border-border hidden lg:block">
//         <div className="container flex items-center justify-center h-12 gap-2">
//           {navLinks.map((l) => (
//             <NavLink
//               key={l.to}
//               to={l.to}
//               end={l.to === "/"}
//               className={({ isActive }) =>
//                 `px-6 py-2 text-sm font-medium transition-colors ${
//                   isActive
//                     ? "text-primary"
//                     : "text-foreground hover:text-primary"
//                 }`
//               }
//             >
//               {l.label}
//             </NavLink>
//           ))}

//           <div className="ml-auto flex items-center gap-5 text-xs text-muted-foreground">
//             <span className="flex items-center gap-1.5">
//               <Icons.Truck className="h-4 w-4 text-secondary" /> Free delivery
//               over ৳1000
//             </span>
//             <a
//               href="tel:01337938322"
//               className="flex items-center gap-1.5 font-semibold text-foreground"
//             >
//               <Icons.Phone className="h-4 w-4 text-primary" /> 013-2388-1122
//             </a>
//           </div>
//         </div>
//       </div>

//       {/* Mobile drawer */}
//       {mobileOpen && (
//         <>
//           {/* Overlay */}
//           <div
//             className="fixed inset-0 bg-foreground/40 z-50 lg:hidden"
//             onClick={onClose}
//           />

//           {/* Sidebar */}
//           <aside className="fixed top-0 left-0 h-full w-[85%] max-w-sm bg-card z-50 lg:hidden shadow-hover overflow-y-auto">
//             {/* Header */}
//             <div className="flex items-center justify-between p-4 border-b border-border bg-primary text-primary-foreground sticky top-0 z-10">
//               <span className="font-bold">All Categories</span>
//               <button onClick={onClose} aria-label="Close">
//                 <X className="h-5 w-5" />
//               </button>
//             </div>

//             {/* Categories */}
//             <div className="py-2">
//               {loading ? (
//                 <div className="flex justify-center py-8">
//                   <Icons.Loader2 className="h-6 w-6 animate-spin text-primary" />
//                 </div>
//               ) : (
//                 categories?.map((c) => {
//                   const children = c.children ?? [];

//                   return (
//                     <details
//                       key={c._id}
//                       className="group border-b border-border last:border-0"
//                     >
//                       {/* MAIN CATEGORY */}
//                       <summary className="flex items-center justify-between px-4 py-3 cursor-pointer list-none hover:bg-accent">
//                         <Link
//                           to={`/shop?category=${c.slug}`}
//                           onClick={onClose}
//                           className="flex items-center gap-3 font-medium text-sm flex-1"
//                         >
//                           {c.thumbnail ? (
//                             <img
//                               src={c.thumbnail}
//                               alt={c.name}
//                               className="w-5 h-5 object-contain"
//                             />
//                           ) : (
//                             <Icon
//                               name={c.icon || "Grid"}
//                               className="h-4 w-4 text-primary"
//                             />
//                           )}
//                           {c.name}
//                         </Link>

//                         {children.length > 0 && (
//                           <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
//                         )}
//                       </summary>

//                       {/* SUB CATEGORIES */}
//                       {children.length > 0 && (
//                         <div className="bg-muted/40 pb-2">
//                           {children.map((s) => (
//                             <Link
//                               key={s._id}
//                               to={`/shop?category=${c.slug}&subcategory=${s.slug}`}
//                               onClick={onClose}
//                               className="flex items-center gap-3 pl-12 pr-4 py-2 text-sm hover:text-primary transition-colors"
//                             >
//                               {s.thumbnail ? (
//                                 <img
//                                   src={s.thumbnail}
//                                   alt={s.name}
//                                   className="w-4 h-4 object-contain"
//                                 />
//                               ) : (
//                                 <Icon
//                                   name="Circle"
//                                   className="h-3 w-3 text-muted-foreground"
//                                 />
//                               )}
//                               {s.name}
//                             </Link>
//                           ))}
//                         </div>
//                       )}
//                     </details>
//                   );
//                 })
//               )}
//             </div>

//             {/* NAV LINKS */}
//             <div className="px-4 py-4 space-y-2 border-t border-border">
//               {navLinks.map((l) => (
//                 <Link
//                   key={l.to}
//                   to={l.to}
//                   onClick={onClose}
//                   className="block py-2 font-medium hover:text-primary transition-colors"
//                 >
//                   {l.label}
//                 </Link>
//               ))}
//             </div>
//           </aside>
//         </>
//       )}
//     </>
//   );
// };

// export const CategorySidebar = () => {
//   const categories = useCategories();

//   return (
//     <aside className="hidden lg:flex flex-col w-72 shrink-0 bg-card border border-border rounded-md self-start h-full overflow-hidden">
//       {/* Header */}
//       <div className="flex items-center justify-between px-5 py-3 bg-primary text-primary-foreground rounded-t-md shrink-0">
//         <h3 className="font-bold text-sm uppercase tracking-wide">
//           All Categories
//         </h3>

//         <Link
//           to="/categories"
//           className="text-xs font-semibold hover:underline opacity-90 transition-opacity"
//         >
//           See All ›
//         </Link>
//       </div>

//       {/* List with custom scrollbar */}
//       <ul className="py-2 overflow-y-auto overflow-x-hidden flex-1 custom-scrollbar">
//         {categories?.map((c) => (
//           <li key={c._id} className="group/cat relative">
//             {/* MAIN CATEGORY */}
//             <Link
//               to={`/shop?category=${c.slug}`}
//               className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm hover:bg-primary/10 hover:text-primary transition-colors whitespace-nowrap group"
//             >
//               <div className="flex items-center gap-3 flex-1 min-w-0">
//                 {/* Thumbnail on the left */}
//                 {c.thumbnail ? (
//                   <div className="w-6 h-6 rounded-md bg-muted/30 flex items-center justify-center overflow-hidden shrink-0">
//                     <img
//                       src={c.thumbnail}
//                       alt={c.name}
//                       className="w-full h-full object-contain"
//                     />
//                   </div>
//                 ) : (
//                   <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
//                     <Icon
//                       name={c.icon || "Grid"}
//                       className="h-3.5 w-3.5 text-primary"
//                     />
//                   </div>
//                 )}
//                 <span className="truncate">{c.name}</span>
//               </div>

//               {c.children?.length > 0 && (
//                 <ChevronRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 shrink-0 transition-all group-hover:translate-x-0.5" />
//               )}
//             </Link>

//             {/* SUB MENU */}
//             {c.children?.length > 0 && (
//               <div className="invisible opacity-0 group-hover/cat:visible group-hover/cat:opacity-100 transition-all duration-200 absolute left-full top-0 ml-1 w-64 bg-card border border-border rounded-md shadow-xl z-[100] py-2">
//                 <div className="max-h-96 overflow-y-auto custom-scrollbar">
//                   {c.children.map((sub) => (
//                     <Link
//                       key={sub._id}
//                       to={`/shop?category=${c.slug}&subcategory=${sub.slug}`}
//                       className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-primary/10 hover:text-primary transition-colors group/sub"
//                     >
//                       {sub.thumbnail ? (
//                         <div className="w-5 h-5 rounded bg-muted/30 flex items-center justify-center overflow-hidden shrink-0">
//                           <img
//                             src={sub.thumbnail}
//                             alt={sub.name}
//                             className="w-full h-full object-contain"
//                           />
//                         </div>
//                       ) : (
//                         <div className="w-5 h-5 rounded bg-primary/10 flex items-center justify-center shrink-0">
//                           <Icon
//                             name="Circle"
//                             className="h-3 w-3 text-primary"
//                           />
//                         </div>
//                       )}
//                       <span className="truncate">{sub.name}</span>
//                     </Link>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </li>
//         ))}
//       </ul>
//     </aside>
//   );
// };

// // Add this CSS to your global styles or tailwind config
// const scrollbarStyles = `
// .custom-scrollbar::-webkit-scrollbar {
//   width: 4px;
//   height: 4px;
// }

// .custom-scrollbar::-webkit-scrollbar-track {
//   background: rgba(0, 0, 0, 0.05);
//   border-radius: 10px;
// }

// .custom-scrollbar::-webkit-scrollbar-thumb {
//   background: rgba(0, 0, 0, 0.2);
//   border-radius: 10px;
// }

// .custom-scrollbar::-webkit-scrollbar-thumb:hover {
//   background: rgba(0, 0, 0, 0.3);
// }

// .custom-scrollbar {
//   scrollbar-width: thin;
//   scrollbar-color: rgba(0, 0, 0, 0.2) rgba(0, 0, 0, 0.05);
// }
// `;

// // Add styles to document if needed
// if (typeof document !== 'undefined') {
//   const style = document.createElement('style');
//   style.textContent = scrollbarStyles;
//   document.head.appendChild(style);
// }