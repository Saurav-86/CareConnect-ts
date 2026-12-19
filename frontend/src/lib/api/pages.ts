import type { PageContent } from "../../types/api";
import { apiRequest } from "./client";

export const getAboutPage = (signal?: AbortSignal) => apiRequest<PageContent>("/pages/about", { signal });
export const getPrivacyPage = (signal?: AbortSignal) => apiRequest<PageContent>("/pages/privacy", { signal });

export const sendContactMessage = (input: { name: string; email: string; message: string }) =>
  apiRequest<{ accepted: true }>("/contact", { method: "POST", body: JSON.stringify(input) });
