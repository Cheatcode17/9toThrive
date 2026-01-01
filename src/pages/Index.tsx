import { Helmet } from "react-helmet-async";
import BrandMarquee from "@/components/BrandMarquee";
import Hero from "@/components/Hero";
import FeaturedProducts from "@/components/FeaturedProducts";
import Services from "@/components/Services";
import Collections from "@/components/Collections";
import Newsletter from "@/components/Newsletter";
import Layout from "@/components/Layout";

const Index = () => {
  return (
    <>
      <Helmet>
        <title>9 to Thrive | Premium Corporate Wear for Bold Women</title>
        <meta
          name="description"
          content="Discover custom fashion made for bold thriving women. From boardroom to brunch, every piece is designed to elevate your confidence and style. Shop premium corporate wear and custom tailoring."
        />
        <meta
          name="keywords"
          content="corporate wear, women fashion, blazers, custom tailoring, professional attire, business wear, Lagos fashion"
        />
        <link rel="canonical" href="https://9tothrive.com" />
      </Helmet>

      <Layout>
        <main className="min-h-screen">
          <div className="pt-16 md:pt-20">
            <BrandMarquee />
          </div>
          <Hero />
          <FeaturedProducts />
          <Services />
          <Collections />
          <Newsletter />
        </main>
      </Layout>
    </>
  );
};

export default Index;