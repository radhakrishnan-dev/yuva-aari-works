import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Settings {
  whatsappNumber: string;
  phoneNumber: string;
  businessHours: string;
  address: string;
  mapUrl: string;
  homeIntroText: string;
  seoTitle: string;
  seoDescription: string;
}

interface SettingsContextType {
  settings: Settings;
  isLoading: boolean;
  refreshSettings: () => Promise<void>;
}

const defaultSettings: Settings = {
  whatsappNumber: "",
  phoneNumber: "",
  businessHours: "Mon - Sat: 9:00 AM - 7:00 PM",
  address: "Coimbatore, Tamil Nadu, India",
  mapUrl: "",
  homeIntroText: "Experience the timeless art of Aari embroidery, handcrafted with love and precision. We bring traditional elegance to modern designs, serving customers across India.",
  seoTitle: "YUVA AARI WORKS - Premium Handmade Embroidery Services",
  seoDescription: "Exquisite Aari embroidery and stitching services in Coimbatore. Handcrafted blouse designs, saree work, lehengas, and bridal wear. Serving all over India.",
};

const SettingsContext = createContext<SettingsContextType>({
  settings: defaultSettings,
  isLoading: true,
  refreshSettings: async () => {},
});

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from("settings")
        .select("*")
        .maybeSingle();

      if (error) {
        console.log("Settings fetch error, using defaults:", error.message);
        setSettings(defaultSettings);
      } else if (data) {
        setSettings({
          whatsappNumber: data.whatsapp_number || defaultSettings.whatsappNumber,
          phoneNumber: data.phone_number || defaultSettings.phoneNumber,
          businessHours: data.business_hours || defaultSettings.businessHours,
          address: data.address || defaultSettings.address,
          mapUrl: data.map_url || defaultSettings.mapUrl,
          homeIntroText: data.home_intro_text || defaultSettings.homeIntroText,
          seoTitle: data.seo_title || defaultSettings.seoTitle,
          seoDescription: data.seo_description || defaultSettings.seoDescription,
        });
      } else {
        setSettings(defaultSettings);
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
      setSettings(defaultSettings);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const refreshSettings = async () => {
    setIsLoading(true);
    await fetchSettings();
  };

  return (
    <SettingsContext.Provider value={{ settings, isLoading, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};
