import type {
  PublishedDestinationKnowledge,
  PublishedGuideKnowledge,
  PublishedKnowledgeSnapshot,
  PublishedOfferKnowledge,
  PublishedPackageKnowledge,
  PublishedServiceKnowledge,
} from '../../src/assistant/types';

export interface RetrievedContext {
  packages: PublishedPackageKnowledge[];
  destinations: PublishedDestinationKnowledge[];
  services: PublishedServiceKnowledge[];
  offers: PublishedOfferKnowledge[];
  guides: PublishedGuideKnowledge[];
  contact: PublishedKnowledgeSnapshot['contact'];
  requestedDayNumber: number | null;
  budgetCapSAR: number | null;
  promptBlock: string;
}

/**
 * Provider-independent retrieval boundary.
 * During local development, `PublishedSnapshotKnowledgeProvider` reads the sanitized
 * published snapshot. On Supabase migration, replace with `SupabaseKnowledgeProvider`
 * querying published Postgres views server-side.
 */
export interface KnowledgeProvider {
  retrieve(queryText: string, recentUserText: string): Promise<RetrievedContext>;
}

const ARABIC_SYNONYMS: Record<string, string[]> = {
  سويسرا: ['switzerland', 'swiss', 'zurich', 'lucerne', 'interlaken', 'alpine'],
  لندن: ['london', 'uk', 'united kingdom', 'british'],
  باريس: ['paris', 'france', 'french', 'disneyland'],
  دبي: ['dubai', 'uae', 'emirates'],
  اسطنبول: ['istanbul', 'turkey', 'turkiye'],
  إسطنبول: ['istanbul', 'turkey', 'turkiye'],
  تركيا: ['turkey', 'istanbul'],
  جورجيا: ['georgia', 'tbilisi', 'batumi', 'caucasus'],
  أذربيجان: ['azerbaijan', 'baku', 'caucasus'],
  اذربيجان: ['azerbaijan', 'baku', 'caucasus'],
  بالي: ['bali', 'indonesia', 'ubud'],
  اليابان: ['japan', 'tokyo', 'kyoto'],
  طوكيو: ['tokyo', 'japan'],
  مالديف: ['maldives', 'island', 'beach'],
  العلا: ['alula', 'saudi', 'heritage'],
  القاهرة: ['cairo', 'egypt', 'pyramids'],
  برشلونة: ['barcelona', 'spain', 'mediterranean'],
  كروز: ['cruise', 'cruises', 'red sea', 'mediterranean', 'sailing', 'voyage'],
  رحلة: ['package', 'holiday', 'trip'],
  باقة: ['package', 'holiday'],
  باقات: ['package', 'packages', 'holiday'],
  عائلة: ['family', 'kids', 'connecting'],
  عائلية: ['family', 'kids', 'connecting'],
  عائلي: ['family', 'kids'],
  شهر: ['honeymoon'],
  عسل: ['honeymoon', 'couple', 'villa'],
  تأشيرة: ['visa', 'schengen', 'eta'],
  تاشيرة: ['visa', 'schengen', 'eta'],
  فيزا: ['visa', 'schengen', 'eta'],
  شنغن: ['schengen', 'europe', 'visa'],
  طيران: ['flight', 'flights', 'airline', 'ticket'],
  تذاكر: ['flight', 'flights', 'ticket'],
  فندق: ['hotel', 'hotels', 'stay', 'villa'],
  فنادق: ['hotel', 'hotels', 'resort', 'villa'],
  رخصة: ['idp', 'driving', 'permit'],
  قيادة: ['idp', 'driving', 'permit'],
  أوروبا: ['europe', 'switzerland', 'london', 'paris', 'barcelona'],
  اوروبا: ['europe', 'switzerland', 'london', 'paris', 'barcelona'],
  آسيا: ['asia', 'bali', 'japan', 'tokyo', 'maldives'],
  اسيا: ['asia', 'bali', 'japan', 'tokyo', 'maldives'],
  مخصص: ['customized', 'custom', 'tailor'],
  مخصصة: ['customized', 'custom', 'tailor'],
};

