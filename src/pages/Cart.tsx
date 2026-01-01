import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import { useCart } from "@/context/CartContext";
import { Link } from "react-router-dom";
import { publicUrl } from "@/lib/utils";
import { Trash2, ShoppingBag } from "lucide-react";

const Cart = () => {
  const { items, updateQuantity, remove, clear, total } = useCart();

  return (
    <>
      <Helmet>
        <title>Cart — 9 to Thrive</title>
        <meta name="description" content="Your shopping cart." />
      </Helmet>

      <Layout>
        <main className="min-h-screen">
          <section className="container py-24">
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-12 tracking-tight">Shopping Cart</h1>
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <ShoppingBag className="h-16 w-16 text-muted-foreground/30 mb-4" />
                <p className="text-lg text-muted-foreground mb-6">Your cart is currently empty</p>
                <Link to="/shop" className="btn-gold px-8 py-3 rounded-lg font-semibold">
                  Continue Shopping
                </Link>
              </div>
            ) : (
              <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
                <div className="lg:col-span-2 space-y-4">
                  {items.map((it) => (
                    <div key={it.id} className="group glass rounded-xl p-6 border border-border/50 hover:border-accent/50 transition-all duration-300">
                      <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                        <div className="relative h-32 w-32 flex-shrink-0 overflow-hidden rounded-lg bg-secondary/50">
                          <img src={publicUrl(it.image || "/placeholder.svg")} alt={it.name} className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300" />
                        </div>
                        <div className="flex-1 flex flex-col">
                          <Link to={`/product/${it.id}`} className="font-bold text-lg hover:text-accent transition-colors">
                            {it.name}
                          </Link>
                          <p className="text-accent font-semibold mt-1">${it.price.toFixed(2)} each</p>
                          
                          <div className="mt-auto flex items-center justify-between">
                            <div className="inline-flex items-center gap-2 bg-secondary/50 rounded-lg p-1 border border-border/50">
                              <button
                                onClick={() => updateQuantity(it.id, Math.max(0, it.quantity - 1))}
                                className="px-3 py-2 font-bold hover:bg-accent hover:text-accent-foreground rounded transition-colors"
                                aria-label={`Decrease quantity for ${it.name}`}
                              >
                                −
                              </button>
                              <span className="px-4 font-semibold text-center w-12">{it.quantity}</span>
                              <button
                                onClick={() => updateQuantity(it.id, it.quantity + 1)}
                                className="px-3 py-2 font-bold hover:bg-accent hover:text-accent-foreground rounded transition-colors"
                                aria-label={`Increase quantity for ${it.name}`}
                              >
                                +
                              </button>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-muted-foreground">Subtotal</p>
                              <p className="text-2xl font-bold text-accent">${(it.price * it.quantity).toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-border/50 flex justify-end">
                        <button 
                          onClick={() => remove(it.id)} 
                          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg border border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-1">
                  <div className="glass rounded-xl p-8 border border-border/50 sticky top-24 h-fit">
                    <h2 className="text-2xl font-bold mb-6">Order Summary</h2>
                    
                    <div className="space-y-4 mb-6 pb-6 border-b border-border/50">
                      <div className="flex justify-between text-muted-foreground">
                        <span>Subtotal</span>
                        <span>${total().toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Shipping</span>
                        <span className="text-accent font-semibold">FREE</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Tax</span>
                        <span>Calculated at checkout</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center mb-6">
                      <span className="text-lg font-bold">Total</span>
                      <span className="text-3xl font-bold text-accent">${total().toFixed(2)}</span>
                    </div>

                    <div className="space-y-3">
                      <Link 
                        to="/checkout" 
                        className="w-full block text-center btn-gold px-6 py-3 rounded-lg font-bold text-base transition-all duration-300 hover:shadow-lg"
                      >
                        Proceed to Checkout
                      </Link>
                      <Link 
                        to="/shop" 
                        className="w-full block text-center px-6 py-3 rounded-lg font-bold border-2 border-foreground/20 hover:bg-secondary transition-all duration-300"
                      >
                        Continue Shopping
                      </Link>
                      <button 
                        onClick={() => clear()} 
                        className="w-full px-6 py-3 rounded-lg font-semibold text-muted-foreground hover:bg-secondary transition-all duration-300"
                      >
                        Clear Cart
                      </button>
                    </div>

                    <p className="text-xs text-muted-foreground text-center mt-4">
                      🎁 Free shipping on orders over $100
                    </p>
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

export default Cart;
