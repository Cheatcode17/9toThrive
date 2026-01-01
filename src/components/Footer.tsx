import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { Instagram, Twitter, Facebook, Mail, Phone, MapPin } from "lucide-react";

const Footer = forwardRef<HTMLElement>((_, ref) => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    shop: ["New Arrivals", "Blazers", "Skirts", "Blouses", "Accessories"],
    services: ["Custom Tailoring", "Wholesale", "Alterations", "Consultations"],
    company: ["About Us", "Careers", "Press", "Sustainability"],
    support: ["Contact", "FAQ", "Shipping", "Returns", "Size Guide"],
  };

  return (
    <footer ref={ref} id="about" className="bg-gradient-to-b from-primary to-primary/95 text-primary-foreground border-t border-primary-foreground/10">
      {/* Main Footer */}
      <div className="container mx-auto px-4 md:px-8 py-16 md:py-24">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 md:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-3 lg:col-span-2 space-y-6">
            <h3 className="font-heading text-3xl font-bold">
              9 to <span className="text-accent">Thrive</span>
            </h3>
            <p className="text-primary-foreground/70 max-w-sm leading-relaxed text-sm">
              Premium corporate wear for bold, thriving women. From boardroom to brunch, 
              we dress you for success.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <a href="mailto:hello@9tothrive.com" className="flex items-center gap-3 text-sm text-primary-foreground/70 hover:text-accent transition-colors duration-300 group">
                <Mail className="h-5 w-5 group-hover:scale-110 transition-transform" />
                hello@9tothrive.com
              </a>
              <a href="tel:+2341234567890" className="flex items-center gap-3 text-sm text-primary-foreground/70 hover:text-accent transition-colors duration-300 group">
                <Phone className="h-5 w-5 group-hover:scale-110 transition-transform" />
                +234 123 456 7890
              </a>
              <div className="flex items-center gap-3 text-sm text-primary-foreground/70">
                <MapPin className="h-5 w-5 flex-shrink-0" />
                Lagos, Nigeria
              </div>
            </div>

            {/* Social Links */}
            <div className="flex gap-3 pt-2">
              {[Instagram, Twitter, Facebook].map((Icon, index) => (
                <a
                  key={index}
                  href="#"
                  className="w-11 h-11 rounded-full border border-primary-foreground/20 flex items-center justify-center hover:bg-accent hover:border-accent hover:text-primary transition-all duration-300 group"
                >
                  <Icon className="h-5 w-5 group-hover:scale-110 transition-transform" />
                </a>
              ))}
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-widest mb-6 text-accent">Shop</h4>
            <ul className="space-y-3">
              {footerLinks.shop.map((link) => (
                  <li key={link}>
                    <Link to="/shop" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors duration-300">
                      {link}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm uppercase tracking-widest mb-6 text-accent">Services</h4>
            <ul className="space-y-3">
              {footerLinks.services.map((link) => (
                  <li key={link}>
                    <Link to="/custom" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors duration-300">
                      {link}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm uppercase tracking-widest mb-6 text-accent">Company</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                  <li key={link}>
                    {link === 'About Us' ? (
                      <Link to="/about" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors duration-300">{link}</Link>
                    ) : (
                      <span className="text-sm text-primary-foreground/70">{link}</span>
                    )}
                  </li>
                ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                  <li key={link}>
                    {link === 'Contact' ? (
                      <Link to="/contact" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors">{link}</Link>
                    ) : link === 'FAQ' ? (
                      <Link to="/faq" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors">{link}</Link>
                    ) : (
                      <span className="text-sm text-primary-foreground/70">{link}</span>
                    )}
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>


      {/* Bottom Bar */}
      <div className="border-t border-primary-foreground/10 bg-primary/50">
        <div className="container mx-auto px-4 md:px-8 py-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs text-primary-foreground/50 text-center md:text-left font-medium">
            © {currentYear} 9 to Thrive. All rights reserved.
          </p>
          <div className="flex gap-8">
            <Link to="/privacy" className="text-xs text-primary-foreground/50 hover:text-accent transition-colors duration-300 font-medium">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-xs text-primary-foreground/50 hover:text-accent transition-colors duration-300 font-medium">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = "Footer";

export default Footer;