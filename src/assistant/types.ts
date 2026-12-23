export type ChatLanguagePref = 'auto' | 'en' | 'ar';

export interface AssistantKnowledgeCategories {
  packages: boolean;
  cruises: boolean;
  destinations: boolean;
  services: boolean;
  offers: boolean;
  guides: boolean;
  faqs: boolean;
  contact: boolean;
}

export interface AssistantSettings {
  enabled: boolean;
  displayName: string;
  welcomeMessage: string;
  suggestedStarters: string[];
  handoffMessage: string;
  preferredLanguage: ChatLanguagePref;
  allowedCategories: AssistantKnowledgeCategories;
}

export interface PublishedPackageKnowledge {
  id: string;
  slug: string;
  title: string;
  destination: string;
  country: string;
  region: string;
  collection: string;
  nights: number;
  days: number;
  startingPriceSAR: number;
  showPrice: boolean;
  priceNote: string;
  departureCity: string;
  bestSeason: string;
  coverImage: string;
  summary: string;
  overview: string;
  highlights: string[];
  itinerary: {
    dayNumber: number;
    title: string;
    location: string;
    description: string;
    activities: string[];
    meals?: string;
    transport?: string;
    stay?: string;
  }[];
  inclusions: string[];
  exclusions: string[];
  visaNote: string;
  flightNote: string;
  hotelSummary: string;
  transportSummary: string;
  isCruise: boolean;
  cruiseLine?: string;
  embarkationPort?: string;
  cabinCategory?: string;
  featured: boolean;
}

export interface PublishedDestinationKnowledge {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: string;
  heroImage: string;
  tagline: string;
  overview: string;
  flightDuration: string;
  currency: string;
  language: string;
  bestMonths: string;
  visaSummary: string;
  isTopCity: boolean;
  topCityOrder?: number;
  whyVisit: string[];
  neighborhoods: { name: string; bestFor: string }[];
  attractions: { name: string; district: string; duration: string }[];
  experiences: string[];
}

export interface PublishedServiceKnowledge {
  id: string;
  slug: string;
  name: string;
  shortTitle: string;
  heroHeadline: string;
  heroSubtitle: string;
  introBody: string;
  editorialNotice?: string;
  categories: { title: string; description: string }[];
  offerings: { title: string; meta: string; priceHint: string; detail: string }[];
  checklistItems: { title: string; category: string; required: boolean; note: string }[];
  faqs: { question: string; answer: string }[];
}

export interface PublishedOfferKnowledge {
  id: string;
  title: string;
  subtitle: string;
  priceHint: string;
  badge?: string;
  targetScreen: string;
  targetParam?: string;
}

export interface PublishedCampaignKnowledge {
  id: string;
  name: string;
  headline: string;
  subtitle: string;
  badgeText?: string;
  startDate: string;
  endDate: string;
}

export interface PublishedGuideKnowledge {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  relatedDestinationSlug?: string;
}

export interface PublishedContactKnowledge {
  brandName: string;
  officeCities: string;
  hours: string;
  phone: string;
  whatsapp: string;
  email: string;
}

export interface PublishedKnowledgeSnapshot {
  packages: PublishedPackageKnowledge[];
  destinations: PublishedDestinationKnowledge[];
  services: PublishedServiceKnowledge[];
  offers: PublishedOfferKnowledge[];
  campaigns: PublishedCampaignKnowledge[];
  guides: PublishedGuideKnowledge[];
  contact?: PublishedContactKnowledge;
  allowedCategories: AssistantKnowledgeCategories;
  handoffMessage: string;
  displayName: string;
}

export interface PackageCardData {
  id: string;
  slug: string;
  title: string;
  country: string;
  destination: string;
  coverImage: string;
  nights: number;
  days: number;
  showPrice: boolean;
  startingPriceSAR: number;
  priceNote: string;
  isCruise: boolean;
}

export interface DestinationCardData {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: string;
  heroImage: string;
  bestMonths: string;
  flightDuration: string;
  tagline: string;
}

export interface ServiceCardData {
  id: string;
  slug: string;
  name: string;
  shortTitle: string;
  summary: string;
}

export type AssistanceActionType = 'whatsapp' | 'call' | 'customized' | 'enquire' | 'contact';

export interface AssistantPageContext {
  screen: string;
  label?: string;
  param?: string;
}

export interface AssistantMetaPayload {
  packages: PackageCardData[];
  destinations: DestinationCardData[];
  services: ServiceCardData[];
  actions: AssistanceActionType[];
  followUps?: string[];
}

export interface ChatTurnInput {
  role: 'user' | 'assistant';
  text: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  dir: 'ltr' | 'rtl';
  streaming?: boolean;
  error?: string;
  retryPrompt?: string;
  meta?: AssistantMetaPayload;
  timestamp: string;
}

export const DEFAULT_ASSISTANT_SETTINGS: AssistantSettings = {
  enabled: true,
  displayName: 'Azmeel AI',
  welcomeMessage:
    'Hello! I can help you compare published holiday packages, check day-by-day itineraries, explore destinations, or connect you with our Jubail · Dammam · Khobar travel desk.',
  suggestedStarters: [
    'Find me a holiday under SAR 5,000',
    'Explore Switzerland packages',
    'Which destinations are good for families?',
    'Help me plan a customized holiday',
    'Tell me about visa assistance',
    'Explore cruise holidays',
  ],
  handoffMessage:
    'For live airline availability, final quotes, or booking confirmation, our travel consultants in Jubail, Dammam, and Khobar are ready to help.',
  preferredLanguage: 'auto',
  allowedCategories: {
    packages: true,
    cruises: true,
    destinations: true,
    services: true,
    offers: true,
    guides: true,
    faqs: true,
    contact: true,
  },
};

export function detectTextDirection(text: string): 'ltr' | 'rtl' {
  const arabicChars = (text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) || []).length;
  const latinChars = (text.match(/[A-Za-z]/g) || []).length;
  if (arabicChars === 0) return 'ltr';
  return arabicChars >= latinChars * 0.35 ? 'rtl' : 'ltr';
}
