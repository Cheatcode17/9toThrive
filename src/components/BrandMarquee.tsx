const BrandMarquee = () => {
  // International fashion brands
  const brands = [
    "GUCCI",
    "PRADA",
    "VERSACE",
    "BALENCIAGA",
    "CHANEL",
    "DIOR",
    "LOUIS VUITTON",
    "BURBERRY",
    "FENDI",
    "GIVENCHY",
    "HERMÈS",
    "VALENTINO",
  ];

  return (
    <div className="bg-primary py-3 overflow-hidden">
      <div className="flex animate-marquee whitespace-nowrap">
        {/* First set of brands */}
        {brands.map((brand, index) => (
          <div
            key={`first-${index}`}
            className="flex items-center mx-8 md:mx-12"
          >
            <span className="text-primary-foreground/70 text-xs md:text-sm font-medium tracking-[0.2em] hover:text-accent transition-colors cursor-pointer">
              {brand}
            </span>
            <span className="mx-8 md:mx-12 text-accent">✦</span>
          </div>
        ))}
        {/* Duplicate for seamless loop */}
        {brands.map((brand, index) => (
          <div
            key={`second-${index}`}
            className="flex items-center mx-8 md:mx-12"
          >
            <span className="text-primary-foreground/70 text-xs md:text-sm font-medium tracking-[0.2em] hover:text-accent transition-colors cursor-pointer">
              {brand}
            </span>
            <span className="mx-8 md:mx-12 text-accent">✦</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BrandMarquee;