import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, Package, CheckCircle, AlertCircle } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const OrderHistory = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate("/account");
      return;
    }
    fetchOrders();
  }, [user, token, navigate]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch orders");
      const data = await res.json();
      setOrders(data.orders || []);
      setError("");
    } catch (e: any) {
      setError(e.message);
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "paid":
        return <CheckCircle className="text-green-600" size={20} />;
      case "pending":
        return <Clock className="text-yellow-600" size={20} />;
      case "shipped":
        return <Package className="text-blue-600" size={20} />;
      default:
        return <AlertCircle className="text-gray-600" size={20} />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "shipped":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  return (
    <>
      <Helmet>
        <title>Order History — 9 to Thrive</title>
        <meta name="description" content="View your order history and track orders." />
      </Helmet>

      <Layout>
        <main className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
          <div className="container max-w-4xl">
            <div className="mb-8">
              <h1 className="text-3xl font-heading font-bold mb-2">Order History</h1>
              <p className="text-muted-foreground">View and track all your orders</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900 text-red-800 dark:text-red-200 rounded">
                {error}
              </div>
            )}

            {loading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Loading orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12 text-center">
                <Package size={48} className="mx-auto text-muted-foreground mb-4 opacity-50" />
                <p className="text-lg text-muted-foreground mb-6">No orders yet</p>
                <button
                  onClick={() => navigate("/shop")}
                  className="btn-gold px-6 py-2 rounded"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id || order.externalId}
                    className="bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition"
                  >
                    {/* Order Header */}
                    <div
                      className="p-6 cursor-pointer flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                      onClick={() =>
                        setExpandedOrder(
                          expandedOrder === order.id ? null : order.id
                        )
                      }
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-2">
                          <h3 className="font-semibold">
                            Order #{order.externalId || order.id}
                          </h3>
                          <span
                            className={`px-3 py-1 rounded text-xs font-semibold ${getStatusBadge(
                              order.status || "pending"
                            )}`}
                          >
                            {(order.status || "pending").toUpperCase()}
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground space-y-1">
                          <p>
                            Date:{" "}
                            {new Date(order.createdAt || order.date).toLocaleDateString()}
                          </p>
                          {order.paidAt && (
                            <p>
                              Paid:{" "}
                              {new Date(order.paidAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="flex items-center justify-end gap-2 mb-2">
                          {getStatusIcon(order.status || "pending")}
                          <p className="text-2xl font-bold">
                            ${Number(order.total).toFixed(2)}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {order.items ? order.items.length : 0} items
                        </p>
                      </div>
                    </div>

                    {/* Expanded Order Details */}
                    {expandedOrder === order.id && (
                      <div className="border-t border-gray-200 dark:border-gray-700 p-6 bg-gray-50 dark:bg-gray-900">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                          <div>
                            <h4 className="font-semibold mb-3">Shipping To</h4>
                            <p className="text-sm">
                              {order.contact?.name || order.name || "N/A"}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {order.contact?.email || order.email || "N/A"}
                            </p>
                            {order.shipping && (
                              <p className="text-sm text-muted-foreground mt-2">
                                {order.shipping.address || ""}
                                {order.shipping.city && `, ${order.shipping.city}`}
                                {order.shipping.zip && ` ${order.shipping.zip}`}
                              </p>
                            )}
                          </div>

                          <div>
                            <h4 className="font-semibold mb-3">Order Summary</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span>Subtotal:</span>
                                <span>${Number(order.total).toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Shipping:</span>
                                <span className="text-green-600">FREE</span>
                              </div>
                              <div className="border-t border-gray-300 dark:border-gray-600 pt-2 mt-2 flex justify-between font-semibold">
                                <span>Total:</span>
                                <span>${Number(order.total).toFixed(2)}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold mb-3">Items</h4>
                          <div className="space-y-3">
                            {order.items && order.items.length > 0 ? (
                              order.items.map((item: any, idx: number) => (
                                <div
                                  key={idx}
                                  className="flex justify-between items-start p-3 bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700"
                                >
                                  <div className="flex-1">
                                    <p className="font-medium">{item.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                      Qty: {item.quantity}
                                    </p>
                                  </div>
                                  <p className="font-semibold">
                                    ${(item.price * item.quantity).toFixed(2)}
                                  </p>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-muted-foreground">
                                No items in this order
                              </p>
                            )}
                          </div>
                        </div>

                        {order.paymentMethod && (
                          <div className="mt-6 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded text-sm">
                            <p className="font-medium">
                              Payment Method: {order.paymentMethod}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </Layout>
    </>
  );
};

export default OrderHistory;
