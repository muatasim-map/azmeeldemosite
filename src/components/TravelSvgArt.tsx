import React from 'react';

interface IconProps {
  className?: string;
  'aria-hidden'?: boolean;
}

/**
 * Brand-accurate WhatsApp glyph (outer speech bubble + inner phone handset)
 * using currentColor so it adapts to green CTAs, dark footers, and light surfaces.
 */
export const WhatsAppIcon: React.FC<IconProps> = ({
  className = 'w-4 h-4',
  'aria-hidden': ariaHidden = true,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden={ariaHidden}
  >
    <path d="M12.031 2C6.506 2 2.028 6.477 2.028 12c0 1.763.46 3.485 1.334 5.004L2 22l5.119-1.342A9.96 9.96 0 0 0 12.03 22C17.554 22 22.03 17.523 22.03 12S17.555 2 12.031 2Zm0 18.234a8.21 8.21 0 0 1-4.187-1.147l-.3-.178-3.038.797.811-2.961-.195-.31A8.194 8.194 0 0 1 3.794 12c0-4.542 3.695-8.236 8.237-8.236 4.542 0 8.235 3.694 8.235 8.236 0 4.543-3.693 8.234-8.235 8.234Zm4.517-6.168c-.248-.124-1.466-.723-1.693-.806-.227-.083-.392-.124-.557.124-.165.248-.64.806-.785.971-.144.165-.289.186-.537.062-.248-.124-1.046-.386-1.993-1.23-.737-.657-1.234-1.469-1.379-1.717-.145-.248-.015-.382.109-.506.111-.111.248-.289.372-.434.124-.144.165-.248.248-.413.082-.165.041-.31-.021-.434-.062-.124-.557-1.343-.764-1.839-.201-.483-.405-.418-.557-.426l-.475-.008a.912.912 0 0 0-.661.31c-.227.248-.868.848-.868 2.067s.888 2.397 1.012 2.562c.124.165 1.748 2.668 4.235 3.742.591.255 1.053.408 1.413.522.594.189 1.134.162 1.561.098.476-.071 1.466-.599 1.673-1.178.207-.579.207-1.075.145-1.178-.062-.103-.227-.165-.475-.289Z" />
  </svg>
);

/**
 * Friendly, minimal-luxury modern aviation & travel concierge character avatar.
 * Designed in Azmeel's signature palette (#0E2247, #1A438B, #0E7490, #F58A27, white)
 * so it stays crisp at both compact chip sizes (14-18px) and avatar sizes (32-48px).
 */
export const AiConciergeEmblem: React.FC<IconProps> = ({
  className = 'w-6 h-6',
  'aria-hidden': ariaHidden = true,
}) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    className={className}
    aria-hidden={ariaHidden}
  >
    <defs>
      <linearGradient id="az-concierge-bg" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1A438B" />
        <stop offset="100%" stopColor="#0E2247" />
      </linearGradient>
      <linearGradient id="az-concierge-headset" x1="8" y1="8" x2="32" y2="24" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FBBF24" />
        <stop offset="100%" stopColor="#F58A27" />
      </linearGradient>
    </defs>

    {/* Medallion base */}
    <circle cx="20" cy="20" r="19" fill="url(#az-concierge-bg)" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.2" />
    {/* Subtle orbital ring */}
    <path
      d="M7.5 16.5C8.5 10.2 13.8 5.8 20 5.8C26.2 5.8 31.5 10.2 32.5 16.5"
      stroke="url(#az-concierge-headset)"
      strokeWidth="2"
      strokeLinecap="round"
    />

    {/* Shoulders / Tailored Navy Blazer */}
    <path
      d="M8.5 34.2C9.6 28.4 14.3 25.2 20 25.2C25.7 25.2 30.4 28.4 31.5 34.2C28.4 36.8 24.4 38.4 20 38.4C15.6 38.4 11.6 36.8 8.5 34.2Z"
      fill="#FFFFFF"
    />
    <path
      d="M10.4 35.6C11.3 30 14.4 26.8 18.2 26L20 31.4L21.8 26C25.6 26.8 28.7 30 29.6 35.6C26.8 37.3 23.5 38.4 20 38.4C16.5 38.4 13.2 37.3 10.4 35.6Z"
      fill="#0E2247"
    />
    {/* Crisp collar & teal tie accent */}
    <path d="M18.6 26.2L20 32.6L21.4 26.2H18.6Z" fill="#0E7490" />
    {/* Gold/orange lapel pin */}
    <circle cx="24.6" cy="30.6" r="1.25" fill="#F58A27" />

    {/* Neck */}
    <rect x="17.6" y="22.8" width="4.8" height="4" rx="2" fill="#F3D2B8" />

    {/* Head */}
    <circle cx="20" cy="17.6" r="6.7" fill="#F9DFCA" />

    {/* Sleek hair sweep */}
    <path
      d="M13.6 16.5C13.7 12.1 16.6 9.8 20.3 9.8C23.8 9.8 26.4 11.8 26.5 16C25 14.2 23 13.3 20.4 13.3C17.6 13.3 15.4 14.4 13.6 16.5Z"
      fill="#0E2247"
    />

    {/* Headset earcups */}
    <rect x="11.4" y="15.8" width="2.8" height="5.2" rx="1.4" fill="#F58A27" />
    <rect x="25.8" y="15.8" width="2.8" height="5.2" rx="1.4" fill="#F58A27" />
    {/* Boom mic */}
    <path
      d="M27.2 20.3C27 22.8 24.8 23.6 21.8 23.4"
      stroke="#F58A27"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <circle cx="21.3" cy="23.4" r="1" fill="#FBBF24" />

    {/* Welcoming eyes & smile */}
    <circle cx="17.5" cy="18.1" r="0.95" fill="#0E2247" />
    <circle cx="22.5" cy="18.1" r="0.95" fill="#0E2247" />
    <path
      d="M17.8 20.8C18.4 21.6 19.2 22 20 22C20.8 22 21.6 21.6 22.2 20.8"
      stroke="#0E2247"
      strokeWidth="1.15"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Fine-line globe & flight-route watermark tailored for the Azmeel AI chat header.
 */
export const AiHeaderWatermark: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 400 72"
    fill="none"
    preserveAspectRatio="xMidYMid slice"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <circle cx="348" cy="36" r="56" stroke="white" strokeOpacity="0.08" strokeWidth="1" />
    <circle cx="348" cy="36" r="36" stroke="white" strokeOpacity="0.07" strokeWidth="1" strokeDasharray="3 5" />
    <ellipse cx="348" cy="36" rx="18" ry="56" stroke="white" strokeOpacity="0.06" strokeWidth="1" />
    <path
      d="M110 58C182 14 268 12 336 34"
      stroke="#38BDF8"
      strokeOpacity="0.28"
      strokeWidth="1.4"
      strokeDasharray="4 5"
      strokeLinecap="round"
      className="ai-route-dash"
    />
    <circle cx="336" cy="34" r="3" fill="#F58A27" fillOpacity="0.7" />
    <circle cx="110" cy="58" r="2.2" fill="#38BDF8" fillOpacity="0.55" />
  </svg>
);

