import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";

const Custom = () => {
  return (
    <>
      <Helmet>
        <title>Custom Tailoring — 9 to Thrive</title>
        <meta name="description" content="Custom tailoring services from 9 to Thrive." />
      </Helmet>

      <Layout>
        <main className="min-h-screen">
          <section className="container py-24">
            <h1 className="text-3xl font-heading font-bold mb-4">Custom</h1>
            <p className="text-muted-foreground">Custom design and tailoring information will be added here.</p>
          </section>
        </main>
      </Layout>
    </>
  );
};

export default Custom;
