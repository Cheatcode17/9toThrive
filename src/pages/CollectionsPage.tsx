import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import Collections from "@/components/Collections";
import { Link } from "react-router-dom";

const CollectionsPage = () => {
  return (
    <>
      <Helmet>
        <title>Collections — 9 to Thrive</title>
        <meta name="description" content="Explore curated collections from 9 to Thrive." />
      </Helmet>

      <Layout>
        <main className="min-h-screen">
          <section className="container py-12">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-sm mb-8 text-gray-600 dark:text-gray-400">
              <Link to="/" className="hover:text-amber-600">Home</Link>
              <span>/</span>
              <span className="text-gray-900 dark:text-gray-100">Collections</span>
            </div>

            <h1 className="text-4xl font-heading font-bold mb-2">Collections</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-12">Curated selections for every style and occasion</p>

            <Collections />
          </section>
        </main>
      </Layout>
    </>
  );
};

export default CollectionsPage;
