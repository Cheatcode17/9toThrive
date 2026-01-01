import { forwardRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const Newsletter = forwardRef<HTMLElement>((_, ref) => {
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      // save to localStorage
      const subscribers = JSON.parse(localStorage.getItem("newsletter_v1") || "[]");
      if (!subscribers.includes(email)) {
        subscribers.push(email);
        localStorage.setItem("newsletter_v1", JSON.stringify(subscribers));
      }
      toast({
        title: "Welcome to the Thrive Club!",
        description: "You'll be the first to know about new collections and exclusive offers.",
      });
      setEmail("");
    }
  };

  return (
    <section ref={ref} className="section-padding">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-4xl mx-auto glass rounded-3xl p-8 md:p-12 lg:p-16 text-center relative overflow-hidden">
          {/* Gold Accent */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-gold/10 to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-gold/10 to-transparent rounded-full blur-3xl" />
          
          <div className="relative z-10">
            <span className="text-xs md:text-sm font-medium tracking-[0.3em] text-accent uppercase">
              Stay Connected
            </span>
            <h2 className="font-heading text-2xl md:text-3xl lg:text-4xl font-bold mt-4">
              Join the <span className="text-gradient-gold">Thrive</span> Club
            </h2>
            <p className="text-muted-foreground mt-4 max-w-md mx-auto">
              Be the first to discover new arrivals, exclusive offers, and style inspiration.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 mt-8 max-w-md mx-auto">
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 h-12 rounded-full px-6 bg-background border-border focus:border-accent"
                required
              />
              <Button type="submit" variant="gold" className="h-12 px-8 rounded-full">
                Subscribe
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>

            <p className="text-xs text-muted-foreground mt-4">
              No spam, unsubscribe anytime.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});

Newsletter.displayName = "Newsletter";

export default Newsletter;