function expandTerms(rawText: string): string[] {
  const lower = rawText.toLowerCase();
  const baseTokens = lower
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  const out = new Set<string>(baseTokens);
  for (const [ar, syns] of Object.entries(ARABIC_SYNONYMS)) {
    if (lower.includes(ar)) {
      syns.forEach((s) => out.add(s));
    }
  }
  return Array.from(out);
}

function parseBudgetSAR(text: string): number | null {
  const normalized = text.replace(/,/g, '');
  const sarFirst = normalized.match(/(?:sar|ريال|ر\.س)\s*(\d{3,6})/i);
  if (sarFirst) return Number(sarFirst[1]);
  const numFirst = normalized.match(/(\d{3,6})\s*(?:sar|ريال|ر\.س)/i);
  if (numFirst) return Number(numFirst[1]);
  const underMatch = normalized.match(/(?:under|below|budget|max|less than|أقل من|ميزانية)\s*(?:sar|ريال)?\s*(\d{3,6})/i);
  if (underMatch) return Number(underMatch[1]);
  return null;
}

function parseRequestedDay(text: string): number | null {
  const en = text.match(/\bday\s*(\d{1,2})\b/i);
  if (en) return Number(en[1]);
  const ar = text.match(/(?:اليوم|يوم)\s*(\d{1,2})/);
  if (ar) return Number(ar[1]);
  return null;
}

function scoreString(haystack: string, terms: string[], weight = 1): number {
  if (!haystack) return 0;
  const h = haystack.toLowerCase();
  let score = 0;
  for (const t of terms) {
    if (t.length >= 3 && h.includes(t)) score += weight;
  }
  return score;
}

export class PublishedSnapshotKnowledgeProvider implements KnowledgeProvider {
  private snapshot: PublishedKnowledgeSnapshot;

  constructor(snapshot: PublishedKnowledgeSnapshot) {
    this.snapshot = snapshot;
  }

