import type { AssistantSettings } from './assistant/types';

export type ScreenId =
  | 'home'
  | 'packages'
  | 'package-detail'
  | 'service'
  | 'customized'
  | 'destinations'
  | 'destination'
  | 'cms-dashboard'
  | 'cms-homepage'
  | 'cms-hero'
  | 'cms-content'
  | 'cms-package-editor'
  | 'cms-page-editor'
  | 'cms-settings';

export type PublishStatus = 'Published' | 'Draft' | 'Unpublished Changes' | 'Archived';

export type CmsModuleId =
  | 'packages'
  | 'cruises'
  | 'services'
  | 'destinations'
  | 'top-cities'
  | 'offers'
  | 'collections'
  | 'guides'
  | 'media'
  | 'inquiries';

export interface ItineraryDay {
  id: string;
  dayNumber: number;
  title: string;
  location: string;
  description: string;
  image?: string;
  activities: string[];
  meals?: string;
  transport?: string;
  stay?: string;
  notes?: string;
}

export interface HolidayPackage {
  id: string;
  slug: string;
  title: string;
  destination: string;
  country: string;
  region: 'Europe' | 'Middle East' | 'Asia' | 'Caucasus' | 'Cruises';
  collection: 'Family' | 'Honeymoon' | 'Adventure' | 'City Break' | 'Luxury' | 'Winter';
  nights: number;
  days: number;
  startingPriceSAR: number;
  showPrice?: boolean;
  priceNote: string;
  departureCity: string;
  bestSeason: string;
  coverImage: string;
  gallery: string[];
  summary: string;
  overview: string;
  highlights: string[];
  itinerary: ItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  travelInfo: {
    visaNote: string;
    flightNote: string;
    hotelStandard: string;
    cancellationNote: string;
  };
  hotelSummary: string;
  transportSummary: string;
  cruiseLine?: string;
  embarkationPort?: string;
  cabinCategory?: string;
  relatedPackageIds?: string[];
  status: PublishStatus;
  featured: boolean;
  isCruise?: boolean;
  updatedAt: string;
  seoTitle: string;
  seoDescription: string;
  missingFields?: string[];
}

export interface HeroCampaign {
  id: string;
  name: string;
  mode?: 'editable' | 'artwork';
  headline: string;
  subtitle: string;
  ctaLabel: string;
  ctaTarget: ScreenId;
  ctaParam?: string;
  secondaryCtaLabel?: string;
  image: string;
  artworkAlt?: string;
  startDate: string;
  endDate: string;
  status: PublishStatus;
  enabled: boolean;
  priority: number;
  overlayTone: 'navy' | 'charcoal' | 'teal';
  badgeText?: string;
  updatedAt: string;
}

export type HomepageSectionKey =
  | 'hero'
  | 'services'
  | 'popular_packages'
  | 'special_offers'
  | 'destinations'
  | 'traveler_styles'
  | 'cruises'
  | 'customized_banner'
  | 'top_cities'
  | 'travel_guides'
  | 'about'
  | 'assistance';

export interface HomepageSection {
  id: string;
  key: HomepageSectionKey;
  title: string;
  subtitle: string;
  visible: boolean;
  order: number;
  maxItems: number;
  viewAllLabel?: string;
  viewAllScreen?: ScreenId;
  viewAllParam?: string;
  featuredPackageIds?: string[];
  status: PublishStatus;
}

export interface ServiceCategory {
  id: string;
  title: string;
  description: string;
  icon: 'plane' | 'globe' | 'briefcase' | 'users' | 'building' | 'shield' | 'file' | 'ship' | 'car' | 'compass';
  highlights: string[];
}

export interface ServiceRouteOrOffering {
  id: string;
  title: string;
  meta: string;
  priceHint: string;
  detail: string;
  image: string;
}

export interface ServiceChecklistItem {
  id: string;
  title: string;
  category: string;
  required: boolean;
  note: string;
}

export interface ServiceFaq {
  id: string;
  question: string;
  answer: string;
}

