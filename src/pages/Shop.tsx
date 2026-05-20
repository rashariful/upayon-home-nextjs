import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import { ProductCard } from "@/components/shop/ProductCard";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  ChevronRight,
  SlidersHorizontal,
  X,
  FilterX,
  TrendingUp,
  Clock,
  Star,
  DollarSign,
  ArrowUpDown,
} from "lucide-react";

import { fetchAPI } from "@/lib/fetchAPI";
import { resolvePrice } from "@/context/ShopContext";
import { getDiscountedPrice, getDiscountLabel, type Campaign, type CampaignProduct } from "@/lib/campaign";
import { ShopSkeleton } from "./ShopSkeleton";
import { ProductCardCampaign } from "@/components/shop/ProductCardCampaign";

// ─── Types ────────────────────────────────────────────────────────────────────

type Sort = "newest" | "price-asc" | "price-desc" | "rating";

interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface Brand {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  thumbnail?: { url: string; public_id?: string };
  price: number;
  discountPrice?: number;
  campaignPrice?: number;
  originalPrice?: number;
  stockStatus?: string;
  rating?: number;
  reviewCount?: number;
  marketingTags?: string[];
  createdAt: string;
  category: Category;
  brand: Brand;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SORT_OPTIONS = [
  { value: "newest",     label: "Newest First",        icon: Clock       },
  { value: "price-asc",  label: "Price: Low to High",  icon: DollarSign  },
  { value: "price-desc", label: "Price: High to Low",  icon: DollarSign  },
  { value: "rating",     label: "Top Rated",            icon: Star        },
] as const;

const DEBOUNCE_MS = 400;
const PAGE_SIZE   = 20;

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface FilterSectionProps {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const FilterSection = ({ title, icon, children }: FilterSectionProps) => (
  <div className="space-y-4">
    <div className="flex items-center gap-2">
      {icon}
      <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
    </div>
    {children}
    <Separator className="mt-4" />
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────

interface ActiveFiltersProps {
  search: string;
  selectedCatSlugs: string[];
  selectedBrandSlugs: string[];
  price: [number, number];
  maxPriceLimit: number;
  categories: Category[];
  brands: Brand[];
  onClearSearch: () => void;
  onRemoveCategory: (slug: string) => void;
  onRemoveBrand: (slug: string) => void;
  onClearPrice: () => void;
  onClearAll: () => void;
}

const ActiveFilters = ({
  search,
  selectedCatSlugs,
  selectedBrandSlugs,
  price,
  maxPriceLimit,
  categories,
  brands,
  onClearSearch,
  onRemoveCategory,
  onRemoveBrand,
  onClearPrice,
  onClearAll,
}: ActiveFiltersProps) => {
  const hasActive =
    search ||
    selectedCatSlugs.length > 0 ||
    selectedBrandSlugs.length > 0 ||
    price[0] > 0 ||
    price[1] < maxPriceLimit;

  if (!hasActive) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-muted-foreground">
          Active Filters
        </span>
        <Button variant="ghost" size="sm" onClick={onClearAll} className="h-8 px-2 text-xs">
          <FilterX className="h-3 w-3 mr-1" />
          Clear All
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {search && (
          <Badge variant="secondary" className="gap-1">
            Search: {search}
            <X className="h-3 w-3 cursor-pointer hover:text-destructive" onClick={onClearSearch} />
          </Badge>
        )}

        {selectedCatSlugs.map((slug) => {
          const cat = categories.find((c) => c.slug === slug);
          return cat ? (
            <Badge key={slug} variant="secondary" className="gap-1">
              {cat.name}
              <X className="h-3 w-3 cursor-pointer hover:text-destructive" onClick={() => onRemoveCategory(slug)} />
            </Badge>
          ) : null;
        })}

        {selectedBrandSlugs.map((slug) => {
          const brand = brands.find((b) => b.slug === slug);
          return brand ? (
            <Badge key={slug} variant="secondary" className="gap-1">
              {brand.name}
              <X className="h-3 w-3 cursor-pointer hover:text-destructive" onClick={() => onRemoveBrand(slug)} />
            </Badge>
          ) : null;
        })}

        {(price[0] > 0 || price[1] < maxPriceLimit) && (
          <Badge variant="secondary" className="gap-1">
            ৳{price[0].toLocaleString()} – ৳{price[1].toLocaleString()}
            <X className="h-3 w-3 cursor-pointer hover:text-destructive" onClick={onClearPrice} />
          </Badge>
        )}
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const Shop = () => {
  const [params, setParams] = useSearchParams();
  const { slug } = useParams();

  // URL params (read once on mount)
  const initialSearch       = params.get("q")        ?? "";
  const initialCategorySlug = params.get("category") ?? "";
  const initialBrandSlug    = params.get("brand")    ?? "";
  const initialBadge        = params.get("badge")    ?? "";

  // ── Data ──
  const [products, setProducts] = useState<Product[]>([]);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);
  const [page,     setPage]     = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  // ── UI ──
  const [filtersOpen, setFiltersOpen] = useState(false);

  // ── Filters ──
  const [searchInput,         setSearchInput]         = useState(initialSearch);
  const [selectedCatSlugs,    setSelectedCatSlugs]    = useState<string[]>(
    initialCategorySlug ? [initialCategorySlug] : []
  );
  const [selectedBrandSlugs,  setSelectedBrandSlugs]  = useState<string[]>(
    initialBrandSlug ? [initialBrandSlug] : []
  );
  const [sort,          setSort]          = useState<Sort>("newest");
  const [maxPriceLimit, setMaxPriceLimit] = useState(10000);
  const [price,         setPrice]         = useState<[number, number]>([0, 10000]);

  const search = useDebounce(searchInput, DEBOUNCE_MS);

  // ── Fetch ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        let list: Product[] = [];

        if (slug) {
          // Campaign shop page
          const campaignData = await fetchAPI(`/campaign/slug/${slug}`);
          if (!mounted) return;

          setCampaign(campaignData);
          list = (campaignData?.products ?? []) as Product[];
        } else {
          // Normal shop
          const data = await fetchAPI<Product[]>("/product");
          if (!mounted) return;

          list = Array.isArray(data) ? data : (data as any)?.data ?? [];
        }

        setProducts(list);

        if (list.length > 0) {
          // ✅ resolvePrice: campaign > discount > original for price range
          const highest = Math.max(...list.map((p) => resolvePrice(p as any)));
          const rounded = Math.ceil(highest / 100) * 100;
          setMaxPriceLimit(rounded);
          setPrice([0, rounded]);
        }
      } catch (err) {
        if (mounted) setError("Failed to load products. Please try again.");
        console.error(err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, [slug]);

  // ── Sync URL ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const next = new URLSearchParams();
    if (search)                       next.set("q",        search);
    if (selectedCatSlugs.length === 1) next.set("category", selectedCatSlugs[0]);
    if (selectedBrandSlugs.length === 1) next.set("brand",  selectedBrandSlugs[0]);
    if (initialBadge)                 next.set("badge",    initialBadge);
    setParams(next, { replace: true });
  }, [search, selectedCatSlugs, selectedBrandSlugs, initialBadge, setParams]);

  // ── Derived: unique categories & brands ───────────────────────────────────
  const categories = useMemo<Category[]>(() => {
    const map = new Map<string, Category>();
    products.forEach((p) => { if (p.category?.slug) map.set(p.category.slug, p.category); });
    return Array.from(map.values());
  }, [products]);

  const brands = useMemo<Brand[]>(() => {
    const map = new Map<string, Brand>();
    products.forEach((p) => { if (p.brand?.slug) map.set(p.brand.slug, p.brand); });
    return Array.from(map.values());
  }, [products]);

  const getCategoryCount = useCallback(
    (slug: string) => products.filter((p) => p.category?.slug === slug).length,
    [products]
  );
  const getBrandCount = useCallback(
    (slug: string) => products.filter((p) => p.brand?.slug === slug).length,
    [products]
  );

  // ── Filter + Sort ─────────────────────────────────────────────────────────
  const filteredProducts = useMemo(() => {
    let list = [...products];

    // Search
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q));
    }

    // Category
    if (selectedCatSlugs.length) {
      list = list.filter((p) => selectedCatSlugs.includes(p.category?.slug ?? ""));
    }

    // Brand
    if (selectedBrandSlugs.length) {
      list = list.filter((p) => selectedBrandSlugs.includes(p.brand?.slug ?? ""));
    }

    // Badge
    if (initialBadge) {
      list = list.filter((p) => p.marketingTags?.includes(initialBadge));
    }

    // ✅ Price filter using resolvePrice
    list = list.filter((p) => {
      const effectivePrice = resolvePrice(p as any);
      return effectivePrice >= price[0] && effectivePrice <= price[1];
    });

    // ✅ Sort using resolvePrice
    switch (sort) {
      case "price-asc":
        list.sort((a, b) => resolvePrice(a as any) - resolvePrice(b as any));
        break;
      case "price-desc":
        list.sort((a, b) => resolvePrice(b as any) - resolvePrice(a as any));
        break;
      case "rating":
        list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        break;
      default: // newest
        list.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }

    return list;
  }, [products, search, selectedCatSlugs, selectedBrandSlugs, price, sort, initialBadge]);

  // Pagination
  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, page * PAGE_SIZE),
    [filteredProducts, page]
  );
  const canLoadMore = visibleProducts.length < filteredProducts.length;

  // ── Handlers ──────────────────────────────────────────────────────────────
  const toggleCategory = useCallback((slug: string) => {
    setSelectedCatSlugs((prev) =>
      prev.includes(slug) ? prev.filter((x) => x !== slug) : [...prev, slug]
    );
    setPage(1);
  }, []);

  const toggleBrand = useCallback((slug: string) => {
    setSelectedBrandSlugs((prev) =>
      prev.includes(slug) ? prev.filter((x) => x !== slug) : [...prev, slug]
    );
    setPage(1);
  }, []);

  const clearFilters = useCallback(() => {
    setSearchInput("");
    setSelectedCatSlugs([]);
    setSelectedBrandSlugs([]);
    setPrice([0, maxPriceLimit]);
    setPage(1);
    setParams({}, { replace: true });
  }, [maxPriceLimit, setParams]);

  const loadMore = useCallback(() => {
    setLoadingMore(true);
    setTimeout(() => {
      setPage((p) => p + 1);
      setLoadingMore(false);
    }, 300);
  }, []);

  const CurrentSortIcon = SORT_OPTIONS.find((o) => o.value === sort)?.icon ?? ArrowUpDown;

  // ── Sidebar ───────────────────────────────────────────────────────────────
  const SidebarContent = (
    <div className="space-y-6">
      {/* Search */}
      <FilterSection title="Search" icon={<Search className="h-4 w-4" />}>
        <div className="relative">
          <Input
            value={searchInput}
            onChange={(e) => { setSearchInput(e.target.value); setPage(1); }}
            placeholder="Search products..."
            className="pl-10 h-11 bg-muted/50 border-muted-foreground/20 focus:bg-background transition-colors"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          {searchInput && (
            <button
              onClick={() => setSearchInput("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </FilterSection>

      {/* Categories */}
      {categories.length > 0 && (
        <FilterSection title="Categories" icon={<TrendingUp className="h-4 w-4" />}>
          <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
            {categories.map((cat) => (
              <label
                key={cat._id}
                className="flex items-center gap-3 cursor-pointer group p-2 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <Checkbox
                  checked={selectedCatSlugs.includes(cat.slug)}
                  onCheckedChange={() => toggleCategory(cat.slug)}
                  className="border-muted-foreground/30"
                />
                <span className="text-sm flex-1 group-hover:text-primary transition-colors">
                  {cat.name}
                </span>
                <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md">
                  {getCategoryCount(cat.slug)}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Brands */}
      {brands.length > 0 && (
        <FilterSection title="Brands" icon={<Star className="h-4 w-4" />}>
          <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
            {brands.map((brand) => (
              <label
                key={brand._id}
                className="flex items-center gap-3 cursor-pointer group p-2 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <Checkbox
                  checked={selectedBrandSlugs.includes(brand.slug)}
                  onCheckedChange={() => toggleBrand(brand.slug)}
                  className="border-muted-foreground/30"
                />
                <span className="text-sm flex-1 group-hover:text-primary transition-colors">
                  {brand.name}
                </span>
                <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md">
                  {getBrandCount(brand.slug)}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Price Range */}
      <FilterSection title="Price Range" icon={<DollarSign className="h-4 w-4" />}>
        <div className="pt-2">
          <Slider
            value={price}
            onValueChange={(v) => { setPrice(v as [number, number]); setPage(1); }}
            min={0}
            max={maxPriceLimit}
            step={50}
            className="py-4"
          />
          <div className="flex items-center justify-between mt-2 gap-2">
            <div className="bg-muted/50 px-3 py-1.5 rounded-lg text-sm font-medium flex-1 text-center">
              ৳{price[0].toLocaleString()}
            </div>
            <span className="text-muted-foreground text-xs">to</span>
            <div className="bg-muted/50 px-3 py-1.5 rounded-lg text-sm font-medium flex-1 text-center">
              ৳{price[1].toLocaleString()}
            </div>
          </div>
        </div>
      </FilterSection>
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────────
  if (loading) return <section className="container mx-auto"><ShopSkeleton /></section>;

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-destructive font-medium">{error}</p>
          <Button onClick={() => window.location.reload()} variant="outline">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Breadcrumb */}
      <div className="bg-gradient-to-r from-primary/5 via-primary/0 to-primary/5 border-b border-primary/10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            {/* ✅ campaign.name (not .title) */}
            <span className="font-semibold text-foreground">
              {campaign?.name ?? "Shop"}
            </span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 lg:py-12">
        <div className="grid lg:grid-cols-[300px_1fr] gap-8 lg:gap-12">

          {/* Desktop Sidebar */}
          <aside className="hidden lg:block sticky top-24 h-fit">
            <div className="bg-card rounded-2xl border p-6 shadow-sm">
              {SidebarContent}
            </div>
          </aside>

          {/* Main */}
          <main>
            {/* Header */}
            <div className="mb-8">
              {/* ✅ campaign.name (not .title) */}
              <h1 className="text-4xl lg:text-5xl font-extrabold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                {campaign?.name ?? "All Products"}
              </h1>
              {campaign?.subTitle && (
                <p className="text-muted-foreground mt-2">{campaign.subTitle}</p>
              )}
              <p className="text-muted-foreground mt-2">
                Showing{" "}
                <span className="font-semibold text-foreground">{visibleProducts.length}</span>
                {" "}of{" "}
                <span className="font-semibold text-foreground">{filteredProducts.length}</span>
                {" "}products
              </p>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
              <div className="flex items-center gap-3 flex-wrap">
                {/* Mobile filter sheet */}
                <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="default" className="lg:hidden gap-2">
                      <SlidersHorizontal className="h-4 w-4" />
                      Filters
                      {selectedCatSlugs.length + selectedBrandSlugs.length > 0 && (
                        <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                          {selectedCatSlugs.length + selectedBrandSlugs.length}
                        </Badge>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-[320px] sm:w-[400px] overflow-y-auto">
                    <SheetHeader>
                      <SheetTitle>Filters</SheetTitle>
                    </SheetHeader>
                    <div className="mt-6">
                      {SidebarContent}
                      <Button
                        variant="outline"
                        className="w-full mt-6 gap-2"
                        onClick={() => { clearFilters(); setFiltersOpen(false); }}
                      >
                        <FilterX className="h-4 w-4" />
                        Clear All Filters
                      </Button>
                    </div>
                  </SheetContent>
                </Sheet>

                <ActiveFilters
                  search={search}
                  selectedCatSlugs={selectedCatSlugs}
                  selectedBrandSlugs={selectedBrandSlugs}
                  price={price}
                  maxPriceLimit={maxPriceLimit}
                  categories={categories}
                  brands={brands}
                  onClearSearch={() => setSearchInput("")}
                  onRemoveCategory={(slug) => {
                    setSelectedCatSlugs((prev) => prev.filter((x) => x !== slug));
                    setPage(1);
                  }}
                  onRemoveBrand={(slug) => {
                    setSelectedBrandSlugs((prev) => prev.filter((x) => x !== slug));
                    setPage(1);
                  }}
                  onClearPrice={() => { setPrice([0, maxPriceLimit]); setPage(1); }}
                  onClearAll={clearFilters}
                />
              </div>

              {/* Sort */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <CurrentSortIcon className="h-4 w-4 text-muted-foreground" />
                <Select
                  value={sort}
                  onValueChange={(v) => { setSort(v as Sort); setPage(1); }}
                >
                  <SelectTrigger className="w-[180px] bg-background">
                    <SelectValue placeholder="Sort products" />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        <div className="flex items-center gap-2">
                          <opt.icon className="h-3.5 w-3.5" />
                          {opt.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Empty state */}
            {filteredProducts.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="border-2 border-dashed rounded-3xl py-32 text-center bg-muted/20"
              >
                <div className="bg-muted/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-2xl font-bold mb-2">No products found</h3>
                <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                  We couldn't find any products matching your criteria.
                </p>
                <Button onClick={clearFilters} size="lg" className="gap-2">
                  <FilterX className="h-4 w-4" />
                  Reset All Filters
                </Button>
              </motion.div>
            ) : (
              <>
                {/* Product Grid */}
                {/* Product Grid */}
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.3 }}
  className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6"
>
  <AnimatePresence mode="popLayout">
    {visibleProducts.map((product, index) => {
      // ✅ Campaign product হলে campaignPrice calculate করো
      const enrichedProduct = campaign
        ? {
            ...product,
            originalPrice: product.price,
            campaignPrice: getDiscountedPrice(product.price, campaign),
          }
        : product;

      return (
        <motion.div
          key={product._id}
          layout
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ delay: Math.min(index * 0.04, 0.4) }}
        >
          {campaign ? (
            // ✅ Campaign product — discount badge সহ
            <div className="relative">
              <div className="absolute top-2 left-2 z-10 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                {getDiscountLabel(product.price, campaign)}
              </div>
              <ProductCardCampaign
                campaign={campaign}
                product={enrichedProduct}
              />
            </div>
          ) : (
            // ✅ Normal product
            <ProductCard product={enrichedProduct} />
          )}
        </motion.div>
      );
    })}
  </AnimatePresence>
</motion.div>
                {/* <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6"
                >
                  <AnimatePresence mode="popLayout">
                    {visibleProducts.map((product, index) => (
                      <motion.div
                        key={product._id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ delay: Math.min(index * 0.04, 0.4) }}
                      >
                        <ProductCard product={product} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div> */}

                {/* Load More */}
                {canLoadMore && (
                  <div className="text-center mt-12">
                    <Button
                      variant="outline"
                      size="lg"
                      className="gap-2 min-w-[180px]"
                      onClick={loadMore}
                      disabled={loadingMore}
                    >
                      {loadingMore ? (
                        <>
                          <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          Loading...
                        </>
                      ) : (
                        <>
                          Load More
                          <ChevronRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">
                      {visibleProducts.length} of {filteredProducts.length} shown
                    </p>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Shop;

// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { useSearchParams, Link, useParams } from "react-router-dom";
// import { motion, AnimatePresence } from "framer-motion";

// import { ProductCard } from "@/components/shop/ProductCard";
// import { Slider } from "@/components/ui/slider";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Separator } from "@/components/ui/separator";
// import {
//   Sheet,
//   SheetContent,
//   SheetHeader,
//   SheetTitle,
//   SheetTrigger,
// } from "@/components/ui/sheet";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";

// import {
//   Search,
//   ChevronRight,
//   SlidersHorizontal,
//   X,
//   FilterX,
//   TrendingUp,
//   Clock,
//   Star,
//   DollarSign,
//   ArrowUpDown,
// } from "lucide-react";

// import { fetchAPI } from "@/lib/fetchAPI";
// import { ShopSkeleton } from "./ShopSkeleton";

// // ─────────────────────────────────────────────
// // TYPES
// // ─────────────────────────────────────────────

// type Sort = "newest" | "price-asc" | "price-desc" | "rating";

// interface Category {
//   _id: string;
//   name: string;
//   slug: string;
// }

// interface Brand {
//   _id: string;
//   name: string;
//   slug: string;
//   logo?: string;
// }

// export interface Product {
//   _id: string;
//   name: string;
//   slug: string;
//   thumbnail?: { url: string; public_id?: string };
//   price: number;
//   discountPrice?: number;
//   stockStatus?: string;
//   rating?: number;
//   reviewCount?: number;
//   marketingTags?: string[];
//   createdAt: string;
//   category: Category;
//   brand: Brand;
// }

// // ─────────────────────────────────────────────
// // CONSTANTS
// // ─────────────────────────────────────────────

// const SORT_OPTIONS = [
//   { value: "newest", label: "Newest First", icon: Clock },
//   { value: "price-asc", label: "Price: Low to High", icon: DollarSign },
//   { value: "price-desc", label: "Price: High to Low", icon: DollarSign },
//   { value: "rating", label: "Top Rated", icon: Star },
// ] as const;

// const DEBOUNCE_MS = 400;
// const PAGE_SIZE = 20;

// // ─────────────────────────────────────────────
// // HOOKS
// // ─────────────────────────────────────────────

// function useDebounce<T>(value: T, delay: number): T {
//   const [debounced, setDebounced] = useState<T>(value);
//   useEffect(() => {
//     const id = setTimeout(() => setDebounced(value), delay);
//     return () => clearTimeout(id);
//   }, [value, delay]);
//   return debounced;
// }

// // ─────────────────────────────────────────────
// // SUB-COMPONENTS
// // ─────────────────────────────────────────────

// interface FilterSectionProps {
//   title: string;
//   icon?: React.ReactNode;
//   children: React.ReactNode;
// }

// const FilterSection = ({ title, icon, children }: FilterSectionProps) => (
//   <div className="space-y-4">
//     <div className="flex items-center gap-2">
//       {icon}
//       <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
//         {title}
//       </h3>
//     </div>
//     {children}
//     <Separator className="mt-4" />
//   </div>
// );

// // ─────────────────────────────────────────────

// interface ActiveFiltersProps {
//   search: string;
//   selectedCatSlugs: string[];
//   selectedBrandSlugs: string[];
//   price: [number, number];
//   maxPriceLimit: number;
//   categories: Category[];
//   brands: Brand[];
//   onClearSearch: () => void;
//   onRemoveCategory: (slug: string) => void;
//   onRemoveBrand: (slug: string) => void;
//   onClearPrice: () => void;
//   onClearAll: () => void;
// }

// const ActiveFilters = ({
//   search,
//   selectedCatSlugs,
//   selectedBrandSlugs,
//   price,
//   maxPriceLimit,
//   categories,
//   brands,
//   onClearSearch,
//   onRemoveCategory,
//   onRemoveBrand,
//   onClearPrice,
//   onClearAll,
// }: ActiveFiltersProps) => {
//   const hasActive =
//     search ||
//     selectedCatSlugs.length > 0 ||
//     selectedBrandSlugs.length > 0 ||
//     price[0] > 0 ||
//     price[1] < maxPriceLimit;

//   if (!hasActive) return null;

//   return (
//     <div className="mb-6">
//       <div className="flex items-center justify-between mb-3">
//         <span className="text-sm font-medium text-muted-foreground">
//           Active Filters
//         </span>
//         <Button
//           variant="ghost"
//           size="sm"
//           onClick={onClearAll}
//           className="h-8 px-2 text-xs"
//         >
//           <FilterX className="h-3 w-3 mr-1" />
//           Clear All
//         </Button>
//       </div>

//       <div className="flex flex-wrap gap-2">
//         {search && (
//           <Badge variant="secondary" className="gap-1">
//             Search: {search}
//             <X
//               className="h-3 w-3 cursor-pointer hover:text-destructive"
//               onClick={onClearSearch}
//             />
//           </Badge>
//         )}

//         {selectedCatSlugs.map((slug) => {
//           const cat = categories.find((c) => c.slug === slug);
//           return cat ? (
//             <Badge key={slug} variant="secondary" className="gap-1">
//               {cat.name}
//               <X
//                 className="h-3 w-3 cursor-pointer hover:text-destructive"
//                 onClick={() => onRemoveCategory(slug)}
//               />
//             </Badge>
//           ) : null;
//         })}

//         {selectedBrandSlugs.map((slug) => {
//           const brand = brands.find((b) => b.slug === slug);
//           return brand ? (
//             <Badge key={slug} variant="secondary" className="gap-1">
//               {brand.name}
//               <X
//                 className="h-3 w-3 cursor-pointer hover:text-destructive"
//                 onClick={() => onRemoveBrand(slug)}
//               />
//             </Badge>
//           ) : null;
//         })}

//         {(price[0] > 0 || price[1] < maxPriceLimit) && (
//           <Badge variant="secondary" className="gap-1">
//             ৳{price[0].toLocaleString()} – ৳{price[1].toLocaleString()}
//             <X
//               className="h-3 w-3 cursor-pointer hover:text-destructive"
//               onClick={onClearPrice}
//             />
//           </Badge>
//         )}
//       </div>
//     </div>
//   );
// };

// // ─────────────────────────────────────────────
// // MAIN COMPONENT
// // ─────────────────────────────────────────────

// const Shop = () => {
//   const [params, setParams] = useSearchParams();
//   const { slug } = useParams();
//   // ── Read URL params once on mount ──
//   const initialSearch = params.get("q") ?? "";
//   const initialCategorySlug = params.get("category") ?? "";
//   const initialBrandSlug = params.get("brand") ?? "";
//   const initialBadge = params.get("badge") ?? "";

//   // ── Data state ──
//   const [products, setProducts] = useState<Product[]>([]);
//   const [campaign, setCampaign] = useState<any>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [page, setPage] = useState(1);
//   const [hasMore, setHasMore] = useState(false);
//   const [loadingMore, setLoadingMore] = useState(false);

//   // ── UI state ──
//   const [filtersOpen, setFiltersOpen] = useState(false);

//   // ── Filter state ──
//   const [searchInput, setSearchInput] = useState(initialSearch);
//   const [selectedCatSlugs, setSelectedCatSlugs] = useState<string[]>(
//     initialCategorySlug ? [initialCategorySlug] : [],
//   );
//   const [selectedBrandSlugs, setSelectedBrandSlugs] = useState<string[]>(
//     initialBrandSlug ? [initialBrandSlug] : [],
//   );
//   const [sort, setSort] = useState<Sort>("newest");
//   const [maxPriceLimit, setMaxPriceLimit] = useState(10000);
//   const [price, setPrice] = useState<[number, number]>([0, 10000]);

//   // Debounced search — avoids re-filter on every keystroke
//   const search = useDebounce(searchInput, DEBOUNCE_MS);


//   // ── Fetch products ──
//   useEffect(() => {
//     let mounted = true;

//   const load = async () => {
//       try {
//         setLoading(true);
//         setError(null);

//         let list: Product[] = [];

//         // ── Campaign Products ──
//         if (slug) {
//           const campaignData = await fetchAPI(`/campaign/slug/${slug}`);

//           if (!mounted) return;

//           setCampaign(campaignData);

//           list = campaignData?.products || [];
//         }

//         // ── Normal Shop Products ──
//         else {
//           const data = await fetchAPI<Product[]>("/product");

//           if (!mounted) return;

//           list = data ?? [];
//         }

//         setProducts(list);

//         if (list.length > 0) {
//           const highest = Math.max(
//             ...list.map((p) => p.discountPrice ?? p.price ?? 0),
//           );

//           const rounded = Math.ceil(highest / 100) * 100;

//           setMaxPriceLimit(rounded);
//           setPrice([0, rounded]);
//         }
//       } catch (err) {
//         if (mounted) {
//           setError("Failed to load products. Please try again.");
//         }

//         console.error(err);
//       } finally {
//         if (mounted) setLoading(false);
//       }
//     };

//     load();

//     return () => {
//       mounted = false;
//     };
//   }, [slug]);

//   // useEffect(() => {
//   //   let mounted = true;
//   //   const load = async () => {
//   //     try {
//   //       setLoading(true);
//   //       setError(null);

//   //       const data = await fetchAPI<Product[]>("/product");
//   //       if (!mounted) return;

//   //       const list = data ?? [];
//   //       setProducts(list);

//   //       if (list.length > 0) {
//   //         const highest = Math.max(
//   //           ...list.map((p) => p.discountPrice ?? p.price ?? 0)
//   //         );
//   //         const rounded = Math.ceil(highest / 100) * 100;
//   //         setMaxPriceLimit(rounded);
//   //         setPrice([0, rounded]);
//   //       }
//   //     } catch (err) {
//   //       if (mounted) setError("Failed to load products. Please try again.");
//   //       console.error(err);
//   //     } finally {
//   //       if (mounted) setLoading(false);
//   //     }
//   //   };

//   //   load();
//   //   return () => { mounted = false; };
//   // }, []);

//   // ── Sync URL when filters change ──
//   useEffect(() => {
//     const next = new URLSearchParams();
//     if (search) next.set("q", search);
//     if (selectedCatSlugs.length === 1)
//       next.set("category", selectedCatSlugs[0]);
//     if (selectedBrandSlugs.length === 1)
//       next.set("brand", selectedBrandSlugs[0]);
//     if (initialBadge) next.set("badge", initialBadge);
//     setParams(next, { replace: true });
//   }, [search, selectedCatSlugs, selectedBrandSlugs, initialBadge, setParams]);

//   // ── Derived: unique categories & brands from products ──
//   const categories = useMemo<Category[]>(() => {
//     const map = new Map<string, Category>();
//     products.forEach((p) => {
//       if (p.category?.slug) map.set(p.category.slug, p.category);
//     });
//     return Array.from(map.values());
//   }, [products]);

//   const brands = useMemo<Brand[]>(() => {
//     const map = new Map<string, Brand>();
//     products.forEach((p) => {
//       if (p.brand?.slug) map.set(p.brand.slug, p.brand);
//     });
//     return Array.from(map.values());
//   }, [products]);

//   // ── Counts ──
//   const getCategoryCount = useCallback(
//     (slug: string) => products.filter((p) => p.category?.slug === slug).length,
//     [products],
//   );
//   const getBrandCount = useCallback(
//     (slug: string) => products.filter((p) => p.brand?.slug === slug).length,
//     [products],
//   );

//   // ── Filter + sort (client-side) ──
//   const filteredProducts = useMemo(() => {
//     let list = [...products];

//     if (search) {
//       const q = search.toLowerCase();
//       list = list.filter((p) => p.name.toLowerCase().includes(q));
//     }
//     if (selectedCatSlugs.length) {
//       list = list.filter((p) =>
//         selectedCatSlugs.includes(p.category?.slug ?? ""),
//       );
//     }
//     if (selectedBrandSlugs.length) {
//       list = list.filter((p) =>
//         selectedBrandSlugs.includes(p.brand?.slug ?? ""),
//       );
//     }
//     if (initialBadge) {
//       list = list.filter((p) => p.marketingTags?.includes(initialBadge));
//     }
//     list = list.filter((p) => {
//       const fp = p.discountPrice ?? p.price;
//       return fp >= price[0] && fp <= price[1];
//     });

//     switch (sort) {
//       case "price-asc":
//         list.sort(
//           (a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price),
//         );
//         break;
//       case "price-desc":
//         list.sort(
//           (a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price),
//         );
//         break;
//       case "rating":
//         list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
//         break;
//       default:
//         list.sort(
//           (a, b) =>
//             new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
//         );
//     }

//     return list;
//   }, [
//     products,
//     search,
//     selectedCatSlugs,
//     selectedBrandSlugs,
//     price,
//     sort,
//     initialBadge,
//   ]);

//   // Paginate client-side
//   const visibleProducts = useMemo(
//     () => filteredProducts.slice(0, page * PAGE_SIZE),
//     [filteredProducts, page],
//   );
//   const canLoadMore = visibleProducts.length < filteredProducts.length;

//   // ── Handlers ──
//   const toggleCategory = useCallback((slug: string) => {
//     setSelectedCatSlugs((prev) =>
//       prev.includes(slug) ? prev.filter((x) => x !== slug) : [...prev, slug],
//     );
//     setPage(1);
//   }, []);

//   const toggleBrand = useCallback((slug: string) => {
//     setSelectedBrandSlugs((prev) =>
//       prev.includes(slug) ? prev.filter((x) => x !== slug) : [...prev, slug],
//     );
//     setPage(1);
//   }, []);

//   const clearFilters = useCallback(() => {
//     setSearchInput("");
//     setSelectedCatSlugs([]);
//     setSelectedBrandSlugs([]);
//     setPrice([0, maxPriceLimit]);
//     setPage(1);
//     setParams({}, { replace: true });
//   }, [maxPriceLimit, setParams]);

//   const loadMore = useCallback(() => {
//     setLoadingMore(true);
//     setTimeout(() => {
//       setPage((p) => p + 1);
//       setLoadingMore(false);
//     }, 300);
//   }, []);

//   // Current sort icon
//   const CurrentSortIcon =
//     SORT_OPTIONS.find((o) => o.value === sort)?.icon ?? ArrowUpDown;

//   // ── Sidebar content (shared between desktop & sheet) ──
//   const SidebarContent = (
//     <div className="space-y-6">
//       {/* Search */}
//       <FilterSection title="Search" icon={<Search className="h-4 w-4" />}>
//         <div className="relative">
//           <Input
//             value={searchInput}
//             onChange={(e) => {
//               setSearchInput(e.target.value);
//               setPage(1);
//             }}
//             placeholder="Search products..."
//             className="pl-10 h-11 bg-muted/50 border-muted-foreground/20 focus:bg-background transition-colors"
//           />
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//           {searchInput && (
//             <button
//               onClick={() => setSearchInput("")}
//               className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
//             >
//               <X className="h-4 w-4" />
//             </button>
//           )}
//         </div>
//       </FilterSection>

//       {/* Categories */}
//       {categories.length > 0 && (
//         <FilterSection
//           title="Categories"
//           icon={<TrendingUp className="h-4 w-4" />}
//         >
//           <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
//             {categories.map((cat) => (
//               <label
//                 key={cat._id}
//                 className="flex items-center gap-3 cursor-pointer group p-2 rounded-lg hover:bg-muted/50 transition-colors"
//               >
//                 <Checkbox
//                   checked={selectedCatSlugs.includes(cat.slug)}
//                   onCheckedChange={() => toggleCategory(cat.slug)}
//                   className="border-muted-foreground/30"
//                 />
//                 <span className="text-sm flex-1 group-hover:text-primary transition-colors">
//                   {cat.name}
//                 </span>
//                 <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md">
//                   {getCategoryCount(cat.slug)}
//                 </span>
//               </label>
//             ))}
//           </div>
//         </FilterSection>
//       )}

//       {/* Brands */}
//       {brands.length > 0 && (
//         <FilterSection title="Brands" icon={<Star className="h-4 w-4" />}>
//           <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
//             {brands.map((brand) => (
//               <label
//                 key={brand._id}
//                 className="flex items-center gap-3 cursor-pointer group p-2 rounded-lg hover:bg-muted/50 transition-colors"
//               >
//                 <Checkbox
//                   checked={selectedBrandSlugs.includes(brand.slug)}
//                   onCheckedChange={() => toggleBrand(brand.slug)}
//                   className="border-muted-foreground/30"
//                 />
//                 <span className="text-sm flex-1 group-hover:text-primary transition-colors">
//                   {brand.name}
//                 </span>
//                 <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md">
//                   {getBrandCount(brand.slug)}
//                 </span>
//               </label>
//             ))}
//           </div>
//         </FilterSection>
//       )}

//       {/* Price Range */}
//       <FilterSection
//         title="Price Range"
//         icon={<DollarSign className="h-4 w-4" />}
//       >
//         <div className="pt-2">
//           <Slider
//             value={price}
//             onValueChange={(v) => {
//               setPrice(v as [number, number]);
//               setPage(1);
//             }}
//             min={0}
//             max={maxPriceLimit}
//             step={50}
//             className="py-4"
//           />
//           <div className="flex items-center justify-between mt-2 gap-2">
//             <div className="bg-muted/50 px-3 py-1.5 rounded-lg text-sm font-medium flex-1 text-center">
//               ৳{price[0].toLocaleString()}
//             </div>
//             <span className="text-muted-foreground text-xs">to</span>
//             <div className="bg-muted/50 px-3 py-1.5 rounded-lg text-sm font-medium flex-1 text-center">
//               ৳{price[1].toLocaleString()}
//             </div>
//           </div>
//         </div>
//       </FilterSection>
//     </div>
//   );

//   // ── Early return for skeleton ──
//   if (loading)
//     return (
//       <section className="container mx-auto">
//         <ShopSkeleton />
//       </section>
//     );

//   // ── Error state ──
//   if (error) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="text-center space-y-4">
//           <p className="text-destructive font-medium">{error}</p>
//           <Button onClick={() => window.location.reload()} variant="outline">
//             Retry
//           </Button>
//         </div>
//       </div>
//     );
//   }

//   // ── Main render ──
//   return (
//     <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
//       {/* Breadcrumb */}
//       <div className="bg-gradient-to-r from-primary/5 via-primary/0 to-primary/5 border-b border-primary/10">
//         <div className="container mx-auto px-4 py-6">
//           <div className="flex items-center gap-2 text-sm text-muted-foreground">
//             <Link to="/" className="hover:text-primary transition-colors">
//               Home
//             </Link>
//             <ChevronRight className="h-3.5 w-3.5" />
//             {/* <span className="font-semibold text-foreground">Shop</span> */}
//             <span className="font-semibold text-foreground">
//               {campaign?.title || "Shop"}
//             </span>
//           </div>
//         </div>
//       </div>

//       <div className="container mx-auto px-4 py-8 lg:py-12">
//         <div className="grid lg:grid-cols-[300px_1fr] gap-8 lg:gap-12">
//           {/* Desktop Sidebar */}
//           <aside className="hidden lg:block sticky top-24 h-fit">
//             <div className="bg-card rounded-2xl border p-6 shadow-sm">
//               {SidebarContent}
//             </div>
//           </aside>

//           {/* Main */}
//           <main>
//             {/* Header */}
//             <div className="mb-8">
//               {/* <h1 className="text-4xl lg:text-5xl font-extrabold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
//                 All Products
//               </h1> */}
//               <h1 className="text-4xl lg:text-5xl font-extrabold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
//                 {campaign?.title || "All Products"}
//               </h1>
//               {campaign?.subTitle && (
//                 <p className="text-muted-foreground mt-2">
//                   {campaign?.subTitle}
//                 </p>
//               )}
//               <p className="text-muted-foreground mt-2">
//                 Showing{" "}
//                 <span className="font-semibold text-foreground">
//                   {visibleProducts.length}
//                 </span>{" "}
//                 of{" "}
//                 <span className="font-semibold text-foreground">
//                   {filteredProducts.length}
//                 </span>{" "}
//                 products
//               </p>
//             </div>

//             {/* Toolbar */}
//             <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
//               <div className="flex items-center gap-3 flex-wrap">
//                 {/* Mobile filter */}
//                 <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
//                   <SheetTrigger asChild>
//                     <Button
//                       variant="outline"
//                       size="default"
//                       className="lg:hidden gap-2"
//                     >
//                       <SlidersHorizontal className="h-4 w-4" />
//                       Filters
//                       {selectedCatSlugs.length + selectedBrandSlugs.length >
//                         0 && (
//                         <Badge variant="secondary" className="ml-1 h-5 px-1.5">
//                           {selectedCatSlugs.length + selectedBrandSlugs.length}
//                         </Badge>
//                       )}
//                     </Button>
//                   </SheetTrigger>
//                   <SheetContent
//                     side="right"
//                     className="w-[320px] sm:w-[400px] overflow-y-auto"
//                   >
//                     <SheetHeader>
//                       <SheetTitle>Filters</SheetTitle>
//                     </SheetHeader>
//                     <div className="mt-6">
//                       {SidebarContent}
//                       <Button
//                         variant="outline"
//                         className="w-full mt-6 gap-2"
//                         onClick={() => {
//                           clearFilters();
//                           setFiltersOpen(false);
//                         }}
//                       >
//                         <FilterX className="h-4 w-4" />
//                         Clear All Filters
//                       </Button>
//                     </div>
//                   </SheetContent>
//                 </Sheet>

//                 {/* Active filter badges */}
//                 <ActiveFilters
//                   search={search}
//                   selectedCatSlugs={selectedCatSlugs}
//                   selectedBrandSlugs={selectedBrandSlugs}
//                   price={price}
//                   maxPriceLimit={maxPriceLimit}
//                   categories={categories}
//                   brands={brands}
//                   onClearSearch={() => setSearchInput("")}
//                   onRemoveCategory={(slug) => {
//                     setSelectedCatSlugs((prev) =>
//                       prev.filter((x) => x !== slug),
//                     );
//                     setPage(1);
//                   }}
//                   onRemoveBrand={(slug) => {
//                     setSelectedBrandSlugs((prev) =>
//                       prev.filter((x) => x !== slug),
//                     );
//                     setPage(1);
//                   }}
//                   onClearPrice={() => {
//                     setPrice([0, maxPriceLimit]);
//                     setPage(1);
//                   }}
//                   onClearAll={clearFilters}
//                 />
//               </div>

//               {/* Sort */}
//               <div className="flex items-center gap-2">
//                 <CurrentSortIcon className="h-4 w-4 text-muted-foreground" />
//                 <Select
//                   value={sort}
//                   onValueChange={(v) => {
//                     setSort(v as Sort);
//                     setPage(1);
//                   }}
//                 >
//                   <SelectTrigger className="w-[180px] bg-background">
//                     <SelectValue placeholder="Sort products" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     {SORT_OPTIONS.map((opt) => (
//                       <SelectItem key={opt.value} value={opt.value}>
//                         <div className="flex items-center gap-2">
//                           <opt.icon className="h-3.5 w-3.5" />
//                           {opt.label}
//                         </div>
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </div>
//             </div>

//             {/* Empty state */}
//             {filteredProducts.length === 0 ? (
//               <motion.div
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 className="border-2 border-dashed rounded-3xl py-32 text-center bg-muted/20"
//               >
//                 <div className="bg-muted/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
//                   <Search className="h-10 w-10 text-muted-foreground" />
//                 </div>
//                 <h3 className="text-2xl font-bold mb-2">No products found</h3>
//                 <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
//                   We couldn't find any products matching your criteria.
//                 </p>
//                 <Button onClick={clearFilters} size="lg" className="gap-2">
//                   <FilterX className="h-4 w-4" />
//                   Reset All Filters
//                 </Button>
//               </motion.div>
//             ) : (
//               <>
//                 {/* Product Grid */}
//                 <motion.div
//                   initial={{ opacity: 0 }}
//                   animate={{ opacity: 1 }}
//                   transition={{ duration: 0.3 }}
//                   className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6"
//                 >
//                   <AnimatePresence mode="popLayout">
//                     {visibleProducts.map((product, index) => (
//                       <motion.div
//                         key={product._id}
//                         layout
//                         initial={{ opacity: 0, y: 20 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         exit={{ opacity: 0, scale: 0.95 }}
//                         transition={{ delay: Math.min(index * 0.04, 0.4) }}
//                       >
//                         <ProductCard product={product} />
//                       </motion.div>
//                     ))}
//                   </AnimatePresence>
//                 </motion.div>

//                 {/* Load More */}
//                 {canLoadMore && (
//                   <div className="text-center mt-12">
//                     <Button
//                       variant="outline"
//                       size="lg"
//                       className="gap-2 min-w-[180px]"
//                       onClick={loadMore}
//                       disabled={loadingMore}
//                     >
//                       {loadingMore ? (
//                         <>
//                           <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
//                           Loading...
//                         </>
//                       ) : (
//                         <>
//                           Load More
//                           <ChevronRight className="h-4 w-4" />
//                         </>
//                       )}
//                     </Button>
//                     <p className="text-xs text-muted-foreground mt-2">
//                       {visibleProducts.length} of {filteredProducts.length}{" "}
//                       shown
//                     </p>
//                   </div>
//                 )}
//               </>
//             )}
//           </main>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Shop;
