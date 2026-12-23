import { CmsState } from '../types';
import {
  AssistantSettings,
  DEFAULT_ASSISTANT_SETTINGS,
  PublishedKnowledgeSnapshot,
} from './types';

export function resolveAssistantSettings(state: CmsState): AssistantSettings {
  const saved = state.settings.assistant;
  if (!saved) return DEFAULT_ASSISTANT_SETTINGS;
  return {
    enabled: saved.enabled ?? DEFAULT_ASSISTANT_SETTINGS.enabled,
    displayName: saved.displayName?.trim() || DEFAULT_ASSISTANT_SETTINGS.displayName,
    welcomeMessage: saved.welcomeMessage?.trim() || DEFAULT_ASSISTANT_SETTINGS.welcomeMessage,
    suggestedStarters:
      Array.isArray(saved.suggestedStarters) && saved.suggestedStarters.length > 0
        ? saved.suggestedStarters.filter((s) => s.trim().length > 0)
        : DEFAULT_ASSISTANT_SETTINGS.suggestedStarters,
    handoffMessage: saved.handoffMessage?.trim() || DEFAULT_ASSISTANT_SETTINGS.handoffMessage,
    preferredLanguage: saved.preferredLanguage || 'auto',
    allowedCategories: {
      ...DEFAULT_ASSISTANT_SETTINGS.allowedCategories,
      ...(saved.allowedCategories || {}),
    },
  };
}

/**
 * Builds a strictly published, sanitized knowledge snapshot from `publicState`.
 * Never includes Draft, Archived, Unpublished Changes, customer inquiries, or internal employee fields.
 * Replaceable with authoritative server-side Supabase queries without changing chatbot UI components.
 */
export function buildPublishedKnowledgePayload(
  publicState: CmsState,
  assistantSettings: AssistantSettings
): PublishedKnowledgeSnapshot {
  const cats = assistantSettings.allowedCategories;

  const publishedPackages = publicState.packages
    .filter((p) => p.status === 'Published')
    .filter((p) => (p.isCruise ? cats.cruises : cats.packages))
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      destination: p.destination,
      country: p.country,
      region: p.region,
      collection: p.collection,
      nights: p.nights,
      days: p.days,
      startingPriceSAR: p.startingPriceSAR,
      showPrice: p.showPrice !== false,
      priceNote: p.priceNote,
      departureCity: p.departureCity,
      bestSeason: p.bestSeason,
      coverImage: p.coverImage,
      summary: p.summary,
      overview: p.overview,
      highlights: p.highlights.slice(0, 8),
      itinerary: p.itinerary.map((d) => ({
        dayNumber: d.dayNumber,
        title: d.title,
        location: d.location,
        description: d.description,
        activities: d.activities.slice(0, 5),
        meals: d.meals,
        transport: d.transport,
        stay: d.stay,
      })),
      inclusions: p.inclusions.slice(0, 10),
      exclusions: p.exclusions.slice(0, 10),
      visaNote: p.travelInfo.visaNote,
      flightNote: p.travelInfo.flightNote,
      hotelSummary: p.hotelSummary,
      transportSummary: p.transportSummary,
      isCruise: Boolean(p.isCruise),
      cruiseLine: p.cruiseLine,
      embarkationPort: p.embarkationPort,
      cabinCategory: p.cabinCategory,
      featured: p.featured,
    }));

  const publishedDestinations = cats.destinations
    ? publicState.destinations
        .filter((d) => d.status === 'Published')
        .map((d) => ({
          id: d.id,
          slug: d.slug,
          name: d.name,
          country: d.country,
          region: d.region,
          heroImage: d.heroImage,
          tagline: d.tagline,
          overview: d.overview,
          flightDuration: d.flightDuration,
          currency: d.currency,
          language: d.language,
          bestMonths: d.bestMonths,
          visaSummary: d.visaSummary,
          isTopCity: d.isTopCity,
          topCityOrder: d.topCityOrder,
          whyVisit: d.whyVisit.map((w) => `${w.title}: ${w.description}`).slice(0, 4),
          neighborhoods: d.neighborhoods.map((n) => ({ name: n.name, bestFor: n.bestFor })).slice(0, 4),
          attractions: d.attractions.map((a) => ({ name: a.name, district: a.district, duration: a.duration })).slice(0, 5),
          experiences: d.experiences.map((e) => `${e.title} (${e.season})`).slice(0, 5),
        }))
    : [];

  const publishedServices = cats.services
    ? publicState.services
        .filter((s) => s.status === 'Published' && s.pageActive)
        .map((s) => ({
          id: s.id,
          slug: s.slug,
          name: s.name,
          shortTitle: s.shortTitle,
          heroHeadline: s.heroHeadline,
          heroSubtitle: s.heroSubtitle,
          introBody: s.introBody,
          editorialNotice: s.editorialNotice,
          categories: s.categories.map((c) => ({ title: c.title, description: c.description })).slice(0, 5),
          offerings: s.offerings.map((o) => ({ title: o.title, meta: o.meta, priceHint: o.priceHint, detail: o.detail })).slice(0, 4),
          checklistItems: s.checklistItems.slice(0, 8).map((c) => ({
            title: c.title,
            category: c.category,
            required: c.required,
            note: c.note,
          })),
          faqs: cats.faqs ? s.faqs.map((f) => ({ question: f.question, answer: f.answer })).slice(0, 6) : [],
        }))
    : [];

  const publishedOffers = cats.offers
    ? publicState.offers
        .filter((o) => o.status === 'Published')
        .map((o) => ({
          id: o.id,
          title: o.title,
          subtitle: o.subtitle,
          priceHint: o.priceHint,
          badge: o.badge,
          targetScreen: o.targetScreen,
          targetParam: o.targetParam,
        }))
    : [];

  const publishedCampaigns = cats.offers
    ? publicState.campaigns
        .filter((c) => c.status === 'Published' && c.enabled)
        .map((c) => ({
          id: c.id,
          name: c.name,
          headline: c.headline,
          subtitle: c.subtitle,
          badgeText: c.badgeText,
          startDate: c.startDate,
          endDate: c.endDate,
        }))
    : [];

  const publishedGuides = cats.guides
    ? publicState.guides
        .filter((g) => g.status === 'Published')
        .map((g) => ({
          id: g.id,
          title: g.title,
          category: g.category,
          readTime: g.readTime,
          summary: g.summary,
          relatedDestinationSlug: g.relatedDestinationSlug,
        }))
    : [];

  const contact = cats.contact
    ? {
        brandName: publicState.settings.brandName,
        officeCities: publicState.settings.officeCities,
        hours: publicState.settings.hours,
        phone: publicState.settings.phone,
        whatsapp: publicState.settings.whatsapp,
        email: publicState.settings.email,
      }
    : undefined;

  return {
    packages: publishedPackages,
    destinations: publishedDestinations,
    services: publishedServices,
    offers: publishedOffers,
    campaigns: publishedCampaigns,
    guides: publishedGuides,
    contact,
    allowedCategories: cats,
    handoffMessage: assistantSettings.handoffMessage,
    displayName: assistantSettings.displayName,
  };
}

