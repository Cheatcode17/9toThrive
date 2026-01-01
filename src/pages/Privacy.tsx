import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";

const Privacy = () => {
  return (
    <>
      <Helmet>
        <title>Privacy Policy — 9 to Thrive</title>
        <meta name="description" content="Privacy policy." />
      </Helmet>

      <Layout>
        <main className="min-h-screen">
          <section className="container py-24">
            <h1 className="text-3xl font-heading font-bold mb-6">Privacy Policy</h1>
            <p className="text-muted-foreground">We respect your privacy. This is a sample privacy policy for local development.</p>
            <ul className="list-disc list-inside mt-4 text-muted-foreground">
              <li>We do not sell personal data.</li>
              <li>Data used for order processing is retained as required.</li>
              <li>Please contact us for data deletion requests.</li>
            </ul>
          </section>
        </main>
      </Layout>
    </>
  );
};

export default Privacy;
