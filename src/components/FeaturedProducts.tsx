import { ShoppingBag, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import productBlazer from "@/assets/product-blazer.jpg";
import productSkirt from "@/assets/product-skirt.jpg";
import productBlouse from "@/assets/product-blouse.jpg";

const products = [
  {
    id: 1,
    name: "Executive Blazer",
    price: "₦85,000",
    image: productBlazer,
    category: "Blazers",
    isNew: true,
  },
  {
    id: 2,
    name: "Classic Pencil Skirt",
    price: "₦45,000",
    image: productSkirt,
    category: "Skirts",
    isNew: false,
  },
  {
    id: 3,
    name: "Silk Formal Blouse",
    price: "₦38,000",
    image: productBlouse,
    category: "Tops",
    isNew: true,
  },
];

const FeaturedProducts = () => {
  return (
    <section id="shop" className="section-padding bg-secondary/30">
      <div className="container mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <span className="text-xs md:text-sm font-medium tracking-[0.3em] text-accent uppercase">
            Featured Collection
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mt-4">
            Curated for <span className="text-gradient-gold">Excellence</span>
          </h2>
          <p className="text-muted-foreground mt-4">
            Discover our handpicked selection of premium corporate wear
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {products.map((product) => (
            <div
              key={product.id}
              className="group card-premium bg-card"
            >
              {/* Image Container */}
              <div className="relative overflow-hidden aspect-[3/4]">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Quick Actions */}
                <div className="absolute bottom-4 left-4 right-4 flex gap-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <Button variant="gold" className="flex-1 rounded-full h-10 text-sm">
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    Add to Bag
                  </Button>
                  <Button variant="secondary" size="icon" className="h-10 w-10 rounded-full bg-background/80 backdrop-blur-sm border border-border">
                    <Heart className="h-4 w-4" />
                  </Button>
                </div>

                {/* Badge */}
                {product.isNew && (
                  <div className="absolute top-4 left-4">
                    <span className="bg-accent text-accent-foreground text-xs font-semibold px-3 py-1 rounded-full">
                      New
                    </span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-4 md:p-6">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">
                  {product.category}
                </span>
                <h3 className="font-heading text-lg font-semibold mt-1">
                  {product.name}
                </h3>
                <p className="text-accent font-semibold mt-2">{product.price}</p>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <Button variant="outline-premium" className="h-12 px-10 rounded-full">
            View All Products
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;