  async retrieve(queryText: string, recentUserText: string): Promise<RetrievedContext> {
    const combined = `${queryText} ${recentUserText}`.trim();
    const terms = expandTerms(combined);
    const budgetCapSAR = parseBudgetSAR(queryText) ?? parseBudgetSAR(recentUserText);
    const requestedDayNumber = parseRequestedDay(queryText);

    // Score packages
    const scoredPackages = this.snapshot.packages
      .map((pkg) => {
        let score = pkg.featured ? 1 : 0;
        score += scoreString(`${pkg.title} ${pkg.destination} ${pkg.country}`, terms, 5);
        score += scoreString(`${pkg.region} ${pkg.collection} ${pkg.summary}`, terms, 2.5);
        score += scoreString(pkg.highlights.join(' '), terms, 1);
        if (pkg.isCruise && terms.some((t) => ['cruise', 'cruises', 'sailing', 'voyage', 'red', 'ship'].includes(t))) {
          score += 7;
        }
        if (budgetCapSAR !== null) {
          if (pkg.showPrice && pkg.startingPriceSAR > 0 && pkg.startingPriceSAR <= budgetCapSAR) {
            score += 6;
          } else if (pkg.showPrice && pkg.startingPriceSAR > budgetCapSAR) {
            score -= 2;
          }
        }
        if (terms.some((t) => ['itinerary', 'day', 'plan', 'schedule', 'اليوم', 'برنامج'].includes(t))) {
          score += scoreString(pkg.itinerary.map((d) => `${d.title} ${d.location}`).join(' '), terms, 1.5);
        }
        return { pkg, score };
      })
      .sort((a, b) => b.score - a.score);

    const packages = scoredPackages.slice(0, 6).map((x) => x.pkg);

    // Score destinations
    const scoredDestinations = this.snapshot.destinations
      .map((dst) => {
        let score = dst.isTopCity ? 1.2 : 0;
        score += scoreString(`${dst.name} ${dst.country}`, terms, 6);
        score += scoreString(`${dst.region} ${dst.tagline} ${dst.bestMonths}`, terms, 2);
        if (terms.some((t) => ['family', 'kids', 'top', 'best', 'cities', 'عائلة', 'أفضل'].includes(t)) && dst.isTopCity) {
          score += 3;
        }
        return { dst, score };
      })
      .sort((a, b) => b.score - a.score);

    const destinations = scoredDestinations.slice(0, 5).map((x) => x.dst);

    // Score services
    const scoredServices = this.snapshot.services
      .map((srv) => {
        let score = 0;
        score += scoreString(`${srv.name} ${srv.slug} ${srv.shortTitle}`, terms, 6);
        score += scoreString(`${srv.heroHeadline} ${srv.introBody}`, terms, 2);
        score += scoreString(srv.categories.map((c) => c.title).join(' '), terms, 2);
        score += scoreString(srv.faqs.map((f) => f.question).join(' '), terms, 1.5);
        return { srv, score };
      })
      .sort((a, b) => b.score - a.score);

    const relevantServices = scoredServices.filter((x) => x.score > 0).slice(0, 4).map((x) => x.srv);
    const services = relevantServices.length > 0 ? relevantServices : this.snapshot.services.slice(0, 4);

    // Offers & guides
    const offers = this.snapshot.offers.slice(0, 4);
    const guides = this.snapshot.guides
      .map((g) => ({ g, score: scoreString(`${g.title} ${g.category} ${g.summary}`, terms, 3) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.g);

    const promptBlock = this.formatCompactContext({
      packages,
      destinations,
      services,
      offers,
      guides,
      campaigns: this.snapshot.campaigns.slice(0, 3),
      contact: this.snapshot.contact,
      requestedDayNumber,
      budgetCapSAR,
    });

    return {
      packages,
      destinations,
      services,
      offers,
      guides,
      contact: this.snapshot.contact,
      requestedDayNumber,
      budgetCapSAR,
      promptBlock,
    };
  }

  private formatCompactContext(input: {
    packages: PublishedPackageKnowledge[];
    destinations: PublishedDestinationKnowledge[];
    services: PublishedServiceKnowledge[];
    offers: PublishedOfferKnowledge[];
    guides: PublishedGuideKnowledge[];
    campaigns: PublishedKnowledgeSnapshot['campaigns'];
    contact: PublishedKnowledgeSnapshot['contact'];
    requestedDayNumber: number | null;
    budgetCapSAR: number | null;
  }): string {
    const lines: string[] = [];

    if (input.budgetCapSAR !== null) {
      lines.push(`USER_BUDGET_FILTER: Around or under SAR ${input.budgetCapSAR.toLocaleString()}`);
    }
    if (input.requestedDayNumber !== null) {
      lines.push(`USER_ITINERARY_DAY_FOCUS: Day ${input.requestedDayNumber}`);
    }

    lines.push('\n[PUBLISHED_PACKAGES]');
    if (input.packages.length === 0) {
      lines.push('(No packages enabled in published knowledge scope.)');
    } else {
      for (const p of input.packages) {
        const price = p.showPrice ? `SAR ${p.startingPriceSAR.toLocaleString()} (${p.priceNote})` : `Quote Only — Request a Quote (${p.priceNote})`;
        lines.push(
          `- id="${p.id}" | ${p.title} | ${p.destination}, ${p.country} (${p.region}) | ${p.isCruise ? 'Cruise' : p.collection} | ${p.nights}N/${p.days}D | Price: ${price} | Best: ${p.bestSeason} | Summary: ${p.summary}`
        );
        lines.push(`  Inclusions: ${p.inclusions.slice(0, 6).join('; ')}`);
        lines.push(`  Exclusions: ${p.exclusions.slice(0, 5).join('; ')}`);
        lines.push(`  Visa/Flight Note: ${p.visaNote} | ${p.flightNote}`);
        const daysToShow =
          input.requestedDayNumber !== null
            ? p.itinerary.filter((d) => d.dayNumber === input.requestedDayNumber)
            : p.itinerary.slice(0, 6);
        if (daysToShow.length > 0) {
          lines.push(
            `  Itinerary: ${daysToShow
              .map(
                (d) =>
                  `Day ${d.dayNumber} (${d.title}, ${d.location}): ${d.description}${d.activities.length ? ` [Activities: ${d.activities.slice(0, 3).join(', ')}]` : ''}${d.meals ? ` [Meals: ${d.meals}]` : ''}${d.stay ? ` [Stay: ${d.stay}]` : ''}`
              )
              .join(' || ')}`
          );
        } else if (input.requestedDayNumber !== null) {
          lines.push(`  Itinerary: This package has ${p.itinerary.length} scheduled day(s); Day ${input.requestedDayNumber} is not listed.`);
        }
      }
    }

    lines.push('\n[PUBLISHED_DESTINATIONS]');
    if (input.destinations.length === 0) {
      lines.push('(No destinations enabled.)');
    } else {
      for (const d of input.destinations) {
        lines.push(
          `- id="${d.id}" | ${d.name}, ${d.country} (${d.region}) | Flight: ${d.flightDuration} | Best: ${d.bestMonths} | Visa note: ${d.visaSummary} | Currency: ${d.currency} | TopCity: ${d.isTopCity ? `#${d.topCityOrder || ''}` : 'No'} | Tagline: ${d.tagline}`
        );
        if (d.whyVisit.length > 0) lines.push(`  Why visit: ${d.whyVisit.slice(0, 3).join('; ')}`);
        if (d.neighborhoods.length > 0) {
          lines.push(`  Neighbourhoods: ${d.neighborhoods.slice(0, 3).map((n) => `${n.name} (${n.bestFor})`).join('; ')}`);
        }
      }
    }

    lines.push('\n[ACTIVE_TRAVEL_SERVICES]');
    if (input.services.length === 0) {
      lines.push('(No active travel services enabled.)');
    } else {
      for (const s of input.services) {
        lines.push(`- id="${s.id}" | ${s.name} (${s.shortTitle}): ${s.heroSubtitle}`);
        if (s.editorialNotice) lines.push(`  Notice: ${s.editorialNotice}`);
        if (s.checklistItems.length > 0) {
          lines.push(
            `  Checklist: ${s.checklistItems
              .slice(0, 5)
              .map((c) => `${c.title} (${c.required ? 'Required' : 'Optional'})`)
              .join('; ')}`
          );
        }
        if (s.faqs.length > 0) {
          lines.push(`  FAQs: ${s.faqs.slice(0, 3).map((f) => `Q: ${f.question} A: ${f.answer}`).join(' | ')}`);
        }
      }
    }

    if (input.offers.length > 0) {
      lines.push('\n[PUBLISHED_SEASONAL_OFFERS]');
      for (const o of input.offers) {
        lines.push(`- ${o.title} (${o.priceHint}): ${o.subtitle}`);
      }
    }

    if (input.campaigns.length > 0) {
      lines.push('\n[ACTIVE_CAMPAIGNS]');
      for (const c of input.campaigns) {
        lines.push(`- ${c.headline} (${c.startDate} to ${c.endDate}): ${c.subtitle}`);
      }
    }

    if (input.guides.length > 0) {
      lines.push('\n[PUBLISHED_TRAVEL_GUIDES]');
      for (const g of input.guides) {
        lines.push(`- ${g.title} [${g.category}]: ${g.summary}`);
      }
    }

    if (input.contact) {
      lines.push('\n[APPROVED_COMPANY_CONTACT]');
      lines.push(
        `Brand: ${input.contact.brandName} | Offices: ${input.contact.officeCities} | Hours: ${input.contact.hours} | Phone: ${input.contact.phone} | WhatsApp: ${input.contact.whatsapp} | Email: ${input.contact.email}`
      );
    }

    return lines.join('\n');
  }
}
