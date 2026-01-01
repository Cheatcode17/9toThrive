import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";

const FAQ = () => {
  return (
    <>
      <Helmet>
        <title>FAQ — 9 to Thrive</title>
        <meta name="description" content="Frequently asked questions." />
      </Helmet>

      <Layout>
        <main className="min-h-screen">
          <section className="container py-24">
            <h1 className="text-3xl font-heading font-bold mb-6">FAQ</h1>
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold">What is your return policy?</h3>
                <p className="text-muted-foreground">You can return items within 14 days in original condition.</p>
              </div>
              <div>
                <h3 className="font-semibold">Do you offer custom tailoring?</h3>
                <p className="text-muted-foreground">Yes — visit our Custom page to learn more.</p>
              </div>
              <div>
                <h3 className="font-semibold">How long is shipping?</h3>
                <p className="text-muted-foreground">Local shipping typically takes 3–7 business days.</p>
              </div>
            </div>
          </section>
        </main>
      </Layout>
    </>
  );
};

export default FAQ;
