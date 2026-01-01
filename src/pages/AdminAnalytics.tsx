import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { TrendingUp, Package, Star, ShoppingCart } from "lucide-react";
import { InventoryDashboard } from "@/components/InventoryDashboard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const AdminAnalytics = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "price" | "stock" | "rating">("name");

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/admin/products/analytics`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch analytics");
      const data = await res.json();
      setAnalytics(data.analytics || []);
      setError("");
    } catch (e: any) {
      setError(e.message);
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const sortedData = [...analytics].sort((a, b) => {
    switch (sortBy) {
      case "price":
        return b.price - a.price;
      case "stock":
        return b.stock - a.stock;
      case "rating":
        return b.avgRating - a.avgRating;
      default:
        return a.name.localeCompare(b.name);
    }
  });

  const totalProducts = analytics.length;
  const totalStock = analytics.reduce((sum, p) => sum + p.stock, 0);
  const avgRating = analytics.length > 0 
    ? (analytics.reduce((sum, p) => sum + p.avgRating, 0) / analytics.length).toFixed(2)
    : 0;
  const totalReviews = analytics.reduce((sum, p) => sum + p.reviewCount, 0);

  // Data for stock chart
  const stockData = sortedData.slice(0, 10).map(p => ({
    name: p.name.substring(0, 15),
    stock: p.stock,
  }));

  // Data for rating chart
  const ratingData = sortedData
    .filter(p => p.reviewCount > 0)
    .slice(0, 10)
    .map(p => ({
      name: p.name.substring(0, 15),
      rating: p.avgRating,
      reviews: p.reviewCount,
    }));

  if (!user) {
    return (
      <Layout>
        <main className="min-h-screen flex items-center justify-center">
          <p className="text-lg text-muted-foreground">Please sign in to access admin panel.</p>
        </main>
      </Layout>
    );
  }

  return (
    <>
      <Helmet>
        <title>Admin - Product Analytics — 9 to Thrive</title>
        <meta name="description" content="View product performance and analytics." />
      </Helmet>

      <Layout>
        <main className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
          <div className="container max-w-6xl">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-heading font-bold">Admin Dashboard</h1>
              <button
                onClick={() => navigate("/admin/products")}
                className="px-4 py-2 bg-amber-500 text-white rounded hover:bg-amber-600"
              >
                Manage Products
              </button>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900 text-red-800 dark:text-red-200 rounded">
                {error}
              </div>
            )}

            {loading ? (
              <div className="text-center py-12">Loading...</div>
            ) : (
              <Tabs defaultValue="analytics" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="analytics">Product Analytics</TabsTrigger>
                  <TabsTrigger value="inventory">Inventory Management</TabsTrigger>
                </TabsList>

                {/* Analytics Tab */}
                <TabsContent value="analytics" className="space-y-6 mt-6">

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                        <Package className="text-blue-600 dark:text-blue-300" size={24} />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total Products</p>
                        <p className="text-2xl font-bold">{totalProducts}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                        <ShoppingCart className="text-green-600 dark:text-green-300" size={24} />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total Stock</p>
                        <p className="text-2xl font-bold">{totalStock}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                        <Star className="text-yellow-600 dark:text-yellow-300" size={24} />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Avg Rating</p>
                        <p className="text-2xl font-bold">{avgRating}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                        <TrendingUp className="text-purple-600 dark:text-purple-300" size={24} />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total Reviews</p>
                        <p className="text-2xl font-bold">{totalReviews}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                  {/* Stock Levels Chart */}
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h2 className="text-lg font-semibold mb-4">Top 10 Products by Stock</h2>
                    {stockData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={stockData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="stock" fill="#3b82f6" />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-center text-muted-foreground py-8">No stock data available</p>
                    )}
                  </div>

                  {/* Ratings Chart */}
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h2 className="text-lg font-semibold mb-4">Top 10 Products by Rating</h2>
                    {ratingData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={ratingData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                          <YAxis domain={[0, 5]} />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="rating" stroke="#fbbf24" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-center text-muted-foreground py-8">No rating data available</p>
                    )}
                  </div>
                </div>

                {/* Products Table */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold">All Products Details</h2>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="border border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded px-3 py-2 text-sm font-medium cursor-pointer hover:border-gray-400 dark:hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      >
                        <option value="name">Sort by Name</option>
                        <option value="price">Sort by Price</option>
                        <option value="stock">Sort by Stock</option>
                        <option value="rating">Sort by Rating</option>
                      </select>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-100 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                        <tr>
                          <th className="px-6 py-3 text-left font-semibold">Product Name</th>
                          <th className="px-6 py-3 text-left font-semibold">Category</th>
                          <th className="px-6 py-3 text-right font-semibold">Price</th>
                          <th className="px-6 py-3 text-center font-semibold">Stock</th>
                          <th className="px-6 py-3 text-center font-semibold">Reviews</th>
                          <th className="px-6 py-3 text-center font-semibold">Avg Rating</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortedData.map(product => (
                          <tr key={product.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="px-6 py-4 font-medium">{product.name}</td>
                            <td className="px-6 py-4 text-sm">{product.category}</td>
                            <td className="px-6 py-4 text-right">${Number(product.price).toFixed(2)}</td>
                            <td className="px-6 py-4 text-center">
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                product.stock > 10 
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                  : product.stock > 0 
                                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                              }`}>
                                {product.stock}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-center">{product.reviewCount}</td>
                            <td className="px-6 py-4 text-center">
                              {product.reviewCount > 0 ? (
                                <span className="flex items-center justify-center gap-1">
                                  <Star size={14} className="text-yellow-500" />
                                  {Number(product.avgRating).toFixed(1)}
                                </span>
                              ) : (
                                <span className="text-muted-foreground">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                </TabsContent>

                {/* Inventory Tab */}
                <TabsContent value="inventory" className="space-y-6 mt-6">
                  <InventoryDashboard />
                </TabsContent>
              </Tabs>
            )}
          </div>
        </main>
      </Layout>
    </>
  );
};

export default AdminAnalytics;
