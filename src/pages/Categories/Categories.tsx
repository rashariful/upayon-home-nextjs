import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Grid3x3, List, Search, ChevronRight, Package } from 'lucide-react';
import { fetchAPI } from '@/lib/fetchAPI';
import { cn } from '@/lib/utils';

type Category = {
  _id: string;
  name: string;
  slug: string;
  thumbnail: string;
  parentCategory: string | null;
  isActive: boolean;
};

function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetchAPI('/category');
      setCategories(response);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const activeCategories = categories
    .filter(c => c.isActive)
    .filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/30 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Skeleton header */}
          <div className="h-8 w-40 bg-muted rounded animate-pulse mb-2" />
          <div className="h-4 w-24 bg-muted rounded animate-pulse mb-8" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="bg-background rounded-xl border border-border overflow-hidden">
                <div className="aspect-square bg-muted animate-pulse" />
                <div className="p-3">
                  <div className="h-3.5 bg-muted rounded animate-pulse mb-2" />
                  <div className="h-3 w-12 bg-muted rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Sticky Header */}
      <div className="bg-background border-b border-border sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-foreground">Categories</h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                {activeCategories.length} categories available
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search categories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 pr-3 py-2 border border-border rounded-lg text-sm bg-muted/40 focus:outline-none focus:ring-1 focus:ring-primary/30 focus:border-primary w-52"
                />
              </div>
              {/* View Toggle */}
              <div className="flex gap-1 bg-muted p-1 rounded-lg border border-border">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    "p-1.5 rounded-md transition-all",
                    viewMode === 'grid'
                      ? 'bg-background text-foreground shadow-sm border border-border'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Grid3x3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    "p-1.5 rounded-md transition-all",
                    viewMode === 'list'
                      ? 'bg-background text-foreground shadow-sm border border-border'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeCategories.length === 0 ? (
          <div className="text-center py-16">
            <Package className="mx-auto w-12 h-12 text-muted-foreground/40 mb-3" />
            <h3 className="text-base font-medium text-foreground mb-1">No categories found</h3>
            <p className="text-sm text-muted-foreground">Try adjusting your search</p>
          </div>
        ) : (
          <>
            {/* Grid View */}
            {viewMode === 'grid' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {activeCategories.map((category) => (
                  <Link
                    key={category._id}
                    to={`/shop?category=${category.slug}`}
                    className="group bg-background border border-border rounded-xl overflow-hidden hover:border-primary/40 hover:-translate-y-0.5 transition-all duration-200"
                  >
                    {/* Thumbnail */}
                    <div className="aspect-square bg-muted/40 flex items-center justify-center overflow-hidden">
                      {category.thumbnail ? (
                        <img
                          src={category.thumbnail}
                          alt={category.name}
                          className="w-4/5 h-4/5 object-contain"
                        />
                      ) : (
                        <Package className="w-10 h-10 text-muted-foreground/30" />
                      )}
                    </div>
                    {/* Info */}
                    <div className="p-3">
                      <p className="text-sm font-medium text-foreground truncate">{category.name}</p>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-success/10 text-success font-medium">
                          Active
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
              <div className="space-y-2">
                {activeCategories.map((category) => (
                  <Link
                    key={category._id}
                    to={`/shop?category=${category.slug}`}
                    className="group flex items-center justify-between bg-background border border-border rounded-xl px-4 py-3 hover:border-primary/40 transition-all duration-200"
                  >
                    <div className="flex items-center gap-3">
                      {/* Thumbnail */}
                      <div className="w-11 h-11 rounded-lg bg-muted/50 border border-border flex items-center justify-center overflow-hidden flex-shrink-0">
                        {category.thumbnail ? (
                          <img
                            src={category.thumbnail}
                            alt={category.name}
                            className="w-8 h-8 object-contain"
                          />
                        ) : (
                          <Package className="w-5 h-5 text-muted-foreground/30" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                          {category.name}
                        </p>
                        <p className="text-xs text-muted-foreground">{category.slug}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-success/10 text-success font-medium">
                        Active
                      </span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Stats */}
            <div className="mt-6 bg-background border border-border rounded-xl px-5 py-4 flex flex-wrap items-center gap-6">
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-xl font-semibold text-foreground">{categories.length}</p>
              </div>
              <div className="w-px h-8 bg-border" />
              <div>
                <p className="text-xs text-muted-foreground">Active</p>
                <p className="text-xl font-semibold text-green-600">
                  {categories.filter(c => c.isActive).length}
                </p>
              </div>
              <div className="w-px h-8 bg-border" />
              <div>
                <p className="text-xs text-muted-foreground">Inactive</p>
                <p className="text-xl font-semibold text-red-500">
                  {categories.filter(c => !c.isActive).length}
                </p>
              </div>
              {searchTerm && (
                <p className="text-xs text-muted-foreground ml-auto">
                  Showing {activeCategories.length} of {categories.length}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Categories;