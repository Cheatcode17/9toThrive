import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import { useLocation, Link, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { publicUrl } from "@/lib/utils";
import { fetchOrderByExternalId } from "@/lib/api";

const OrderConfirmation = () => {
  const { state } = useLocation() as any;
  const [searchParams] = useSearchParams();
  const queryOrderId = searchParams.get('orderId');
  const orderId = state?.orderId || queryOrderId;
  const [items, setItems] = useState(state?.items ?? []);
  const [total, setTotal] = useState(state?.total ?? 0);
  const [name, setName] = useState(state?.name ?? "");

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!orderId) return;
      try {
        const res = await fetchOrderByExternalId(orderId);
        const o = res.order || res;
        if (!mounted) return;
        // Try to parse items (DB stores JSON string)
        let parsed = [];
        try {
          parsed = typeof o.items === 'string' ? JSON.parse(o.items) : o.items;
        } catch { parsed = o.items || []; }
        setItems(parsed || []);
        setTotal(Number(o.total || 0));
        setName(o.name || o.contact?.name || '');
      } catch (e) {
        console.error('Failed to load order by externalId', e);
      }
    }
    load();
    return () => { mounted = false; };
  }, [orderId]);

  return (
    <>
      <Helmet>
        <title>Order Confirmation — 9 to Thrive</title>
      </Helmet>

      <Layout>
        <main className="min-h-screen">
          <section className="container py-24">
            <h1 className="text-3xl font-heading font-bold mb-6">Order Confirmation</h1>

            {orderId ? (
              <div className="space-y-4">
                <p className="text-lg">Thank you{ name ? `, ${name}` : "" } — your order has been placed.</p>
                <p className="text-muted-foreground">Order ID: <span className="font-mono">{orderId}</span></p>

                <div className="mt-4">
                  <h2 className="font-semibold">Summary</h2>
                  <ul className="mt-2 space-y-2">
                    {items.map((it: any) => (
                      <li key={it.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img src={publicUrl(it.image || "/placeholder.svg")} alt={it.name} className="w-12 h-12 object-contain" />
                          <div>
                            <div className="font-medium">{it.name}</div>
                            <div className="text-sm text-muted-foreground">Qty: {it.quantity}</div>
                          </div>
                        </div>
                        <div>${(it.price * it.quantity).toFixed(2)}</div>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-muted-foreground">Total</div>
                    <div className="font-bold">${total.toFixed(2)}</div>
                  </div>
                </div>

                <div className="mt-6">
                  <Link to="/shop" className="btn-gold px-4 py-2 rounded">Continue shopping</Link>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-muted-foreground">No recent order found.</p>
                <Link to="/shop" className="btn-gold px-4 py-2 rounded mt-4 inline-block">Go to shop</Link>
              </div>
            )}
          </section>
        </main>
      </Layout>
    </>
  );
};

export default OrderConfirmation;
