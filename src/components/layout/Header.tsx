import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NAV_LINKS, BRAND } from "@/lib/constants";
import { getPhoneUrl } from "@/lib/constants";
import { useSettings } from "@/contexts/SettingsContext";
import { cn } from "@/lib/utils";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { settings } = useSettings();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur-sm border-b border-border shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link 
              to="/" 
              className="flex items-center gap-2"
              onClick={closeMenu}
            >
              <span className="font-display text-xl md:text-2xl font-bold text-primary">
                {BRAND.name}
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary relative py-2",
                    location.pathname === link.href
                      ? "text-primary after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-accent"
                      : "text-muted-foreground"
                  )}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-3">
              {settings.phoneNumber && (
                <Button 
                  variant="outline" 
                  size="sm"
                  asChild
                >
                  <a href={getPhoneUrl(settings.phoneNumber)}>
                    <Phone className="w-4 h-4 mr-2" />
                    Call Now
                  </a>
                </Button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="flex md:hidden items-center gap-2">
              {settings.phoneNumber && (
                <Button 
                  variant="ghost" 
                  size="icon"
                  asChild
                  className="touch-target"
                >
                  <a href={getPhoneUrl(settings.phoneNumber)}>
                    <Phone className="w-5 h-5" />
                  </a>
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleMenu}
                className="touch-target"
                aria-label="Toggle menu"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Overlay - Right side drawer */}
      {isMenuOpen && (
        <>
          {/* Backdrop - closes menu on click */}
          <div 
            className="fixed inset-0 top-16 z-[55] bg-foreground/20 backdrop-blur-sm md:hidden"
            onClick={closeMenu}
            aria-hidden="true"
          />
          
          {/* Drawer */}
          <div className="fixed top-16 right-0 bottom-0 z-[60] w-72 max-w-[80vw] bg-background shadow-xl md:hidden overflow-y-auto animate-slide-in-right">
            <nav className="px-4 py-6">
              <ul className="space-y-1">
                {NAV_LINKS.map((link, index) => (
                  <li 
                    key={link.href}
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <Link
                      to={link.href}
                      onClick={closeMenu}
                      className={cn(
                        "flex items-center py-3 px-4 text-base font-medium rounded-lg transition-colors touch-target",
                        location.pathname === link.href
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground hover:bg-muted"
                      )}
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Mobile Contact Info */}
              <div className="mt-6 pt-4 border-t border-border">
                <p className="text-xs text-muted-foreground mb-3">Get in touch</p>
                {settings.phoneNumber && (
                  <Button 
                    variant="outline" 
                    size="default"
                    asChild
                    className="w-full touch-target"
                  >
                    <a href={getPhoneUrl(settings.phoneNumber)}>
                      <Phone className="w-4 h-4 mr-2" />
                      {settings.phoneNumber}
                    </a>
                  </Button>
                )}
              </div>
            </nav>
          </div>
        </>
      )}
    </>
  );
};

export default Header;