export interface TravelServicePage {
  id: string;
  slug: string;
  name: string;
  shortTitle: string;
  navLabel: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroImage: string;
  introHeading: string;
  introBody: string;
  editorialNotice?: string;
  categories: ServiceCategory[];
  offeringsHeading: string;
  offerings: ServiceRouteOrOffering[];
  checklistHeading: string;
  checklistDescription: string;
  checklistItems: ServiceChecklistItem[];
  processSteps: { step: string; title: string; description: string }[];
  faqs: ServiceFaq[];
  status: PublishStatus;
  pageActive: boolean;
  showInHeader: boolean;
  showOnHomepage: boolean;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface DestinationGuide {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: 'Europe' | 'Middle East' | 'Asia' | 'Caucasus';
  heroImage: string;
  tagline: string;
  overview: string;
  flightDuration: string;
  currency: string;
  language: string;
  bestMonths: string;
  visaSummary: string;
  timeZone: string;
  isTopCity: boolean;
  topCityOrder?: number;
  whyVisit: { title: string; description: string }[];
  neighborhoods: { name: string; vibe: string; bestFor: string; image: string }[];
  attractions: { name: string; district: string; duration: string; note: string; image: string }[];
  experiences: { title: string; summary: string; season: string }[];
  seasons: { season: string; months: string; weather: string; note: string }[];
  practicalInfo: { label: string; value: string }[];
  relatedSlugs: string[];
  status: PublishStatus;
  updatedAt: string;
}

export interface NavMenuItem {
  id: string;
  order: number;
  label: string;
  path: string;
  targetScreen: ScreenId;
  targetParam?: string;
  visible: boolean;
  pageStatus: string;
  isSeasonal?: boolean;
  seasonalNote?: string;
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  category: 'Destinations' | 'Packages' | 'Banners' | 'Services';
  dimensions: string;
  alt: string;
  uploadedAt: string;
  source?: 'external' | 'upload';
}

export interface TravelGuidePost {
  id: string;
  title: string;
  category: string;
  readTime: string;
  status: PublishStatus;
  updatedAt: string;
  summary: string;
  body?: string;
  relatedDestinationSlug?: string;
  image: string;
}

export interface SeasonalOffer {
  id: string;
  title: string;
  subtitle: string;
  priceHint: string;
  badge?: string;
  image: string;
  targetScreen: ScreenId;
  targetParam?: string;
  status: PublishStatus;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  officeCities: string;
  hours: string;
  phone: string;
  whatsapp: string;
  email: string;
  corporateLoginUrl: string;
  footerCopyright: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  defaultOgImage: string;
  socialLinks: {
    instagram: string;
    x: string;
    linkedin: string;
    youtube: string;
  };
  assistant?: AssistantSettings;
  lastPublishedAt: string;
}

export type InquiryStatus = 'New' | 'Contacted' | 'Quoted' | 'Closed';

export interface InquiryRecord {
  id: string;
  type: 'package' | 'customized' | 'service' | 'general';
  subject: string;
  fullName: string;
  email: string;
  phone: string;
  travelers: number;
  travelDate: string;
  notes: string;
  status?: InquiryStatus;
  internalNote?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PublishLogEntry {
  id: string;
  publishedAt: string;
  summary: string;
  actor: string;
  packageCount: number;
  destinationCount: number;
}

export interface CmsState {
  packages: HolidayPackage[];
  campaigns: HeroCampaign[];
  homepageSections: HomepageSection[];
  services: TravelServicePage[];
  destinations: DestinationGuide[];
  navItems: NavMenuItem[];
  media: MediaAsset[];
  guides: TravelGuidePost[];
  offers: SeasonalOffer[];
  settings: SiteSettings;
  inquiries: InquiryRecord[];
}

export interface PersistedWorkspaceEnvelope {
  schemaVersion: number;
  draft: CmsState;
  published: CmsState;
  inquiries: InquiryRecord[];
  publishHistory?: PublishLogEntry[];
  updatedAt: string;
}
