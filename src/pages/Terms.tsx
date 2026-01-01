import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";

const Terms = () => {
  return (
    <>
      <Helmet>
        <title>Terms & Conditions — 9 to Thrive</title>
        <meta name="description" content="Terms and conditions." />
      </Helmet>

      <Layout>
        <main className="min-h-screen">
          <section className="container py-24">
            <h1 className="text-3xl font-heading font-bold mb-6">Terms & Conditions</h1>
            <p className="text-muted-foreground">By using this site you agree to our terms. These are sample terms for development.</p>
            <ol className="list-decimal list-inside mt-4 text-muted-foreground">
              <li>All sales are subject to stock availability.</li>
              <li>Prices are shown in USD and may change without notice.</li>
              <li>We reserve the right to modify these terms.</li>
            </ol>
          </section>
        </main>
      </Layout>
    </>
  );
};

export default Terms;
