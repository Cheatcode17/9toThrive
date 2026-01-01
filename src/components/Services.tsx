import { Scissors, ShoppingBag, Truck, Shield } from "lucide-react";

const services = [
  {
    icon: Scissors,
    title: "Custom Tailoring",
    description: "Bespoke corporate wear crafted to your exact measurements and style preferences.",
  },
  {
    icon: ShoppingBag,
    title: "Wholesale Fashion",
    description: "Premium international brands available for retail and bulk purchases.",
  },
  {
    icon: Truck,
    title: "Express Delivery",
    description: "Swift nationwide delivery to ensure your wardrobe is always ready.",
  },
  {
    icon: Shield,
    title: "Quality Guarantee",
    description: "Every piece backed by our commitment to excellence and satisfaction.",
  },
];

const Services = () => {
  return (
    <section id="custom" className="section-padding">
      <div className="container mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <span className="text-xs md:text-sm font-medium tracking-[0.3em] text-accent uppercase">
            Our Services
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mt-4">
            Elevate Your <span className="text-gradient-gold">Experience</span>
          </h2>
        </div>

        {/* Services Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {services.map((service, index) => (
            <div
              key={index}
              className="group p-6 md:p-8 glass rounded-2xl hover-lift text-center"
            >
              <div className="w-14 h-14 md:w-16 md:h-16 mx-auto rounded-2xl bg-gradient-to-br from-gold/10 to-gold-light/10 flex items-center justify-center mb-6 group-hover:from-gold/20 group-hover:to-gold-light/20 transition-all duration-300">
                <service.icon className="h-6 w-6 md:h-7 md:w-7 text-accent" />
              </div>
              <h3 className="font-heading text-lg md:text-xl font-semibold mb-3">
                {service.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;