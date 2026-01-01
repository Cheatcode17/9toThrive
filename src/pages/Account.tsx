import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import { useState, useMemo, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";

const Account = () => {
  const { user, login, register, logout } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);

  // Redirect to home if user is already logged in
  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => navigate("/"), 1500);
      return () => clearTimeout(timer);
    }
  }, [user, navigate]);

  const userOrders = useMemo(() => {
    try {
      const raw = localStorage.getItem("mock_users_v1");
      const users = raw ? (JSON.parse(raw) as any[]) : [];
      const userData = users.find((u) => u.email === user?.email);
      return userData?.orders ?? [];
    } catch {
      return [];
    }
  }, [user]);

  const handleSignIn = async (e: any) => {
    e.preventDefault();
    try {
      await login(email, password);
      setMessage("Signed in (mock)");
    } catch (err: any) {
      setMessage(err.message || "Sign in failed");
    }
  };

  const handleRegister = async (e: any) => {
    e.preventDefault();
    try {
      await register(name, email, password);
      setMessage("Registered and signed in (mock)");
    } catch (err: any) {
      setMessage(err.message || "Registration failed");
    }
  };

  return (
    <>
      <Helmet>
        <title>Account — 9 to Thrive</title>
        <meta name="description" content="Your account and orders." />
      </Helmet>

      <Layout>
        <main className="min-h-screen flex items-center justify-center">
          <section className="w-full max-w-md p-6 border rounded-lg shadow-lg bg-white mx-4">
            <h1 className="text-3xl font-heading font-bold mb-6 text-center">Account</h1>

            {!user ? (
              <div>
                <div className="flex gap-2 mb-6 justify-center">
                  <button
                    onClick={() => setMode("signin")}
                    className={`px-4 py-2 rounded ${mode === "signin" ? "bg-amber-400 text-white shadow" : "border bg-white text-foreground"}`}>
                    Sign in
                  </button>
                  <button
                    onClick={() => setMode("register")}
                    className={`px-4 py-2 rounded ${mode === "register" ? "bg-amber-400 text-white shadow" : "border bg-white text-foreground"}`}>
                    Register
                  </button>
                </div>

                <div className="border p-4 rounded-md mt-4">
                  {mode === "signin" ? (
                    <form onSubmit={handleSignIn} className="space-y-4">
                      <div>
                        <label className="block text-sm mb-1">Email</label>
                        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input w-full border rounded px-3 py-2" />
                      </div>
                      <div>
                        <label className="block text-sm mb-1">Password</label>
                        <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input w-full border rounded px-3 py-2" />
                      </div>
                      <div className="flex justify-center">
                        <button className="btn-gold px-4 py-2 rounded">Sign in</button>
                      </div>
                    </form>
                  ) : (
                    <form onSubmit={handleRegister} className="space-y-4">
                      <div>
                        <label className="block text-sm mb-1">Full name</label>
                        <input required value={name} onChange={(e) => setName(e.target.value)} className="input w-full border rounded px-3 py-2" />
                      </div>
                      <div>
                        <label className="block text-sm mb-1">Email</label>
                        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input w-full border rounded px-3 py-2" />
                      </div>
                      <div>
                        <label className="block text-sm mb-1">Password</label>
                        <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input w-full border rounded px-3 py-2" />
                      </div>
                      <div className="flex justify-center">
                        <button className="btn-gold px-4 py-2 rounded">Register</button>
                      </div>
                    </form>
                  )}

                  {message && <div className="mt-4 p-2 rounded text-sm bg-amber-50 text-amber-800">{message}</div>}
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-center">
                <div>
                  <div className="font-semibold">Signed in as</div>
                  <div className="text-sm text-muted-foreground">{user.name} — {user.email}</div>
                </div>

                <div>
                  <button onClick={() => { logout(); setMessage("Signed out"); }} className="btn-outline-premium px-3 py-1 rounded">Sign out</button>
                </div>

                <div>
                  <h2 className="font-semibold mt-4">Order history</h2>
                  {userOrders.length === 0 ? (
                    <p className="text-sm text-muted-foreground mt-2">No orders yet.</p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {userOrders.map((order: any) => (
                        <div key={order.orderId} className="border rounded p-3 cursor-pointer hover:bg-gray-50" onClick={() => setSelectedOrder(selectedOrder === order.orderId ? null : order.orderId)}>
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium">Order #{order.orderId}</div>
                              <div className="text-xs text-muted-foreground">{new Date(order.date).toLocaleDateString()}</div>
                            </div>
                            <div className="font-bold">${order.total.toFixed(2)}</div>
                          </div>
                          {selectedOrder === order.orderId && (
                            <div className="mt-3 pt-3 border-t space-y-2">
                              {order.items.map((item: any) => (
                                <div key={item.id} className="text-xs flex items-center justify-between">
                                  <div>{item.name} x {item.quantity}</div>
                                  <div>${(item.price * item.quantity).toFixed(2)}</div>
                                </div>
                              ))}
                              <div className="mt-2 pt-2 border-t font-semibold text-sm">Total: ${order.total.toFixed(2)}</div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </main>
      </Layout>
    </>
  );
};

export default Account;
