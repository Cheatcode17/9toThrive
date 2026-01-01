import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";

const About = () => {
  return (
    <>
      <Helmet>
        <title>About — 9 to Thrive</title>
        <meta name="description" content="About 9 to Thrive - our mission and story." />
      </Helmet>

      <Layout>
        <main className="min-h-screen">
          <section className="container py-24">
            <h1 className="text-3xl font-heading font-bold mb-4">About Us</h1>
            <p className="text-muted-foreground">9 to Thrive crafts premium corporate wear for confident professionals.</p>
          </section>
        </main>
      </Layout>
    </>
  );
};

export default About;