/**
 * Editorial travel-concierge mini-illustration for the Azmeel AI welcome card.
 * Pairs the friendly concierge avatar with animated clouds, flight arc, globe horizon, and jet.
 */
export const AiWelcomeIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 360 112"
    fill="none"
    className={`w-full h-auto block ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="az-ai-sky" x1="0" y1="0" x2="360" y2="112" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0E2247" />
        <stop offset="55%" stopColor="#1A438B" />
        <stop offset="100%" stopColor="#0E7490" />
      </linearGradient>
      <radialGradient id="az-ai-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(180 62) rotate(90) scale(52 96)">
        <stop stopColor="#38BDF8" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#0E2247" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Sky background */}
    <rect width="360" height="112" fill="url(#az-ai-sky)" />
    <rect width="360" height="112" fill="url(#az-ai-glow)" />

    {/* Subtle horizon globe curve */}
    <ellipse cx="180" cy="148" rx="195" ry="62" fill="#FFFFFF" fillOpacity="0.08" />
    <ellipse cx="180" cy="148" rx="195" ry="62" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" />

    {/* Minimalist skyline / arch silhouettes */}
    <g fill="#FFFFFF" fillOpacity="0.1">
      <rect x="44" y="76" width="12" height="28" rx="2" />
      <rect x="59" y="66" width="14" height="38" rx="2" />
      <path d="M290 104V72C290 66 294 62 300 62C306 62 310 66 310 72V104H290Z" />
      <rect x="314" y="78" width="13" height="26" rx="2" />
    </g>

    {/* Soft clouds */}
    <g fill="#FFFFFF" fillOpacity="0.18">
      <path d="M22 46C22 42 25 39 29 39C30.4 35.5 33.8 33 37.8 33C43 33 47.2 37.2 47.2 42.4C49.5 42.8 51.2 44.7 51.2 47C51.2 49.5 49.2 51.5 46.7 51.5H27C24.2 51.5 22 49.1 22 46Z" />
      <path d="M304 34C304 30.8 306.5 28.2 309.7 28.2C311 25.4 313.8 23.4 317 23.4C321.2 23.4 324.6 26.8 324.6 31C326.8 31.3 328.5 33.1 328.5 35.3C328.5 37.6 326.6 39.5 324.3 39.5H309.2C306.3 39.5 304 37.1 304 34Z" />
    </g>

    {/* Animated dashed flight arc */}
    <path
      d="M28 84C98 16 258 14 334 62"
      stroke="#FBBF24"
      strokeOpacity="0.55"
      strokeWidth="1.6"
      strokeDasharray="5 6"
      strokeLinecap="round"
      className="ai-route-dash"
    />
    <circle cx="28" cy="84" r="3" fill="#F58A27" />
    <circle cx="334" cy="62" r="3.5" fill="#38BDF8" />

    {/* Gliding miniature jet */}
    <g className="ai-plane-glide">
      <path
        d="M274 29L289 35L278 42L279.5 49L272 42.5L261.5 45L268 37L264.5 30.5L274 29Z"
        fill="#FFFFFF"
      />
      <path
        d="M274 29L289 35L272 38.5L274 29Z"
        fill="#F58A27"
      />
    </g>

    {/* Subtle orbital rings behind the concierge avatar */}
    <circle cx="180" cy="58" r="38" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="3 5" />
    <circle cx="180" cy="58" r="31" fill="#0E2247" fillOpacity="0.35" stroke="#F58A27" strokeOpacity="0.45" strokeWidth="1.2" />

    {/* Floating central concierge bust */}
    <g className="ai-avatar-float">
      <circle cx="180" cy="58" r="24" fill="#FFFFFF" />
      <circle cx="180" cy="58" r="22" fill="#0E2247" />
      {/* Headset band */}
      <path
        d="M164 53C165.4 45 172 40 180 40C188 40 194.6 45 196 53"
        stroke="#F58A27"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Blazer shoulders */}
      <path
        d="M165 73.5C166.6 66 172.8 62.4 180 62.4C187.2 62.4 193.4 66 195 73.5C191.2 77.6 185.8 80 180 80C174.2 80 168.8 77.6 165 73.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M167.2 75C168.5 68.4 172.6 64.4 177.5 63.4L180 70.6L182.5 63.4C187.4 64.4 191.5 68.4 192.8 75C189.2 78.2 184.8 80 180 80C175.2 80 170.8 78.2 167.2 75Z"
        fill="#1A438B"
      />
      <path d="M178.1 63.6L180 72L181.9 63.6H178.1Z" fill="#0E7490" />
      <circle cx="186" cy="69.5" r="1.7" fill="#F58A27" />
      {/* Neck & Head */}
      <rect x="176.8" y="59.4" width="6.4" height="5" rx="2.5" fill="#F3D2B8" />
      <circle cx="180" cy="53.6" r="8.6" fill="#F9DFCA" />
      {/* Hair sweep */}
      <path
        d="M171.8 52.3C172 46.6 175.7 43.8 180.4 43.8C184.8 43.8 188.1 46.2 188.3 51.6C186.4 49.4 183.8 48.2 180.5 48.2C176.9 48.2 174 49.6 171.8 52.3Z"
        fill="#0E2247"
      />
      {/* Headset earcups & boom mic */}
      <rect x="169" y="51.2" width="3.6" height="6.8" rx="1.8" fill="#F58A27" />
      <rect x="187.4" y="51.2" width="3.6" height="6.8" rx="1.8" fill="#F58A27" />
      <path
        d="M189.2 57.2C189 60.2 186.4 61.2 182.4 60.9"
        stroke="#F58A27"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="181.8" cy="60.9" r="1.3" fill="#FBBF24" />
      {/* Welcoming face */}
      <circle cx="176.8" cy="54.2" r="1.25" fill="#0E2247" />
      <circle cx="183.2" cy="54.2" r="1.25" fill="#0E2247" />
      <path
        d="M177 57.7C177.9 58.8 178.9 59.3 180 59.3C181.1 59.3 182.1 58.8 183 57.7"
        stroke="#0E2247"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </g>

    {/* Subtle decorative destination pins */}
    <circle cx="96" cy="52" r="2.2" fill="#FBBF24" fillOpacity="0.85" />
    <circle cx="242" cy="36" r="2" fill="#38BDF8" fillOpacity="0.8" />
    <circle cx="132" cy="30" r="1.6" fill="#FFFFFF" fillOpacity="0.5" />
  </svg>
);

/**
 * Playful animated flight-path thinking indicator shown while Azmeel AI prepares a reply.
 */
export const AiFlightThinkingLoader: React.FC<{ className?: string }> = ({
  className = 'w-20 h-6',
}) => (
  <svg
    viewBox="0 0 96 28"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M6 20C28 6 62 6 90 18"
      stroke="#0E7490"
      strokeOpacity="0.45"
      strokeWidth="1.6"
      strokeDasharray="4 5"
      strokeLinecap="round"
      className="ai-route-dash"
    />
    <circle cx="6" cy="20" r="2.5" fill="#1A438B" />
    <circle cx="90" cy="18" r="2.5" fill="#F58A27" />
    <g className="ai-plane-glide">
      <path
        d="M49 7L60 11L51 15L52 20L46.5 15.5L39 17.5L43.5 12L41 7.5L49 7Z"
        fill="#1A438B"
      />
      <path
        d="M49 7L60 11L46.5 12.8L49 7Z"
        fill="#F58A27"
      />
    </g>
  </svg>
);

/**
 * Editorial fine-line & duotone travel watermark for dark-navy banners and heroes:
 * Subtle globe meridians, dashed flight-path arc, paper-plane vector, and compass rose.
 */
export const TravelBannerWatermark: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 720 260"
    fill="none"
    preserveAspectRatio="xMidYMid slice"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    {/* Subtle meridian rings */}
    <circle
      cx="590"
      cy="130"
      r="148"
      stroke="white"
      strokeOpacity="0.06"
      strokeWidth="1.2"
    />
    <circle
      cx="590"
      cy="130"
      r="102"
      stroke="white"
      strokeOpacity="0.07"
      strokeWidth="1"
      strokeDasharray="4 6"
    />
    <ellipse
      cx="590"
      cy="130"
      rx="56"
      ry="148"
      stroke="white"
      strokeOpacity="0.05"
      strokeWidth="1"
    />

    {/* Flight arc across banner */}
    <path
      d="M40 215C185 88 380 56 566 116"
      stroke="#38BDF8"
      strokeOpacity="0.22"
      strokeWidth="1.5"
      strokeDasharray="5 6"
      strokeLinecap="round"
    />
    <circle cx="40" cy="215" r="3.5" fill="#F58A27" fillOpacity="0.5" />
    <circle cx="566" cy="116" r="4" fill="#38BDF8" fillOpacity="0.55" />

    {/* Minimalist airplane silhouette along the arc */}
    <path
      d="M342 74L356 79L345 86L347 93L339 87L329 90L335 82L331 75L342 74Z"
      fill="#F58A27"
      fillOpacity="0.45"
    />

    {/* Fine-line compass rose */}
    <g transform="translate(632 52)" opacity="0.22">
      <circle cx="0" cy="0" r="20" stroke="white" strokeWidth="1" />
      <path
        d="M0 -24V24M-24 0H24"
        stroke="white"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <path
        d="M0 -11L3 0L0 11L-3 0Z"
        fill="#F58A27"
      />
    </g>
  </svg>
);

/**
 * Dotted flight-route SVG connector placed behind horizontal 3-step / 4-step grids on desktop.
 */
export const RouteStepConnector: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 900 44"
    fill="none"
    preserveAspectRatio="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M40 24C190 4 310 40 450 22C590 4 710 40 860 20"
      stroke="#0E7490"
      strokeOpacity="0.28"
      strokeWidth="1.75"
      strokeDasharray="6 6"
      strokeLinecap="round"
    />
    <circle cx="40" cy="24" r="4" fill="#1A438B" fillOpacity="0.4" />
    <circle cx="450" cy="22" r="4" fill="#F58A27" fillOpacity="0.65" />
    <circle cx="860" cy="20" r="4" fill="#0E7490" fillOpacity="0.55" />
  </svg>
);

/**
 * Editorial duotone travel illustration for empty search / filter states.
 */
export const EmptyTravelIllustration: React.FC<{ className?: string }> = ({
  className = 'w-28 h-24',
}) => (
  <svg
    viewBox="0 0 140 112"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="70" cy="96" rx="46" ry="7" fill="#E2E8F0" />
    {/* Passport / Map card */}
    <rect
      x="32"
      y="24"
      width="56"
      height="66"
      rx="10"
      fill="#FFFFFF"
      stroke="#CBD5E1"
      strokeWidth="1.6"
    />
    <rect x="42" y="36" width="24" height="5" rx="2.5" fill="#1A438B" fillOpacity="0.2" />
    <path
      d="M42 54C50 47 58 63 74 52"
      stroke="#0E7490"
      strokeWidth="1.8"
      strokeDasharray="3.5 3.5"
      strokeLinecap="round"
    />
    <circle cx="42" cy="54" r="2.5" fill="#F58A27" />
    <circle cx="74" cy="52" r="2.5" fill="#1A438B" />
    <rect x="42" y="70" width="36" height="4" rx="2" fill="#E2E8F0" />
    <rect x="42" y="78" width="24" height="4" rx="2" fill="#E2E8F0" />

    {/* Magnifying glass / Compass */}
    <circle
      cx="93"
      cy="60"
      r="19"
      fill="#EBF1FA"
      stroke="#1A438B"
      strokeWidth="2"
    />
    <path
      d="M107 74L118 85"
      stroke="#1A438B"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M93 48L96.2 56.8L105 60L96.2 63.2L93 72L89.8 63.2L81 60L89.8 56.8L93 48Z"
      fill="#F58A27"
    />
  </svg>
);
