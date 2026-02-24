import { BRAND } from "@/lib/constants";
import { useSettings } from "@/contexts/SettingsContext";

const AboutSection = () => {
  const { settings } = useSettings();

  return (
    <section className="py-16 md:py-24 bg-secondary">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          {/* Decorative Element */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px w-12 bg-accent" />
            <span className="text-accent font-medium text-sm tracking-widest uppercase">
              About Us
            </span>
            <div className="h-px w-12 bg-accent" />
          </div>

          {/* Heading */}
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6">
            {BRAND.tagline}
          </h2>

          {/* Description */}
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8">
            {settings.homeIntroText}
          </p>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
            <div className="text-center p-4">
              <div className="font-display text-3xl md:text-4xl font-bold text-primary mb-2">
                10+
              </div>
              <p className="text-sm text-muted-foreground">Years Experience</p>
            </div>
            <div className="text-center p-4">
              <div className="font-display text-3xl md:text-4xl font-bold text-primary mb-2">
                5000+
              </div>
              <p className="text-sm text-muted-foreground">Happy Customers</p>
            </div>
            <div className="text-center p-4">
              <div className="font-display text-3xl md:text-4xl font-bold text-primary mb-2">
                100+
              </div>
              <p className="text-sm text-muted-foreground">Unique Designs</p>
            </div>
            <div className="text-center p-4">
              <div className="font-display text-3xl md:text-4xl font-bold text-primary mb-2">
                Pan India
              </div>
              <p className="text-sm text-muted-foreground">Service Area</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
