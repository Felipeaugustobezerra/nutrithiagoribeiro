declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export type AnalyticsEvent =
  | "click_consultoria"
  | "click_resultados"
  | "click_consultoria_floating_button";

export const trackEvent = (
  event: AnalyticsEvent,
  data?: Record<string, unknown>,
) => {
  if (typeof window === "undefined") return;

  window.dataLayer = window.dataLayer || [];

  window.dataLayer.push({
    ...data,
    event,
  });
};
