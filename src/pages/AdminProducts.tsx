import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Plus, Edit2, Trash2, BarChart3 } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const AdminProducts = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    originalPrice: "",
    description: "",
    category: "Uncategorized",
    stock: "",
    variants: "",
    image: "/placeholder.svg",
    badge: "",
    badgeText: "",
  });

  // Fetch products on mount
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/admin/products`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch products");
      const data = await res.json();
      setProducts(data.products || []);
      setError("");
    } catch (e: any) {
      setError(e.message);
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch(`${API_BASE}/api/admin/upload-image`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: fd,
      });
      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();
      setFormData(prev => ({ ...prev, image: data.url }));
      toast.success('Image uploaded');
    } catch (err: any) {
      console.error('Upload error', err);
      toast.error(err.message || 'Upload failed');
    }
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
        stock: Number(formData.stock),
        variants: formData.variants ? formData.variants.split(",").map(v => v.trim()) : [],
      };

      const method = editingId ? "PUT" : "POST";
      const url = editingId ? `${API_BASE}/api/admin/products/${editingId}` : `${API_BASE}/api/admin/products`;

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save product");
      const data = await res.json();
      
      if (editingId) {
        setProducts(products.map(p => p.id === editingId ? data.product : p));
      } else {
        setProducts([...products, data.product]);
      }
      
      resetForm();
      setError("");
    } catch (e: any) {
      setError(e.message);
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    try {
      const res = await fetch(`${API_BASE}/api/admin/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete product");
      setProducts(products.filter(p => p.id !== id));
      setError("");
    } catch (e: any) {
      setError(e.message);
      console.error(e);
    }
  };

  const handleEdit = (product: any) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : "",
      description: product.description,
      category: product.category,
      stock: String(product.stock),
      variants: product.variants ? product.variants.join(", ") : "",
      image: product.image || "/placeholder.svg",
      badge: product.badge || "",
      badgeText: product.badgeText || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      name: "",
      price: "",
      originalPrice: "",
      description: "",
      category: "Uncategorized",
      stock: "",
      variants: "",
      image: "/placeholder.svg",
      badge: "",
      badgeText: "",
    });
  };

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
        <title>Admin - Manage Products — 9 to Thrive</title>
        <meta name="description" content="Manage products and inventory." />
      </Helmet>

      <Layout>
        <main className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
          <div className="container max-w-6xl">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-heading font-bold">Product Management</h1>
              <button
                onClick={() => navigate("/admin/analytics")}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
              >
                <BarChart3 size={18} /> Analytics
              </button>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900 text-red-800 dark:text-red-200 rounded">
                {error}
              </div>
            )}

            {/* Form Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 mb-12">
              <h2 className="text-2xl font-semibold mb-6">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="input w-full border rounded px-3 py-2"
                    placeholder="e.g., Premium Blazer"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Price ($) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    step="0.01"
                    className="input w-full border rounded px-3 py-2"
                    placeholder="99.99"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Original Price ($)</label>
                  <input
                    type="number"
                    name="originalPrice"
                    value={formData.originalPrice}
                    onChange={handleInputChange}
                    step="0.01"
                    className="input w-full border rounded px-3 py-2"
                    placeholder="129.99 (optional)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="input w-full border rounded px-3 py-2"
                    placeholder="e.g., Suits, Skirts"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Stock Quantity *</label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleInputChange}
                    required
                    className="input w-full border rounded px-3 py-2"
                    placeholder="10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Image URL</label>
                  <input
                    type="text"
                    name="image"
                    value={formData.image}
                    onChange={handleInputChange}
                    className="input w-full border rounded px-3 py-2"
                    placeholder="/placeholder.svg"
                  />
                  <div className="mt-2 flex items-center gap-2">
                    <input type="file" accept="image/*" onChange={handleFileChange} />
                    <span className="text-xs text-muted-foreground">Or paste an image URL above</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Variants (comma-separated)</label>
                  <input
                    type="text"
                    name="variants"
                    value={formData.variants}
                    onChange={handleInputChange}
                    className="input w-full border rounded px-3 py-2"
                    placeholder="e.g., Black, Navy, Red"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Badge</label>
                  <input
                    type="text"
                    name="badge"
                    value={formData.badge}
                    onChange={handleInputChange}
                    className="input w-full border rounded px-3 py-2"
                    placeholder="e.g., sale, new, popular"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="input w-full border rounded px-3 py-2 h-24"
                    placeholder="Product description"
                  />
                </div>

                <div className="md:col-span-2 flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 btn-gold px-4 py-2 rounded hover:opacity-90"
                  >
                    {editingId ? "Update Product" : "Add Product"}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="flex-1 border border-gray-300 dark:border-gray-600 px-4 py-2 rounded hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Products Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
              <h2 className="text-2xl font-semibold p-6 border-b border-gray-200 dark:border-gray-700">
                All Products ({products.length})
              </h2>

              {loading ? (
                <div className="p-6 text-center">Loading products...</div>
              ) : products.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground">No products found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                      <tr>
                        <th className="px-6 py-3 text-left font-semibold">Name</th>
                        <th className="px-6 py-3 text-left font-semibold">Category</th>
                        <th className="px-6 py-3 text-right font-semibold">Price</th>
                        <th className="px-6 py-3 text-center font-semibold">Stock</th>
                        <th className="px-6 py-3 text-center font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map(product => (
                        <tr key={product.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                          <td className="px-6 py-4 font-medium">{product.name}</td>
                          <td className="px-6 py-4">{product.category}</td>
                          <td className="px-6 py-4 text-right">${Number(product.price).toFixed(2)}</td>
                          <td className="px-6 py-4 text-center">
                            <span className={`px-3 py-1 rounded text-xs font-semibold ${
                              product.stock > 10 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                : product.stock > 0 
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}>
                              {product.stock}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center flex gap-2 justify-center">
                            <button
                              onClick={() => handleEdit(product)}
                              className="p-2 rounded bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800"
                              title="Edit"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(product.id)}
                              className="p-2 rounded bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </main>
      </Layout>
    </>
  );
};

export default AdminProducts;