/**
 * Filters CMS-configured conversation starters so disabled services, hidden cruises,
 * or unavailable destinations are never advertised to public visitors.
 */
export function resolveDynamicStarters(
  publicState: CmsState,
  assistantSettings: AssistantSettings
): string[] {
  const cats = assistantSettings.allowedCategories;
  const publishedPkgs = publicState.packages.filter((p) => p.status === 'Published');
  const hasCruises = cats.cruises && publishedPkgs.some((p) => p.isCruise);
  const hasRegularPkgs = cats.packages && publishedPkgs.some((p) => !p.isCruise);
  const hasVisa =
    cats.services &&
    publicState.services.some((s) => s.slug === 'visa-assistance' && s.pageActive && s.status === 'Published');
  const hasIdp =
    cats.services &&
    publicState.services.some((s) => s.slug === 'idp' && s.pageActive && s.status === 'Published');
  const hasFlights =
    cats.services &&
    publicState.services.some((s) => s.slug === 'flights' && s.pageActive && s.status === 'Published');
  const hasDestinations =
    cats.destinations && publicState.destinations.some((d) => d.status === 'Published');

  const filtered = assistantSettings.suggestedStarters.filter((raw) => {
    const s = raw.toLowerCase();
    if (s.includes('cruise') && !hasCruises) return false;
    if (s.includes('visa') && !hasVisa) return false;
    if ((s.includes('driving') || s.includes('idp')) && !hasIdp) return false;
    if (s.includes('flight') && !hasFlights) return false;
    if ((s.includes('sar ') || s.includes('package')) && !hasRegularPkgs && !hasCruises) return false;
    if (s.includes('destination') && !hasDestinations) return false;
    if (s.includes('switzerland')) {
      return (
        publishedPkgs.some((p) => p.country.toLowerCase().includes('switzerland') || p.title.toLowerCase().includes('swiss')) ||
        publicState.destinations.some((d) => d.status === 'Published' && d.name.toLowerCase().includes('switzerland'))
      );
    }
    return true;
  });

  if (filtered.length >= 3) return filtered.slice(0, 6);

  // Fill with live published catalogue suggestions if custom starters were filtered out
  const dynamic: string[] = [...filtered];
  const samplePkg = publishedPkgs.find((p) => !p.isCruise && p.showPrice !== false);
  if (samplePkg && dynamic.length < 4) {
    dynamic.push(`Tell me about ${samplePkg.title}`);
  }
  const sampleDest = publicState.destinations.find((d) => d.status === 'Published' && d.isTopCity);
  if (hasDestinations && sampleDest && dynamic.length < 5) {
    dynamic.push(`What is the best time to visit ${sampleDest.name}?`);
  }
  if (hasVisa && dynamic.length < 6) {
    dynamic.push('Tell me about visa assistance');
  }
  if (dynamic.length < 6) {
    dynamic.push('Help me plan a customized holiday');
  }
  return Array.from(new Set(dynamic)).slice(0, 6);
}
