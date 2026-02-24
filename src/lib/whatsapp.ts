import { getWhatsAppUrl, WHATSAPP_TEMPLATES } from "./constants";

interface ServiceDetails {
  name: string;
  price: string;
  description: string;
}

/**
 * Opens WhatsApp with a pre-filled service enquiry message
 */
export const openServiceEnquiry = (
  whatsappNumber: string,
  service: ServiceDetails
) => {
  const message = WHATSAPP_TEMPLATES.serviceInterest(
    service.name,
    service.price,
    service.description
  );
  const url = getWhatsAppUrl(whatsappNumber, message);
  window.open(url, "_blank", "noopener,noreferrer");
};

/**
 * Opens WhatsApp with a general enquiry message
 */
export const openGeneralEnquiry = (whatsappNumber: string) => {
  const message = WHATSAPP_TEMPLATES.generalEnquiry();
  const url = getWhatsAppUrl(whatsappNumber, message);
  window.open(url, "_blank", "noopener,noreferrer");
};

/**
 * Share service via native share or copy link
 */
export const shareService = async (
  serviceId: string,
  serviceName: string
): Promise<boolean> => {
  const shareUrl = `${window.location.origin}/services/${serviceId}`;
  const shareData = {
    title: `${serviceName} - YUVA AARI WORKS`,
    text: `Check out this beautiful embroidery service from YUVA AARI WORKS: ${serviceName}`,
    url: shareUrl,
  };

  // Try native share first (mobile)
  if (navigator.share && navigator.canShare?.(shareData)) {
    try {
      await navigator.share(shareData);
      return true;
    } catch (error) {
      // User cancelled or share failed
      if ((error as Error).name !== "AbortError") {
        console.error("Share failed:", error);
      }
    }
  }

  // Fallback: copy to clipboard
  try {
    await navigator.clipboard.writeText(shareUrl);
    return true;
  } catch (error) {
    console.error("Copy failed:", error);
    return false;
  }
};
