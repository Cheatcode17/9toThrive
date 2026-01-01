import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { publicUrl } from "@/lib/utils";

const collections = [
  {
    id: "boardroom",
    title: "Boardroom Ready",
    subtitle: "Power Suits & Blazers",
    description: "Command attention with our executive collection of sophisticated suits and blazers",
    image: "/placeholder.svg",
    category: "Blazers",
    itemCount: 24,
  },
  {
    id: "casual",
    title: "Casual Elegance",
    subtitle: "Business Casual Essentials",
    description: "Perfect for relaxed office environments without compromising on style",
    image: "/placeholder.svg",
    category: "Casual",
    itemCount: 18,
  },
  {
    id: "evening",
    title: "After Hours",
    subtitle: "Evening & Formal",
    description: "Seamless transition from day to evening with our versatile collection",
    image: "/placeholder.svg",
    category: "Formal",
    itemCount: 15,
  },
  {
    id: "accessories",
    title: "Complete the Look",
    subtitle: "Accessories & Details",
    description: "Elevate your outfit with carefully curated accessories and finishing touches",
    image: "/placeholder.svg",
    category: "Accessories",
    itemCount: 32,
  },
];

const Collections = () => {
  return (
    <div>
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs font-medium tracking-[0.3em] text-amber-600 dark:text-amber-400 uppercase">
          Signature Collections
        </span>
        <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mt-4">
          Dress for Every <span className="text-amber-600 dark:text-amber-400">Moment</span>
        </h2>
        <p className="mt-4 text-gray-600 dark:text-gray-400">
          Explore our curated collections designed for every occasion
        </p>
      </div>

      {/* Collections Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {collections.map((collection) => (
          <Link
            key={collection.id}
            to={`/shop?category=${collection.category}`}
            className="group relative overflow-hidden rounded-2xl aspect-[4/3] md:aspect-[3/2]"
          >
            {/* Background Image */}
            <img
              src={publicUrl(collection.image || "/placeholder.svg")}
              alt={collection.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
            
            {/* Badge */}
            <div className="absolute top-4 right-4 bg-amber-500 text-black px-3 py-1 rounded-full text-xs font-bold">
              {collection.itemCount} items
            </div>
            
            {/* Content */}
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
              <span className="text-amber-400 text-xs md:text-sm font-bold tracking-wider uppercase">
                {collection.subtitle}
              </span>
              <h3 className="font-heading text-2xl md:text-3xl font-bold mt-3 text-white">
                {collection.title}
              </h3>
              <p className="text-white/80 mt-3 max-w-sm text-sm">
                {collection.description}
              </p>
              <div className="flex items-center gap-2 mt-4 text-amber-400 font-semibold text-sm group-hover:gap-3 transition-all">
                Explore Collection
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Collection Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 pt-12 border-t border-gray-200 dark:border-gray-700">
        {[
          { label: "Collections", value: "4" },
          { label: "Total Items", value: "500+" },
          { label: "New Arrivals", value: "89" },
          { label: "Bestsellers", value: "156" },
        ].map((stat, i) => (
          <div key={i} className="text-center">
            <div className="text-3xl font-bold text-amber-600 dark:text-amber-400">{stat.value}</div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Collections;