import { Helmet } from "react-helmet-async";
import { useParams, Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useState, useEffect } from "react";
import { publicUrl } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { fetchProduct, fetchProducts } from "@/lib/api";
import { Heart, ShoppingCart, Truck, RotateCcw, Shield } from "lucide-react";
import { toast } from "sonner";

const Product = () => {
  const { id } = useParams();

  const { data: productData, isLoading: productLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProduct(id),
    enabled: !!id,
  });

  const product = productData;
  const { add } = useCart();
  const { has, add: addWish, remove: removeWish } = useWishlist();

  // Hooks must be called unconditionally — declare state before early returns.
  const [qty, setQty] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(undefined);

  const variants = product ? product.variants ?? [] : [];
  useEffect(() => {
    if (variants.length > 0) setSelectedVariant((v) => v ?? variants[0]);
  }, [variants]);

  if (productLoading) {
    return (
      <Layout>
        <div className="container py-24">Loading product…</div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="container py-24">Product not found.</div>
      </Layout>
    );
  }

  const isSaved = product ? has(product.id) : false;
  // fetch related products by same category
  const { data: relatedData } = useQuery({
    queryKey: ['related', product?.category],
    queryFn: () => fetchProducts({ category: product?.category, page: 1, pageSize: 6 }),
    enabled: !!product?.category,
  });

  const related = (relatedData?.items || []).filter((p) => p.id !== product?.id).slice(0, 3);
  const reviews = (product && product.reviews) || [];

  const handleAdd = () => {
    const item = { ...product, ...(selectedVariant ? { variant: selectedVariant } : {}) } as Product & { variant?: string };
    add(item as Product, qty);
  };

  return (
    <>
      <Helmet>
        <title>{product.name} — 9 to Thrive</title>
        <meta name="description" content={product.description} />
      </Helmet>

      <Layout>
        <main className="min-h-screen">
          <section className="container py-12">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-sm mb-8 text-gray-600 dark:text-gray-400">
              <Link to="/" className="hover:text-amber-600">Home</Link>
              <span>/</span>
              <Link to="/shop" className="hover:text-amber-600">Shop</Link>
              <span>/</span>
              <span className="text-gray-900 dark:text-gray-100">{product.name}</span>
            </div>

            <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
              {/* Image Section */}
              <div className="relative">
                <div className="relative bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden aspect-square flex items-center justify-center">
                  <img src={publicUrl(product.image || "/placeholder.svg")} alt={product.name} className="w-full h-full object-cover" />
                  
                  {/* Badge */}
                  {product.badge && (
                    <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-white text-xs font-bold ${
                      product.badge === "sale" ? "bg-red-500" :
                      product.badge === "new" ? "bg-blue-500" :
                      "bg-purple-500"
                    }`}>
                      {product.badgeText || product.badge.toUpperCase()}
                    </div>
                  )}

                  {/* Stock Status */}
                  {product.stock !== undefined && (
                    <div className="absolute bottom-4 left-4">
                      <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                        product.stock === 0 
                          ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                          : product.stock < 5
                          ? "bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200"
                          : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                      }`}>
                        {product.stock === 0 ? "Out of Stock" : `${product.stock} in stock`}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Details Section */}
              <div className="flex flex-col">
                <h1 className="text-3xl lg:text-4xl font-heading font-bold mb-4">{product.name}</h1>
                
                {/* Rating */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={i < 4 ? "text-amber-400 text-lg" : "text-gray-300 dark:text-gray-600 text-lg"}>★</span>
                    ))}
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">4.0 (42 reviews)</span>
                </div>

                <p className="text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">{product.description}</p>

                {/* Price */}
                <div className="mb-8">
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-bold text-amber-600 dark:text-amber-400">${product.price.toFixed(2)}</span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <>
                        <span className="text-lg text-gray-500 dark:text-gray-400 line-through">${product.originalPrice.toFixed(2)}</span>
                        <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                          Save ${(product.originalPrice - product.price).toFixed(2)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Variant Selector */}
                {variants.length > 0 && (
                  <div className="mb-8">
                    <label className="block text-sm font-semibold mb-3">Select Variant</label>
                    <div className="flex flex-wrap gap-2">
                      {variants.map((v) => (
                        <button
                          key={v}
                          onClick={() => setSelectedVariant(v)}
                          className={`px-4 py-2 rounded border-2 transition-all ${
                            selectedVariant === v
                              ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20"
                              : "border-gray-200 dark:border-gray-700 hover:border-amber-300"
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity and Add to Cart */}
                <div className="flex items-center gap-4 mb-8">
                  <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                    <button 
                      className="px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                    >
                      −
                    </button>
                    <span className="px-6 py-3 font-semibold min-w-16 text-center">{qty}</span>
                    <button 
                      className="px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      onClick={() => setQty((q) => q + 1)}
                      disabled={product.stock !== undefined && product.stock <= 0}
                    >
                      +
                    </button>
                  </div>

                  <button 
                    onClick={() => {
                      if (product.stock !== undefined && product.stock <= 0) {
                        toast.error("Out of stock");
                        return;
                      }
                      handleAdd();
                      toast.success(`Added ${qty} to cart`);
                    }} 
                    className="flex-1 btn-gold px-6 py-3 rounded flex items-center justify-center gap-2 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={product.stock !== undefined && product.stock <= 0}
                  >
                    <ShoppingCart size={20} />
                    Add to cart
                  </button>

                  <button 
                    onClick={() => {
                      isSaved ? removeWish(product.id) : addWish(product.id);
                      toast.success(isSaved ? "Removed from wishlist" : "Added to wishlist");
                    }} 
                    className="p-3 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <Heart className={`w-5 h-5 ${isSaved ? "fill-red-500 text-red-500" : "text-gray-600 dark:text-gray-400"}`} />
                  </button>
                </div>

                {/* Trust Badges */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-8 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <Truck className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-sm">Free Shipping</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">On orders over $50</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <RotateCcw className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-sm">30-Day Returns</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Hassle-free returns</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-sm">Secure Payment</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Protected checkout</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Product Details Tabs */}
            <div className="mt-16 border-t border-gray-200 dark:border-gray-700 pt-12">
              <div className="grid md:grid-cols-3 gap-12">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Product Details</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{product.description} Premium quality materials, expertly crafted for comfort and style. Perfect for everyday wear.</p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Care Instructions</h3>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                    <li>• Machine wash cold with like colors</li>
                    <li>• Use mild detergent</li>
                    <li>• Tumble dry on low heat</li>
                    <li>• Iron on low if needed</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Shipping Info</h3>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                    <li>• Free shipping on orders $50+</li>
                    <li>• Processing: 1-2 business days</li>
                    <li>• Delivery: 5-7 business days</li>
                    <li>• International available</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Reviews Section */}
            <div className="mt-16 border-t border-gray-200 dark:border-gray-700 pt-12">
              <h2 className="text-2xl font-semibold mb-8">Customer Reviews</h2>
              
              {reviews.length === 0 ? (
                <p className="text-gray-600 dark:text-gray-400">No reviews yet. Be the first to review this product!</p>
              ) : (
                <div className="space-y-6">
                  {reviews.map((r) => (
                    <div key={r.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold">{r.author}</p>
                          <div className="flex gap-1 mt-1">
                            {[...Array(5)].map((_, i) => (
                              <span key={i} className={i < r.rating ? "text-amber-400" : "text-gray-300 dark:text-gray-600"}>★</span>
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">2 weeks ago</p>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-3">{r.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Related Products */}
            {related.length > 0 && (
              <div className="mt-16 border-t border-gray-200 dark:border-gray-700 pt-12">
                <h2 className="text-2xl font-semibold mb-8">You Might Also Like</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {related.map((r) => (
                    <Link key={r.id} to={`/product/${r.id}`} className="group">
                      <div className="relative bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden aspect-square mb-4 flex items-center justify-center">
                        <img src={publicUrl(r.image || "/placeholder.svg")} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        {r.badge && (
                          <div className={`absolute top-3 left-3 px-2 py-1 rounded text-white text-xs font-bold ${
                            r.badge === "sale" ? "bg-red-500" :
                            r.badge === "new" ? "bg-blue-500" :
                            "bg-purple-500"
                          }`}>
                            {r.badgeText || r.badge.toUpperCase()}
                          </div>
                        )}
                      </div>
                      <p className="font-semibold text-sm group-hover:text-amber-600 transition-colors">{r.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">${r.price.toFixed(2)}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        </main>
      </Layout>
    </>
  );
};

export default Product;
