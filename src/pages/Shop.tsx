import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { publicUrl } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "@/lib/api";
import { X } from "lucide-react";

const PAGE_SIZE = 6;

const Shop = () => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | "">("");
  const [sort, setSort] = useState<string>("featured");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [minRating, setMinRating] = useState<number | "">("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [page, setPage] = useState(1);

  // fetch categories by requesting a large page of products and extracting categories
  const { data: allProducts } = useQuery({
    queryKey: ['all_products_for_categories'],
    queryFn: () => fetchProducts({ page: 1, pageSize: 1000 }),
    staleTime: 1000 * 60 * 60, // 1h
    enabled: true,
  });

  const categories = useMemo(() => {
    const set = new Set();
    if (allProducts && Array.isArray(allProducts.items)) {
      allProducts.items.forEach((p) => p.category && set.add(p.category));
    }
    return Array.from(set).sort();
  }, [allProducts]);

  // Calculate average rating for a product
  const getAvgRating = (reviews?: any[]) => {
    if (!reviews || reviews.length === 0) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  };

  // Server-side filtered products via react-query
  const { data: productsData, isLoading, isFetching } = useQuery({
    queryKey: ['products', { query, category, minPrice, maxPrice, minRating, inStockOnly, sort, page, PAGE_SIZE }],
    queryFn: () => fetchProducts({
      q: query || undefined,
      category: category || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      minRating: minRating === "" ? undefined : minRating,
      inStock: inStockOnly ? 'true' : undefined,
      sort: sort || undefined,
      page,
      pageSize: PAGE_SIZE,
    }),
    keepPreviousData: true,
  });

  const filtered = productsData?.items || [];

  // Check if any filters are active
  const hasActiveFilters = query || category || minPrice || maxPrice || minRating !== "" || inStockOnly;

  const resetFilters = () => {
    setQuery("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setMinRating("");
    setInStockOnly(false);
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <Helmet>
        <title>Shop — 9 to Thrive</title>
        <meta name="description" content="Shop premium corporate wear from 9 to Thrive." />
      </Helmet>

      <Layout>
        <main className="min-h-screen">
          <section className="container py-12">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-sm mb-8 text-gray-600 dark:text-gray-400">
              <Link to="/" className="hover:text-amber-600">Home</Link>
              <span>/</span>
              <span className="text-gray-900 dark:text-gray-100">Shop</span>
            </div>

            <h1 className="text-4xl font-heading font-bold mb-2">Shop Collection</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-12">Discover our premium selection of corporate wear</p>
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-3 tracking-tight">Shop Our Collection</h1>
            <p className="text-muted-foreground text-lg">Discover premium corporate wear crafted for confident women</p>

            {/* Applied Filters Display */}
            {hasActiveFilters && (
              <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-center justify-between">
                <div className="flex flex-wrap gap-2 flex-1">
                  {query && (
                    <div className="inline-flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-1 rounded-full text-sm border border-blue-200 dark:border-blue-800">
                      <span>Search: "{query}"</span>
                      <button onClick={() => setQuery("")} className="hover:text-accent"><X size={14} /></button>
                    </div>
                  )}
                  {category && (
                    <div className="inline-flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-1 rounded-full text-sm border border-blue-200 dark:border-blue-800">
                      <span>Category: {category}</span>
                      <button onClick={() => setCategory("")} className="hover:text-accent"><X size={14} /></button>
                    </div>
                  )}
                  {minPrice && (
                    <div className="inline-flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-1 rounded-full text-sm border border-blue-200 dark:border-blue-800">
                      <span>Min: ${minPrice}</span>
                      <button onClick={() => setMinPrice("")} className="hover:text-accent"><X size={14} /></button>
                    </div>
                  )}
                  {maxPrice && (
                    <div className="inline-flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-1 rounded-full text-sm border border-blue-200 dark:border-blue-800">
                      <span>Max: ${maxPrice}</span>
                      <button onClick={() => setMaxPrice("")} className="hover:text-accent"><X size={14} /></button>
                    </div>
                  )}
                  {minRating !== "" && (
                    <div className="inline-flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-1 rounded-full text-sm border border-blue-200 dark:border-blue-800">
                      <span>Rating: {minRating}★+</span>
                      <button onClick={() => setMinRating("")} className="hover:text-accent"><X size={14} /></button>
                    </div>
                  )}
                  {inStockOnly && (
                    <div className="inline-flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-1 rounded-full text-sm border border-blue-200 dark:border-blue-800">
                      <span>In Stock</span>
                      <button onClick={() => setInStockOnly(false)} className="hover:text-accent"><X size={14} /></button>
                    </div>
                  )}
                </div>
                <button 
                  onClick={resetFilters}
                  className="ml-4 px-4 py-1 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-800/50 rounded-lg transition-colors whitespace-nowrap"
                >
                  Clear All
                </button>
              </div>
            )}

            <div className="mb-8 grid grid-cols-1 lg:grid-cols-4 gap-6 md:gap-8">
              <aside className="lg:col-span-1">
                <div className="glass p-6 rounded-xl border border-border/50 h-fit sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto">
                  <h2 className="text-lg font-bold mb-6 text-foreground">Filters</h2>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold mb-3 text-foreground/90">Search Products</label>
                      <input 
                        value={query} 
                        onChange={(e) => { setQuery(e.target.value); setPage(1); }} 
                        className="input w-full bg-secondary/50 border-border/50 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all rounded-lg px-4 py-2 text-sm" 
                        placeholder="Search by name or description..." 
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-3 text-foreground/90">Category</label>
                      <select 
                        value={category} 
                        onChange={(e) => { setCategory(e.target.value); setPage(1); }} 
                        className="input w-full bg-secondary/50 border-border/50 focus:border-accent focus:ring-2 focus:ring-accent/20 cursor-pointer transition-all font-medium appearance-none rounded-lg px-4 py-2 text-sm"
                      >
                        <option value="">All Categories</option>
                        {categories.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-3 text-foreground/90">Price Range</label>
                      <div className="flex gap-2">
                        <input 
                          type="number" 
                          value={minPrice} 
                          onChange={(e) => { setMinPrice(e.target.value); setPage(1); }} 
                          placeholder="Min" 
                          className="input text-sm bg-secondary/50 border-border/50 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all rounded-lg px-4 py-2 w-1/2" 
                        />
                        <input 
                          type="number" 
                          value={maxPrice} 
                          onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }} 
                          placeholder="Max" 
                          className="input text-sm bg-secondary/50 border-border/50 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all rounded-lg px-4 py-2 w-1/2" 
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-3 text-foreground/90">Minimum Rating</label>
                      <select 
                        value={minRating} 
                        onChange={(e) => { setMinRating(e.target.value === "" ? "" : Number(e.target.value)); setPage(1); }} 
                        className="input w-full bg-secondary/50 border-border/50 focus:border-accent focus:ring-2 focus:ring-accent/20 cursor-pointer transition-all font-medium appearance-none rounded-lg px-4 py-2 text-sm"
                      >
                        <option value="">All Ratings</option>
                        <option value="4">4★ & up</option>
                        <option value="3">3★ & up</option>
                        <option value="2">2★ & up</option>
                        <option value="1">1★ & up</option>
                      </select>
                    </div>

                    <div>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={inStockOnly} 
                          onChange={(e) => { setInStockOnly(e.target.checked); setPage(1); }} 
                          className="w-4 h-4 rounded bg-secondary/50 border-border/50 cursor-pointer accent-accent"
                        />
                        <span className="text-sm font-semibold text-foreground/90">In Stock Only</span>
                      </label>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-3 text-foreground/90">Sort By</label>
                      <select 
                        value={sort} 
                        onChange={(e) => setSort(e.target.value)} 
                        className="input w-full bg-secondary/50 border-border/50 focus:border-accent focus:ring-2 focus:ring-accent/20 cursor-pointer transition-all font-medium appearance-none rounded-lg px-4 py-2 text-sm"
                      >
                        <option value="featured">Featured</option>
                        <option value="newest">Newest</option>
                        <option value="price_asc">Price: Low → High</option>
                        <option value="price_desc">Price: High → Low</option>
                        <option value="rating">Highest Rated</option>
                        <option value="name">Name (A-Z)</option>
                      </select>
                    </div>

                    <div className="pt-4 border-t border-border/50">
                      <p className="text-xs text-muted-foreground font-medium">
                        <span className="text-accent font-bold">{filtered.length}</span> product{filtered.length !== 1 ? 's' : ''} found
                      </p>
                      {hasActiveFilters && (
                        <button 
                          onClick={resetFilters}
                          className="mt-3 w-full px-4 py-2 text-sm font-semibold bg-accent/10 hover:bg-accent/20 text-accent rounded-lg transition-colors"
                        >
                          Clear Filters
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </aside>

              <div className="lg:col-span-3">
                {filtered.length === 0 ? (
                  <div className="text-center py-16">
                    <p className="text-lg text-muted-foreground mb-4">No products found</p>
                    <p className="text-sm text-muted-foreground">Try adjusting your filters</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {pageItems.map((p) => (
                        <Link key={p.id} to={`/product/${p.id}`} className="group">
                          <div className="card-premium p-5 h-full flex flex-col hover:shadow-lg transition-all duration-300">
                            <div className="relative mb-4 overflow-hidden rounded-lg bg-secondary/50 h-48">
                              <img 
                                src={publicUrl(p.image || "/placeholder.svg")} 
                                alt={p.name} 
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300" 
                              />
                              {p.badge && (
                                <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold text-white ${
                                  p.badge === 'sale' ? 'bg-red-500' :
                                  p.badge === 'new' ? 'bg-blue-500' :
                                  'bg-purple-500'
                                }`}>
                                  {p.badgeText}
                                </div>
                              )}
                              {p.stock !== undefined && p.stock < 5 && (
                                <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-orange-500 text-white">
                                  {p.stock === 0 ? 'Out of Stock' : `Only ${p.stock} left`}
                                </div>
                              )}
                            </div>
                            <div className="flex-1 flex flex-col">
                              <h3 className="font-bold text-base mb-1 group-hover:text-accent transition-colors">{p.name}</h3>
                              <div className="text-xs font-semibold text-accent mb-2 uppercase tracking-widest">{p.category}</div>
                              <p className="text-muted-foreground text-sm line-clamp-2 mb-4">{p.description}</p>
                              <div className="flex items-center gap-2 mb-4">
                                {p.reviews && p.reviews.length > 0 && (
                                  <>
                                    <div className="flex gap-0.5">
                                      {[...Array(5)].map((_, i) => (
                                        <span key={i} className={`text-xs ${i < Math.round(p.reviews!.reduce((sum, r) => sum + r.rating, 0) / p.reviews!.length) ? 'text-yellow-500' : 'text-gray-300'}`}>★</span>
                                      ))}
                                    </div>
                                    <span className="text-xs text-muted-foreground">({p.reviews.length})</span>
                                  </>
                                )}
                              </div>
                              <div className="mt-auto flex items-center justify-between pt-4 border-t border-border/50">
                                <div className="flex flex-col">
                                  {p.originalPrice && (
                                    <span className="text-xs text-muted-foreground line-through">${p.originalPrice.toFixed(2)}</span>
                                  )}
                                  <span className="text-lg font-bold text-accent">${p.price.toFixed(2)}</span>
                                </div>
                                <div className="text-xs font-bold text-accent uppercase tracking-wider group-hover:translate-x-1 transition-transform">View →</div>
                              </div>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>

                    <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-6 p-6 glass rounded-xl border border-border/50">
                      <div className="text-sm font-medium text-muted-foreground">
                        Showing <span className="text-accent font-bold">{filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}</span>–<span className="text-accent font-bold">{Math.min(page * PAGE_SIZE, filtered.length)}</span> of <span className="text-accent font-bold">{filtered.length}</span> products
                      </div>
                      <div className="flex items-center gap-3">
                        <button 
                          disabled={page <= 1} 
                          onClick={() => setPage((p) => Math.max(1, p - 1))} 
                          className="px-4 py-2 rounded-lg font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent hover:text-accent-foreground border border-border/50"
                        >
                          ← Prev
                        </button>
                        <div className="px-4 py-2 font-bold text-accent">{page} / {totalPages}</div>
                        <button 
                          disabled={page >= totalPages} 
                          onClick={() => setPage((p) => Math.min(totalPages, p + 1))} 
                          className="px-4 py-2 rounded-lg font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent hover:text-accent-foreground border border-border/50"
                        >
                          Next →
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>
        </main>
      </Layout>
    </>
  );
};

export default Shop;
