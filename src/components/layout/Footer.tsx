import { Link } from "react-router-dom";
import { MapPin, Phone, Clock, Settings } from "lucide-react";
import { BRAND, NAV_LINKS, getPhoneUrl } from "@/lib/constants";
import { useSettings } from "@/contexts/SettingsContext";

const Footer = () => {
  const { settings } = useSettings();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-block mb-4">
              <h3 className="font-display text-2xl md:text-3xl font-bold">
                {BRAND.name}
              </h3>
            </Link>
            <p className="text-primary-foreground/80 mb-4 max-w-md">
              {BRAND.description}
            </p>
            <p className="text-sm text-primary-foreground/60">
              {BRAND.location} • Serving {BRAND.serviceArea}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4 text-accent">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-primary-foreground/80 hover:text-accent transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4 text-accent">
              Contact Us
            </h4>
            <ul className="space-y-4">
              {settings.address && (
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                  <span className="text-primary-foreground/80">{settings.address}</span>
                </li>
              )}
              {settings.phoneNumber && (
                <li className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-accent shrink-0" />
                  <a 
                    href={getPhoneUrl(settings.phoneNumber)}
                    className="text-primary-foreground/80 hover:text-accent transition-colors"
                  >
                    {settings.phoneNumber}
                  </a>
                </li>
              )}
              {settings.businessHours && (
                <li className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                  <span className="text-primary-foreground/80">{settings.businessHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-primary-foreground/20">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-primary-foreground/60">
              © {currentYear} {BRAND.name}. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <p className="text-sm text-primary-foreground/60">
                Crafted with ❤️ in {BRAND.location}
              </p>
              <Link 
                to="/admin/login" 
                className="text-primary-foreground/40 hover:text-accent transition-colors"
                title="Admin Login"
              >
                <Settings className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
