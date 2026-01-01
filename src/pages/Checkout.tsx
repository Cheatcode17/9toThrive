import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, ShoppingBag, CreditCard } from "lucide-react";

const Checkout = () => {
  const { items, clear, total } = useCart();
  const { user, addOrder } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"shipping" | "payment" | "confirm">("shipping");
  const navigate = useNavigate();

  return (
    <>
      <Helmet>
        <title>Checkout — 9 to Thrive</title>
        <meta name="description" content="Checkout and payment." />
      </Helmet>

      <Layout>
        <main className="min-h-screen">
          <section className="container py-24">
            <h1 className="text-3xl font-heading font-bold mb-8">Checkout</h1>
            
            {/* Progress Steps */}
            <div className="mb-12">
              <div className="flex items-center justify-between max-w-md mx-auto sm:max-w-none">
                {/* Step 1: Shipping */}
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold mb-2 transition-all ${
                    step === "shipping" 
                      ? "bg-amber-400 text-black scale-110" 
                      : step === "payment" || step === "confirm"
                      ? "bg-green-600 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                  }`}>
                    {step === "payment" || step === "confirm" ? <CheckCircle2 size={20} /> : "1"}
                  </div>
                  <span className={`text-xs sm:text-sm font-medium ${step === "shipping" ? "text-amber-600 dark:text-amber-400" : "text-gray-600 dark:text-gray-400"}`}>Shipping</span>
                </div>

                {/* Line 1 */}
                <div className={`flex-1 h-0.5 mx-2 ${step === "payment" || step === "confirm" ? "bg-green-600" : "bg-gray-300 dark:bg-gray-700"}`}></div>

                {/* Step 2: Payment */}
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold mb-2 transition-all ${
                    step === "payment" 
                      ? "bg-amber-400 text-black scale-110"
                      : step === "confirm"
                      ? "bg-green-600 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                  }`}>
                    {step === "confirm" ? <CheckCircle2 size={20} /> : "2"}
                  </div>
                  <span className={`text-xs sm:text-sm font-medium ${step === "payment" ? "text-amber-600 dark:text-amber-400" : "text-gray-600 dark:text-gray-400"}`}>Payment</span>
                </div>

                {/* Line 2 */}
                <div className={`flex-1 h-0.5 mx-2 ${step === "confirm" ? "bg-green-600" : "bg-gray-300 dark:bg-gray-700"}`}></div>

                {/* Step 3: Confirm */}
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold mb-2 transition-all ${
                    step === "confirm" 
                      ? "bg-green-600 text-white scale-110"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                  }`}>
                    {step === "confirm" ? <CheckCircle2 size={20} /> : "3"}
                  </div>
                  <span className={`text-xs sm:text-sm font-medium ${step === "confirm" ? "text-green-600 dark:text-green-400" : "text-gray-600 dark:text-gray-400"}`}>Confirm</span>
                </div>
              </div>
            </div>

            {items.length === 0 ? (
              <p className="text-muted-foreground">Your cart is empty.</p>
            ) : (
              <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
                <div className="lg:col-span-2">
                  {/* Shipping Step */}
                  {step === "shipping" && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (name && email) setStep("payment");
                      }}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-3 mb-6">
                        <ShoppingBag className="text-amber-500" />
                        <h2 className="text-xl font-semibold">Shipping Information</h2>
                      </div>

                      <div>
                        <label className="block text-sm mb-2 font-medium">Full name *</label>
                        <input required className="input w-full" name="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" />
                      </div>
                      <div>
                        <label className="block text-sm mb-2 font-medium">Email *</label>
                        <input required type="email" className="input w-full" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" />
                      </div>
                      <div>
                        <label className="block text-sm mb-2 font-medium">Address *</label>
                        <input required className="input w-full" name="address" placeholder="123 Main Street" />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm mb-2 font-medium">City *</label>
                          <input required className="input w-full" name="city" placeholder="New York" />
                        </div>
                        <div>
                          <label className="block text-sm mb-2 font-medium">Zip *</label>
                          <input required className="input w-full" name="zip" placeholder="10001" />
                        </div>
                      </div>

                      <button type="submit" className="btn-gold px-6 py-2 rounded w-full">
                        Continue to Payment
                      </button>
                    </form>
                  )}

                  {/* Payment Step */}
                  {step === "payment" && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (cardNumber.replace(/\s+/g, "").length < 12) {
                          alert("Please enter a valid card number (mock).");
                          return;
                        }
                        setStep("confirm");
                      }}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-3 mb-6">
                        <CreditCard className="text-amber-500" />
                        <h2 className="text-xl font-semibold">Payment Method</h2>
                      </div>

                      <fieldset className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg space-y-4">
                        <legend className="text-sm font-semibold px-1">Credit Card</legend>
                        <div>
                          <label className="block text-sm mb-2 font-medium">Card number *</label>
                          <input
                            required
                            className="input w-full"
                            placeholder="4242 4242 4242 4242"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                          />
                          <p className="text-xs text-gray-500 mt-1">Test: 4242 4242 4242 4242</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="sm:col-span-2">
                            <label className="block text-sm mb-2 font-medium">Expiry *</label>
                            <input required className="input w-full" placeholder="MM/YY" value={expiry} onChange={(e) => setExpiry(e.target.value)} />
                          </div>
                          <div>
                            <label className="block text-sm mb-2 font-medium">CVC *</label>
                            <input required className="input w-full" placeholder="123" value={cvc} onChange={(e) => setCvc(e.target.value)} />
                          </div>
                        </div>
                      </fieldset>

                      <div className="flex gap-3">
                        <button type="button" onClick={() => setStep("shipping")} className="flex-1 border border-gray-300 dark:border-gray-600 px-6 py-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                          Back
                        </button>
                        <button type="submit" className="flex-1 btn-gold px-6 py-2 rounded">
                          Review Order
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Confirm Step */}
                  {step === "confirm" && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setProcessing(true);

                        setTimeout(() => {
                          const orderId = Date.now().toString(36);
                          const orderData = { orderId, items: items.slice(), total: total(), name, email, date: new Date().toISOString() };
                          if (user) addOrder(orderData);
                          clear();
                          setProcessing(false);
                          setSubmitted(true);
                          navigate("/order-confirmation", {
                            state: { orderId, items, total: total(), name, email },
                          });
                        }, 1200);
                      }}
                      className="space-y-6"
                    >
                      <div className="flex items-center gap-3 mb-6">
                        <CheckCircle2 className="text-green-600" />
                        <h2 className="text-xl font-semibold">Review Your Order</h2>
                      </div>

                      <div className="border-l-4 border-amber-400 bg-amber-50 dark:bg-amber-950 p-4 rounded">
                        <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">Shipping to:</p>
                        <p className="text-sm text-amber-800 dark:text-amber-300 mt-1">{name}<br/>{email}</p>
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-semibold">Order Summary</h3>
                        <div className="space-y-1 text-sm">
                          {items.map((item) => (
                            <div key={item.id} className="flex justify-between">
                              <span>{item.name} x {item.quantity}</span>
                              <span>${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                        <div className="border-t border-gray-200 dark:border-gray-700 pt-2 mt-2 flex justify-between font-bold">
                          <span>Total</span>
                          <span className="text-lg text-amber-600 dark:text-amber-400">${total().toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button type="button" onClick={() => setStep("payment")} className="flex-1 border border-gray-300 dark:border-gray-600 px-6 py-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                          Back
                        </button>
                        <button type="submit" disabled={processing} className="flex-1 btn-gold px-6 py-2 rounded disabled:opacity-50 disabled:cursor-not-allowed">
                          {processing ? "Processing…" : "Place Order"}
                        </button>
                      </div>

                        <div className="mt-4 space-y-3">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                setProcessing(true);
                                const api = await import('@/lib/api');
                                const itemsForPay = items.map(i => ({ productId: i.id, name: i.name, price: i.price, quantity: i.quantity }));
                                // Create order on the server so we have an externalId
                                const created = await api.createOrder(itemsForPay, total(), null, { name, email });
                                const order = created.order || created;
                                const ext = order.externalId || order.id || order.externalId;

                                // Initialize Paystack transaction (server returns reference)
                                const init = await api.createPaystackTransaction(email, total(), ext, { orderId: ext });
                                const data = init?.data || init;
                                const reference = data?.reference;

                                // Load Paystack inline script if needed
                                if (!window.PaystackPop) {
                                  await new Promise((resolve, reject) => {
                                    const s = document.createElement('script');
                                    s.src = 'https://js.paystack.co/v1/inline.js';
                                    s.onload = resolve;
                                    s.onerror = reject;
                                    document.head.appendChild(s);
                                  });
                                }

                                const publicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;
                                if (!publicKey) throw new Error('Paystack public key not set in VITE_PAYSTACK_PUBLIC_KEY');

                                // open inline widget
                                // @ts-ignore
                                window.PaystackPop.setup({
                                  key: publicKey,
                                  email: email || user?.email || 'customer@example.com',
                                  amount: Math.round(total() * 100),
                                  ref: reference || ext,
                                  metadata: { orderId: ext },
                                  callback: async (res) => {
                                    try {
                                      // verify with backend and then navigate to confirmation
                                      await api.verifyPaystackTransaction(res.reference);
                                      navigate(`/order-confirmation?orderId=${encodeURIComponent(ext)}`);
                                    } catch (err) {
                                      console.error('Verification failed', err);
                                      // still navigate to confirmation page which will attempt to load order
                                      navigate(`/order-confirmation?orderId=${encodeURIComponent(ext)}`);
                                    }
                                  },
                                  onClose: function () {
                                    console.log('Paystack popup closed');
                                  }
                                }).openIframe();
                              } catch (e) {
                                console.error('Paystack init error', e);
                                alert('Paystack checkout failed: ' + (e?.message || e));
                              } finally {
                                setProcessing(false);
                              }
                            }}
                            className="w-full bg-yellow-500 text-black px-4 py-3 rounded hover:bg-yellow-600"
                          >
                            Pay with Paystack
                          </button>
                        </div>
                    </form>
                  )}
                </div>

                {/* Order Summary Sidebar */}
                <div className="lg:col-span-1">
                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 sticky top-4 bg-gray-50 dark:bg-gray-900">
                    <h3 className="font-semibold mb-4">Order Summary</h3>
                    <div className="space-y-3 max-h-80 overflow-y-auto mb-4">
                      {items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-gray-600 dark:text-gray-400">Qty: {item.quantity}</p>
                          </div>
                          <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal</span>
                        <span>${total().toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Shipping</span>
                        <span className="text-green-600 dark:text-green-400">FREE</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-200 dark:border-gray-700">
                        <span>Total</span>
                        <span className="text-amber-600 dark:text-amber-400">${total().toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        </main>
      </Layout>
    </>
  );
};

export default Checkout;
