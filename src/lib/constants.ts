// YUVA AARI WORKS - Brand Constants

export const BRAND = {
  name: "YUVA AARI WORKS",
  tagline: "Exquisite Handmade Embroidery",
  description: "Premium Aari embroidery and stitching services crafted with love and tradition",
  location: "Coimbatore, Tamil Nadu",
  serviceArea: "All over India",
} as const;

// Default WhatsApp number (can be updated from admin)
export const DEFAULT_WHATSAPP = "";
export const DEFAULT_PHONE = "";

// Service Filter Categories (main filters for public pages)
export const SERVICE_FILTER_CATEGORIES = [
  { label: "All", value: "all" },
  { label: "Women's", value: "womens" },
  { label: "Men's", value: "mens" },
  { label: "Kids", value: "kids" },
  { label: "Other Works", value: "other" },
] as const;

// Service Categories (for admin - all database categories)
export const SERVICE_CATEGORIES = [
  "All",
  "Women's",
  "Men's",
  "Kids",
  "Blouse Design",
  "Saree Work",
  "Lehenga",
  "Kurti",
  "Bridal Wear",
  "Custom Design",
  "Other",
] as const;

// Gallery Categories
export const GALLERY_CATEGORIES = [
  "All",
  "Women's",
  "Men's",
  "Blouse",
  "Saree",
  "Lehenga",
  "Kurti",
  "Bridal",
  "Other",
] as const;

// Navigation Links
export const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "Services", href: "/services" },
  { name: "Gallery", href: "/gallery" },
  { name: "Testimonials", href: "/testimonials" },
  { name: "Contact", href: "/contact" },
] as const;

// WhatsApp message templates
export const WHATSAPP_TEMPLATES = {
  serviceInterest: (serviceName: string, price: string, description: string) => 
    `Hello YUVA AARI WORKS,

I am interested in the following service:

Service Name: ${serviceName}
Price: ₹${price}
Description: ${description}

Please share more details.`,
  
  generalEnquiry: () => 
    `Hello YUVA AARI WORKS,

I would like to enquire about your embroidery services.

Please share more details.`,
} as const;

// Generate WhatsApp URL
export const getWhatsAppUrl = (phone: string, message: string) => {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${encodedMessage}`;
};

// Generate phone URL
export const getPhoneUrl = (phone: string) => {
  return `tel:${phone.replace(/[^0-9+]/g, "")}`;
};
