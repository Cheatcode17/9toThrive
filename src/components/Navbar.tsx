import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Menu, X, ShoppingBag, Search, User, Moon, Sun, ChevronDown, BarChart3, Package } from "lucide-react";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { theme, toggle } = useTheme();
  const { items } = useCart();
  const { user } = useAuth();
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showUserMenu]);

  const navLinks = [
    { name: "Shop", href: "/shop" },
    { name: "Custom", href: "/custom" },
    { name: "Collections", href: "/collections" },
    { name: "About", href: "/about" },
  ];

  // Admin visibility: set VITE_ADMIN_EMAIL in your .env to enable admin links for that account
  const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || "";
  const isAdmin = !!(user && ADMIN_EMAIL && user.email === ADMIN_EMAIL);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-30 glass border-b border-border/50 backdrop-blur-md">
        <div className="container mx-auto px-4 md:px-8 overflow-visible">
          <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <span className="font-heading text-xl md:text-2xl font-bold tracking-tight">
              9 to <span className="text-gradient-gold">Thrive</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className="text-sm font-semibold text-foreground/70 hover:text-foreground hover:text-accent gold-underline py-2 transition-all duration-300"
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              className="hover:bg-secondary"
              onClick={() => setShowSearch(!showSearch)}
            >
              <Search className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={toggle} className="hover:bg-secondary">
              {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </Button>
            
            {/* User Menu Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="hover:bg-secondary"
              >
                <User className="h-5 w-5" />
                {user && <ChevronDown className="h-4 w-4 ml-1" />}
              </Button>
              
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 glass border border-border rounded-lg shadow-lg p-2 z-50">
                  {user ? (
                    <>
                      <div className="px-4 py-2 text-sm text-foreground/70 border-b border-border">
                        {user.email || user.name}
                      </div>
                      <Link
                        to="/account"
                        className="block px-4 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground rounded transition-colors"
                        onClick={() => setShowUserMenu(false)}
                      >
                        My Account
                      </Link>
                      <Link
                        to="/orders"
                        className="block px-4 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground rounded transition-colors"
                        onClick={() => setShowUserMenu(false)}
                      >
                        My Orders
                      </Link>
                      {isAdmin && (
                        <>
                          <hr className="my-2 border-border/50" />
                          <Link
                            to="/admin/products"
                            className="block px-4 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground rounded transition-colors flex items-center gap-2"
                            onClick={() => setShowUserMenu(false)}
                          >
                            <Package className="h-4 w-4" />
                            Products
                          </Link>
                          <Link
                            to="/admin/analytics"
                            className="block px-4 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground rounded transition-colors flex items-center gap-2"
                            onClick={() => setShowUserMenu(false)}
                          >
                            <BarChart3 className="h-4 w-4" />
                            Analytics
                          </Link>
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      <Link
                        to="/account"
                        className="block px-4 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground rounded transition-colors"
                        onClick={() => setShowUserMenu(false)}
                      >
                        Sign In
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            <Button asChild variant="ghost" size="icon">
              <Link to="/cart" className="hover:bg-secondary relative">
                <ShoppingBag className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-accent text-[10px] font-bold flex items-center justify-center text-accent-foreground">
                  {items.reduce((s, it) => s + it.quantity, 0)}
                </span>
              </Link>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`md:hidden p-2 rounded-lg transition-all duration-300 ${
              isOpen
                ? "bg-accent text-accent-foreground"
                : "hover:bg-secondary text-foreground"
            }`}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden fixed top-16 left-0 right-0 bottom-0 glass border-b border-border/50 animate-fade-in-up overflow-y-auto z-40">
            <div className="container py-6 space-y-3 pb-32">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className="block text-lg font-bold py-3 px-4 rounded-lg hover:bg-accent hover:text-accent-foreground transition-all duration-300 text-foreground/80"
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              
              {user && (
                <>
                  <hr className="my-4 border-border/50" />
                  <div className="text-sm text-foreground/60 px-4 py-2">{user.email || user.name}</div>
                  <Link
                    to="/orders"
                    className="block text-lg font-bold py-3 px-4 rounded-lg hover:bg-accent hover:text-accent-foreground transition-all duration-300 text-foreground/80"
                    onClick={() => setIsOpen(false)}
                  >
                    My Orders
                  </Link>
                </>
              )}

              {isAdmin && (
                <>
                  <hr className="my-4 border-border/50" />
                  <div className="text-xs text-foreground/50 px-4 py-2 font-semibold">ADMIN</div>
                  <Link
                    to="/admin/products"
                    className="block text-lg font-bold py-3 px-4 rounded-lg hover:bg-accent hover:text-accent-foreground transition-all duration-300 text-foreground/80 flex items-center gap-2"
                    onClick={() => setIsOpen(false)}
                  >
                    <Package className="h-5 w-5" />
                    Products
                  </Link>
                  <Link
                    to="/admin/analytics"
                    className="block text-lg font-bold py-3 px-4 rounded-lg hover:bg-accent hover:text-accent-foreground transition-all duration-300 text-foreground/80 flex items-center gap-2"
                    onClick={() => setIsOpen(false)}
                  >
                    <BarChart3 className="h-5 w-5" />
                    Analytics
                  </Link>
                </>
              )}
              
              <div className="flex items-center gap-3 pt-4 border-t border-border mt-6">
                <Button variant="ghost" size="icon" className="hover:bg-accent hover:text-accent-foreground" onClick={() => setShowSearch(!showSearch)}>
                  <Search className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={toggle} className="hover:bg-accent hover:text-accent-foreground">
                  {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                </Button>
                <Button asChild variant="ghost" size="icon" className="hover:bg-accent hover:text-accent-foreground">
                  <Link to="/account">
                    <User className="h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild variant="ghost" size="icon" className="relative hover:bg-accent hover:text-accent-foreground">
                  <Link to="/cart">
                    <ShoppingBag className="h-5 w-5" />
                    <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-accent text-[10px] font-bold flex items-center justify-center text-accent-foreground">
                      {items.reduce((s, it) => s + it.quantity, 0)}
                    </span>
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
      </nav>

      {/* Search Dropdown Portal */}
      {showSearch && (
        <div style={{
          position: 'fixed',
          left: '1rem',
          right: '1rem',
          top: '5rem',
          width: 'auto',
          zIndex: 200,
          backgroundColor: '#ffffff',
          border: '2px solid #000000',
          borderRadius: '0.75rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          padding: '1rem'
        }}>
          <div style={{ color: '#000000', fontSize: '14px', marginBottom: '0.5rem' }}>SEARCH BOX:</div>
          <input
            type="text"
            placeholder="Type here..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem 1rem',
              border: '2px solid #000000',
              borderRadius: '0.5rem',
              backgroundColor: '#ffffff',
              color: '#000000',
              fontSize: '0.875rem',
              boxSizing: 'border-box',
              WebkitTextFillColor: '#000000',
              outlineColor: '#000000',
              margin: '0',
              fontFamily: 'Arial, sans-serif'
            }}
            autoFocus
          />
          {searchQuery && (
            <div style={{
              marginTop: '0.5rem',
              paddingTop: '0.5rem',
              borderTop: '2px solid #000000'
            }}>
              <div style={{ color: '#000000', fontSize: '14px', marginBottom: '0.5rem' }}>YOUR SEARCH:</div>
              <Link 
                to={`/shop?q=${encodeURIComponent(searchQuery)}`}
                style={{
                  display: 'block',
                  padding: '0.5rem 0.75rem',
                  backgroundColor: '#fbbf24',
                  color: '#000000',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  marginTop: '0.5rem',
                  textDecoration: 'none'
                }}
                onClick={() => setShowSearch(false)}
              >
                Search for "{searchQuery}"
              </Link>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Navbar;