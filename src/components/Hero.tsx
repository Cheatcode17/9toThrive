import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-woman.jpg";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-background via-background to-secondary/30">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-[0.02]">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--foreground)) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="container mx-auto px-4 md:px-8 pt-12 md:pt-20 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Content */}
          <div className="space-y-8 stagger-children text-center lg:text-left">
            <div className="inline-block">
              <span className="text-xs md:text-sm font-medium tracking-[0.3em] text-accent uppercase">
                Premium Corporate Wear
              </span>
            </div>
            
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.1] tracking-tight">
              Your Wardrobe Just Found Its{" "}
              <span className="text-gradient-gold">Why!</span>
            </h1>
            
            <p className="text-base md:text-lg text-muted-foreground max-w-lg mx-auto lg:mx-0 leading-relaxed">
              Explore custom fashion made for bold thriving women. From boardroom 
              to brunch, every piece is designed to elevate your confidence and style.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
              <Button variant="premium" className="h-12 md:h-14 px-8 md:px-10 text-sm md:text-base rounded-full group">
                Shop Now
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button variant="outline-premium" className="h-12 md:h-14 px-8 md:px-10 text-sm md:text-base rounded-full">
                Custom Orders
              </Button>
            </div>

            {/* Tagline */}
            <div className="pt-8 border-t border-border/50">
              <p className="font-heading text-xl md:text-2xl font-medium tracking-wide">
                DRESS. <span className="text-accent">THRIVE.</span> REPEAT.
              </p>
            </div>
          </div>

          {/* Image */}
          <div className="relative">
            <div className="relative z-10">
              {/* Glass Frame */}
              <div className="glass rounded-2xl p-3 md:p-4 shadow-2xl">
                <img
                  src={heroImage}
                  alt="Elegant businesswoman in sophisticated black corporate blazer"
                  className="w-full h-[400px] md:h-[500px] lg:h-[600px] object-cover object-top rounded-xl"
                />
              </div>
              
              {/* Floating Badge */}
              <div className="absolute -bottom-4 -left-4 md:-bottom-6 md:-left-6 glass-dark rounded-xl p-4 md:p-6 shadow-xl">
                <p className="text-primary-foreground text-xs md:text-sm font-medium">Trusted by</p>
                <p className="text-2xl md:text-3xl font-heading font-bold text-accent">2000+</p>
                <p className="text-primary-foreground/70 text-xs md:text-sm">Bold Women</p>
              </div>

              {/* Gold Accent */}
              <div className="absolute -top-4 -right-4 md:-top-6 md:-right-6 w-16 h-16 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-gold to-gold-light opacity-20 blur-2xl" />
            </div>

            {/* Background Decoration */}
            <div className="absolute inset-0 -z-10 translate-x-4 translate-y-4 md:translate-x-8 md:translate-y-8">
              <div className="w-full h-full rounded-2xl border-2 border-accent/20" />
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce hidden md:block">
        <div className="w-6 h-10 rounded-full border-2 border-foreground/30 flex items-start justify-center p-2">
          <div className="w-1 h-2 rounded-full bg-accent" />
        </div>
      </div>
    </section>
  );
};

export default Hero;