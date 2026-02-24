import { Sparkles, Truck, Award, Clock } from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "100% Handcrafted",
    description: "Each piece is meticulously handcrafted by skilled artisans",
  },
  {
    icon: Truck,
    title: "Pan-India Delivery",
    description: "We deliver our creations safely across all of India",
  },
  {
    icon: Award,
    title: "Premium Quality",
    description: "Only the finest materials and threads are used",
  },
  {
    icon: Clock,
    title: "Timely Delivery",
    description: "Your orders are delivered on schedule, every time",
  },
];

const WhyChooseUs = () => {
  return (
    <section className="py-16 md:py-24 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-px w-12 bg-accent" />
            <span className="text-accent font-medium text-sm tracking-widest uppercase">
              Why Us
            </span>
            <div className="h-px w-12 bg-accent" />
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold">
            Why Choose YUVA AARI WORKS
          </h2>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="text-center p-6 rounded-xl bg-primary-foreground/5 hover:bg-primary-foreground/10 transition-colors"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-accent/20 text-accent mb-4">
                <feature.icon className="w-7 h-7" />
              </div>
              <h3 className="font-display text-lg font-semibold mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-primary-foreground/70">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
