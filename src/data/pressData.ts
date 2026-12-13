export type MilestoneStatus = 'planned' | 'in_progress' | 'completed';
export type GalleryCategory = 'formal' | 'facebook' | 'automotive' | 'lifestyle' | 'esports';
export type PartnerPlatformFilter = 'all' | 'facebook' | 'youtube' | 'press';
export type StrategyCategory =
  | 'events'
  | 'press'
  | 'media'
  | 'infrastructure'
  | 'thought_leadership'
  | 'audience_growth'
  | 'brand_revenue'
  | 'cross_platform';

export interface PressImageAsset {
  id: string;
  src: string;
  title: string;
  caption: string;
  category: GalleryCategory;
  aspect: 'wide' | 'square';
  resolutionLabel: string;
  usageNote: string;
  connectedFormalSrc?: string;
  connectedFacebookSrc?: string;
  sourceOrigin?: 'Formal Studio';
}

export interface StrategyActionItem {
  id: string;
  title: string;
  detail: string;
  targetOutlets: string;
  defaultStatus: MilestoneStatus;
}

export interface StrategyPillar {
  id: string;
  number: string;
  category: StrategyCategory;
  title: string;
  summary: string;
  rationale: string;
  actions: StrategyActionItem[];
}

export interface OutletTarget {
  id: string;
  name: string;
  section: string;
  dhakaHub: string;
  partnerType: 'Facebook & YouTube' | 'National Press & Digital' | 'YouTube & Facebook Podcast';
  platforms: ('Facebook' | 'YouTube' | 'Print / Web')[];
  format: string;
  angleFit: string;
  contactRole: string;
}

export interface PitchTemplate {
  id: string;
  label: string;
  subjectLine: string;
  hookSummary: string;
  bodyParagraphs: string[];
}

export interface VerificationChecklistItem {
  id: string;
  label: string;
  description: string;
  defaultChecked: boolean;
}

export interface OutreachLogEntry {
  id: string;
  outlet: string;
  section: string;
  angle: string;
  date: string;
  status: MilestoneStatus;
}

export interface PromoPackage {
  id: string;
  title: string;
  channels: string;
  turnaround: string;
  summary: string;
  deliverables: string[];
  idealFor: string;
}

export interface PromoInquiry {
  id: string;
  brandName: string;
  contactInfo: string;
  packageId: string;
  platform: 'Facebook & YouTube' | 'Facebook Page' | 'YouTube Channel';
  budgetRange: string;
  brief: string;
  createdAt: string;
}

export interface PressFaqItem {
  id: string;
  topic: string;
  question: string;
  answer: string;
}

export interface ExtraSocialAccount {
  id: string;
  platform: string;
  handle: string;
  url: string;
}

export const DEFAULT_SOCIAL_LINKS = {
  youtube: 'https://www.youtube.com/@blameriad',
  instagram: 'https://www.instagram.com/blameriad',
  tiktok: 'https://www.tiktok.com/@blameriad',
  imdb: '',
};

export const CREATOR_PROFILE = {
  brandName: 'Blame Riad',
  roleTitle: 'Digital Creator & Vlogger',
  roles: [
    'Digital Creator & Vlogger',
    'High-Performance Brand Division',
    'Automotive & Moto Storyteller',
    'Brand Campaign Strategist',
  ],
  bornIn: 'Dhaka, Bangladesh',
  presentAddress: 'Dhaka, Bangladesh',
  permanentAddress: 'Pabna, Bangladesh',
  primaryPlatform: 'Facebook Page, YouTube & Community Group',
  facebookPageName: 'Blame Riad',
  facebookCategory: 'Digital Creator & Vlogger',
  origin: 'Bangladesh',
  primaryFocus: 'Lifestyle Vlogging, Motorcycles & Mobile Gaming',
  secondaryInterests: 'Automotive Culture, Ride Vlogs & Brand Campaigns',
  publicStanding: 'Clean Record (Zero Disputes or Bans)',
  contactWhatsApp: '01336556060',
  contactPhone: '01816232419',
  whatsappHref: 'https://wa.me/8801336556060',
  telWhatsAppHref: 'tel:+8801336556060',
  telPhoneHref: 'tel:+8801816232419',
  officialShortUrl: 'https://is.gd/blameriad',
  backupShortUrl: 'https://v.gd/blameriad',
  shortBiography:
    "A division of the 'Blame Riad' brand produces high-performance versions of its standard models, known for precision engineering and thrilling dynamic performance. Born in Dhaka with roots in Pabna and presently based in Dhaka, 'Blame Riad' is also widely recognized as a digital creator and vlogger.",
  detailBiography: [
    "Blame Riad's division produces high-performance variants of their regular models, known for their precision engineering and exhilarating driving dynamics—bringing that same performance-driven discipline into digital production, automotive storytelling, and brand collaborations.",
    "Born in Dhaka, maintaining permanent family roots in Pabna, and presently operating out of Dhaka, Bangladesh, Blame Riad has grown into a recognizable Digital Creator and Vlogger (@blameriad) across Facebook and YouTube.",
    "From highway motorcycle ride vlogs and executive automotive visuals to Bengali lifestyle storytelling, Garena Free Fire community rooms, and direct commercial campaigns, every release pairs authentic Bangladeshi culture with clean, reliable production standards.",
  ],
  careerHighlights: [
    {
      id: 'hl-division',
      period: 'Brand & Engineering',
      title: 'Blame Riad High-Performance Division',
      description:
        "Produces high-performance variants of regular models recognized for precision engineering, calibrated control, and exhilarating driving dynamics.",
    },
    {
      id: 'hl-creator',
      period: 'Digital Creator & Vlogger',
      title: 'Cross-Platform Bengali Creator Hub (@blameriad)',
      description:
        'Built an engaged Bengali-language audience across Facebook Page, YouTube, Instagram, and TikTok with lifestyle vlogs, reels, and community updates.',
    },
    {
      id: 'hl-auto',
      period: 'Automotive & Moto',
      title: 'Street Motorcycle & Executive Automotive Features',
      description:
        'Created signature ride stories and editorial features centered on Yamaha FZ V3, Suzuki Gixxer, Apache RTR, and executive sedan productions.',
    },
    {
      id: 'hl-ads',
      period: 'Partnerships & Gaming',
      title: 'Brand Promotional Campaigns & Custom Rooms',
      description:
        'Delivered measurable ad integrations for Bangladeshi brands alongside interactive Garena Free Fire community tournaments and live broadcasts.',
    },
  ],
  aboutBlameVerse: `আমি কে ???
ধূসর সময়ের অনিকেত প্রান্তরে 
ছাড় পোকাদের সংসারে,বইয়ের ভাজে ভাজে 
চিরকুটে লেখা আছে ..........
পড়ে নিও !!!

.
কি দরকার নিজেকে মেলিয়ে ধরার ?
যখন জানি ,
দিনশেষে আমি একাই!!!

.
এই মহাবিশ্বের এক টুকরো সত্তা, 
যার আছে কিছু নিজস্বতা, দুই ফোঁটা 
রহস্য ও দিগন্ত বিস্তৃত ভালোবাসা !!!

.
শত বৎসরের সাধনার ধন হয়তো নই,আমি..
তবে বিনা সাধনায় পাওয়ার মতো 
ছেলেও আমি নই...........`,
  aboutBlameVerses: [
    {
      id: 'deep-solitude',
      label: 'গভীর জীবনবোধ ও একাকীত্ব',
      title: 'গভীর জীবনবোধ ও একাকীত্বের সুর',
      subtitle: 'সবচেয়ে মানানসই',
      text: `আমি আসলে কেউ নই... হয়তো এক ফোঁটা শ্রাবণ, যা ঝরে পড়ার আগেই বাষ্প হয়ে যায়। চেনা শহরের অচেনা গলিতে, পুরনো ডায়েরির হলদে পাতায় ধুলোবমে জমে থাকা কিছু কাটাকুটি... পারলে কখনো পড়ে নিও!

নিজের সবটুকু উজাড় করে কী লাভ, যখন জানি ছায়াটাও আলো ফুরোলে হাত ছেড়ে দেয়? আমি এই অনন্ত মহাবিশ্বের এক নিঃশব্দ দর্শক, যার পকেটে একমুঠো অবহেলা আর বুকে এক আকাশ গোপন মায়া।

নিখুঁত মানুষ হয়তো আমি নই, তবে সস্তা আবেগে হারিয়ে যাওয়ার মতো বালির ঘরও আমি নই।`,
    },
    {
      id: 'mysterious-poetic',
      label: 'রহস্যময় ও কাব্যিক',
      title: 'একটু রহস্যময় ও কাব্যিক',
      subtitle: 'Poetic Edition',
      text: `কখনো ভেবেছ আমি কে? মেঘের খাঁচায় বন্দি কোনো যাযাবর হাওয়া, নাকি হেডফোনের লুপে চলতে থাকা কোনো বিষণ্ণ সুর? টেবিলের কোণে পড়ে থাকা আধপোড়া সিগারেটের ছাইয়ের মতো কিছু কথা লুকিয়ে রেখেছি... সময় হলে খুঁজে নিও!

নিজেকে সস্তা করার কোনো মানে হয় না, দিনশেষে তো আমরা সবাই নিজের নিজের অন্ধকার ঘরে এক একটা দ্বীপ। বিশাল এই শূন্যতায় আমি এক টুকরো অবাধ্য জোনাকি, যার ডানায় কিছুটা জেদ আর চোখে দিগন্তজোড়া আকুলতা।

আকাশের চাঁদ হয়তো আমি নই, তবে অবহেলায় কুড়িয়ে নেওয়ার মতো পথের পাথরও আমি নই।`,
    },
    {
      id: 'self-respect',
      label: 'আত্মসম্মান ও ব্যক্তিত্ব',
      title: 'আত্মসম্মান ও ব্যক্তিত্বের বহিঃপ্রকাশ',
      subtitle: 'সংক্ষিপ্ত ও ধারালো',
      text: `আমি কে, তা জানতে হলে বুকপকেটের ছেঁড়া চিরকুটটা পড়তে হবে... যেখানে লেখা আছে, 'সবাইকে আপন ভাবতে নেই!' কী দরকার নিজেকে সঁপে দেওয়ার, যখন শেষ ট্রেনে একাই ফিরতে হবে?

এই কোলাহলের মাঝে আমি এক পশলা নীরবতা, যার নিজস্ব কিছু নিয়ম আছে, কিছুটা রহস্য আছে আর আছে এক সমুদ্র পবিত্র ভালোবাসা।

কারো জীবনের শ্রেষ্ঠ প্রাপ্তি হয়তো আমি নই, তবে বিনা পরিশ্রমে পেয়ে হাতছাড়া করার মতো খেলনাও আমি নই!`,
    },
    {
      id: 'original',
      label: 'মূল চিরকুট',
      title: 'About Blame · মূল চিরকুট',
      subtitle: 'Original Verse',
      text: `আমি কে ???
ধূসর সময়ের অনিকেত প্রান্তরে 
ছাড় পোকাদের সংসারে,বইয়ের ভাজে ভাজে 
চিরকুটে লেখা আছে ..........
পড়ে নিও !!!

.
কি দরকার নিজেকে মেলিয়ে ধরার ?
যখন জানি ,
দিনশেষে আমি একাই!!!

.
এই মহাবিশ্বের এক টুকরো সত্তা, 
যার আছে কিছু নিজস্বতা, দুই ফোঁটা 
রহস্য ও দিগন্ত বিস্তৃত ভালোবাসা !!!

.
শত বৎসরের সাধনার ধন হয়তো নই,আমি..
তবে বিনা সাধনায় পাওয়ার মতো 
ছেলেও আমি নই...........`,
    },
  ],
  biographicalSummary:
    "A division of the 'Blame Riad' brand produces high-performance versions of its standard models, known for precision engineering and thrilling dynamic performance. Born in Dhaka with permanent roots in Pabna and currently based in Dhaka, Blame Riad is also a well-known Bangladeshi digital creator and vlogger across Facebook and YouTube.",
  privacyNote:
    'Exact legal name, birth date, and formal educational background are intentionally kept private in accordance with creator privacy preferences.',
  sections: [
    {
      id: 'career',
      title: 'Career, Vlogging & Brand Collaborations',
      items: [
        {
          heading: 'Digital Creator & Vlogger (Blame Riad — Present)',
          body: 'Operates his primary public presence on Facebook and YouTube under the creator & vlogger identity "Blame Riad". Regularly publishes Bengali lifestyle vlogs, motorcycle road stories, automotive photography, gaming clips, and engaging sponsored brand integrations.',
        },
        {
          heading: 'Facebook Community & Promotional Brand Campaigns',
          body: 'Partners with lifestyle, automotive, tech, and mobile gaming brands for dedicated promotional ad reels, vlog integrations, product unboxings, and Dhaka community activations—delivering measurable engagement across Bangladeshi audiences.',
        },
      ],
    },
    {
      id: 'other-works',
      title: 'Other Works & Scope',
      items: [
        {
          heading: 'Independent Creator & Commercial Media Scope',
          body: 'While independent of mainstream film or television drama productions, Blame Riad operates as a full-scope independent digital creator, lifestyle & moto vlogger, and commercial promotional talent for brands across Bangladesh.',
        },
      ],
    },
    {
      id: 'personal-record',
      title: 'Personal Interests & Public Record',
      items: [
        {
          heading: 'Automotive & Motorcycle Vlogging Culture',
          body: 'Alongside digital gaming and Bengali lifestyle vlogging, his feeds showcase street motorcycles, highway ride vlogs, and South Asian automotive enthusiasm.',
        },
        {
          heading: 'Brand-Safe & Neutral Public Posture',
          body: 'Maintains a non-political, non-sectarian entertainment and lifestyle focus across all Facebook and YouTube channels, ensuring a brand-safe environment for sponsors and media partners.',
        },
        {
          heading: 'Controversies & Regulatory Standing',
          body: 'None. Maintains a clean, professional digital presence completely free of media scandals, legal disputes, or platform bans.',
        },
      ],
    },
  ],
};

export const PROMO_PACKAGES: PromoPackage[] = [
  {
    id: 'fb-reel-vlog',
    title: 'Facebook Promotional Reel & Vlog Integration',
    channels: 'Facebook Page (Reels + Feed)',
    turnaround: '3–5 Business Days',
    summary:
      'High-retention Bengali lifestyle or studio-hosted promotional video crafted natively for the Blame Riad Facebook audience.',
    deliverables: [
      '60–90s vertical Facebook Reel + feed video',
      'Direct brand callout, caption copy & CTA link',
      '24-hour pinned comment & Story swipe/link amplification',
    ],
    idealFor: 'App launches, fashion & lifestyle brands, e-commerce offers, tech gadgets',
  },
  {
    id: 'moto-auto-spotlight',
    title: 'Motorcycle & Automotive Vlog Spotlight',
    channels: 'Facebook + YouTube',
    turnaround: '5–7 Business Days',
    summary:
      'On-road ride vlog, product demonstration, and visual feature tailored for bike gear, lubricants, helmets, and automotive brands.',
    deliverables: [
      'Dedicated ride vlog segment or product test feature',
      'Cross-posted Facebook video + YouTube Shorts/Vlog cut',
      '2 high-resolution editorial brand stills for sponsor reuse',
    ],
    idealFor: 'Motorcycles, helmets & riding gear, engine oils, auto accessories',
  },
  {
    id: 'cross-platform-bundle',
    title: 'Full Cross-Platform Creator Campaign',
    channels: 'Facebook + YouTube + Stories',
    turnaround: '7 Business Days',
    summary:
      'Comprehensive creator & vlogger campaign maximizing reach across both Facebook and YouTube with coordinated storytelling.',
    deliverables: [
      'Dedicated YouTube vlog integration + pinned description link',
      'Native Facebook Page promotional video + community poll',
      'Co-branded creator rights for 30 days of paid whitelisting',
    ],
    idealFor: 'Telecom plans, gaming brands, FMCG launches, Dhaka retail campaigns',
  },
  {
    id: 'dhaka-live-activation',
    title: 'Dhaka Event Appearance & Live Ad Activation',
    channels: 'On-Site Dhaka + Facebook Live',
    turnaround: 'Scheduled Date',
    summary:
      'In-person brand store launch coverage, Dhaka expo appearance, or sponsored Facebook Live gaming & giveaway broadcast.',
    deliverables: [
      'On-site Dhaka event coverage vlog & creator attendance',
      'Interactive Facebook Live announcement or custom room event',
      'Post-event highlight reel with brand attribution',
    ],
    idealFor: 'Dhaka store openings, Dhaka ICT/auto expos, gaming tournaments',
  },
];

export const PRESS_ASSETS: PressImageAsset[] = [
  {
    id: 'riad-formal-suit-studio',
    src: '/src/assets/images/riad_sameface_suit_studio_1795607015592.jpg',
    title: 'Executive Charcoal Suit Studio Portrait',
    caption: 'Blame Riad in a tailored charcoal formal suit, crisp white dress shirt, and charcoal silk tie in an architectural studio.',
    category: 'formal',
    aspect: 'wide',
    resolutionLabel: 'Executive Suit · Editorial',
    usageNote: 'Primary executive headshot representing the Blame Riad brand.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-sedan-front',
    src: '/src/assets/images/riad_formal_sedan_front_1796643714723.jpg',
    title: 'Charcoal-Navy Bespoke Suit & White Sedan',
    caption: 'Blame Riad in a tailored charcoal-navy two-piece formal suit, crisp white dress shirt, silk necktie, and Oxford dress shoes beside a white sedan.',
    category: 'automotive',
    aspect: 'square',
    resolutionLabel: 'Executive Suit · Automotive',
    usageNote: 'Executive formal automotive portrait for brand & sponsor campaigns.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-sedan-profile',
    src: '/src/assets/images/riad_formal_sedan_profile_1796643716018.jpg',
    title: 'Midnight-Black Formal Suit — Bridge Profile',
    caption: 'Blame Riad in a tailored midnight-black formal suit, white dress shirt, metallic timepiece, and black leather Oxford shoes on an open bridge.',
    category: 'automotive',
    aspect: 'square',
    resolutionLabel: 'Executive Suit · Automotive',
    usageNote: 'Formal executive profile beside the white sedan.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-sedan-arms',
    src: '/src/assets/images/riad_formal_sedan_arms_1796643716104.jpg',
    title: 'Slate-Navy Formal Blazer — Highway Sedan Feature',
    caption: 'Blame Riad in a tailored slate-navy blazer over a crisp black dress shirt and tailored charcoal trousers in front of the white sedan.',
    category: 'automotive',
    aspect: 'square',
    resolutionLabel: 'Formal Blazer · Automotive',
    usageNote: 'Signature celebration portrait in formal automotive attire.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-cafe-blazer',
    src: '/src/assets/images/riad_formal_cafe_blazer_1796643716736.jpg',
    title: 'Structured Charcoal Blazer — Modern Lounge',
    caption: 'Blame Riad seated in a tailored charcoal-black formal blazer, black dress shirt, and silver watch under warm amber and blue ambient light.',
    category: 'lifestyle',
    aspect: 'square',
    resolutionLabel: 'Formal Blazer · Editorial',
    usageNote: 'Evening formal lounge editorial portrait.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-hilltop-blazer',
    src: '/src/assets/images/riad_formal_hilltop_blazer_1796643717060.jpg',
    title: 'Navy Formal Blazer & White Shirt — Mountain Crest',
    caption: 'Blame Riad wearing a tailored navy-blue formal blazer, crisp open-collar white dress shirt, and dark dress trousers against green mountain peaks.',
    category: 'lifestyle',
    aspect: 'square',
    resolutionLabel: 'Formal Blazer · Outdoor',
    usageNote: 'Outdoor editorial portrait in tailored formal blazer attire.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-ridge-blazer',
    src: '/src/assets/images/riad_formal_ridge_blazer_1796643718629.jpg',
    title: 'Charcoal-Navy Blazer & Oxford Shoes — Valley Vista',
    caption: 'Full-length formal outdoor look featuring Blame Riad in a charcoal-navy blazer, white dress shirt, tailored trousers, and Oxford shoes overlooking a green valley.',
    category: 'lifestyle',
    aspect: 'square',
    resolutionLabel: 'Formal Blazer · Panorama',
    usageNote: 'Full-length scenic portrait in tailored formal blazer attire.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-suit-classic',
    src: '/src/assets/images/riad_formal_suit_studio_1795601216224.jpg',
    title: 'Tailored Black Suit & Silver Watch Portrait',
    caption: 'Blame Riad seated in a classic charcoal-black tailored suit with white dress shirt and metallic timepiece.',
    category: 'formal',
    aspect: 'wide',
    resolutionLabel: 'Executive Suit · Studio',
    usageNote: 'Official executive portrait for brand pitches and About Blame dossier.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-sameface-booth-suit',
    src: '/src/assets/images/riad_sameface_booth_suit_1795607042931.jpg',
    title: 'Midnight-Navy Three-Piece Courtyard Suit',
    caption: 'Blame Riad in a tailored midnight-navy three-piece formal suit outdoors beside a classic red telephone booth at dusk.',
    category: 'formal',
    aspect: 'wide',
    resolutionLabel: 'Three-Piece Suit · Dusk',
    usageNote: 'Signature evening formal portrait.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-sameface-bridge-suit',
    src: '/src/assets/images/riad_sameface_bridge_suit_1795607018325.jpg',
    title: 'Charcoal Blazer & White Dress Shirt — River Bridge',
    caption: 'Blame Riad dressed in a structured charcoal blazer and open-collar white dress shirt overlooking the river bridge skyline.',
    category: 'formal',
    aspect: 'wide',
    resolutionLabel: 'Formal Blazer · Skyline',
    usageNote: 'Outdoor Dhaka skyline formal editorial portrait.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-sameface-blazer-bridge',
    src: '/src/assets/images/riad_sameface_blazer_bridge_1795607017651.jpg',
    title: 'Charcoal-Navy Blazer & Black Dress Shirt — Evening Balcony',
    caption: 'Blame Riad wearing a tailored charcoal-navy formal blazer over a crisp black dress shirt on an evening glass balcony.',
    category: 'formal',
    aspect: 'wide',
    resolutionLabel: 'Formal Blazer · Evening',
    usageNote: 'Approved for evening media interviews and podcast speaker cards.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-sameface-river-blazer',
    src: '/src/assets/images/riad_sameface_river_blazer_1795607043723.jpg',
    title: 'Navy Blazer & White Shirt — Scenic Riverbank',
    caption: 'Blame Riad in a dark navy formal blazer and open-collar white dress shirt along a scenic Bangladeshi riverbank.',
    category: 'formal',
    aspect: 'square',
    resolutionLabel: 'Formal Blazer · Riverbank',
    usageNote: 'Editorial outdoor formal look.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-blazer-lights-closeup',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_3.29.43_AM_124ebcf0.jpeg',
    title: 'Black Blazer & Khaki Dress Shirt — Golden Lights',
    caption: 'Blame Riad in a tailored black formal blazer, khaki dress shirt, and leather dress belt beneath glowing golden courtyard lights.',
    category: 'lifestyle',
    aspect: 'square',
    resolutionLabel: 'Formal Blazer · Evening',
    usageNote: 'Evening formal appearance portrait for Blame Riad brand & creator features.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-blazer-courtyard-full',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_3.29.42_AM_9f051f50.jpeg',
    title: 'Full-Length Formal Blazer — Illuminated Courtyard',
    caption: 'Full-length formal look featuring Blame Riad in a black blazer, tailored trousers, and khaki dress shirt under warm evening string lights.',
    category: 'lifestyle',
    aspect: 'square',
    resolutionLabel: 'Formal Blazer · Full Length',
    usageNote: 'Formal venue appearance look for Dhaka events.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-blazer-bokeh-portrait',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_3.29.39_AM__1__b029e384.jpeg',
    title: 'Evening Blazer Portrait — Golden Bokeh',
    caption: 'Clean medium-close formal portrait of Blame Riad wearing a crisp black blazer and khaki dress shirt under golden bokeh.',
    category: 'formal',
    aspect: 'square',
    resolutionLabel: 'Formal Blazer · Portrait',
    usageNote: 'Approved Formal Look portrait for guest cards and sponsor decks.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-blazer-selfie-lights',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_3.29.41_AM_06ede437.jpeg',
    title: 'Night Event Blazer Look — Ambient Lights',
    caption: 'Blame Riad in tailored black formal blazer under deep blue and golden courtyard illumination.',
    category: 'lifestyle',
    aspect: 'square',
    resolutionLabel: 'Formal Blazer · Event',
    usageNote: 'Evening formal appearance frame.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-blazer-hall-table',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_3.29.39_AM_8b90f755.jpeg',
    title: 'Tailored Black Blazer — Indoor Auditorium Look',
    caption: 'Blame Riad in a crisp black formal blazer and khaki dress shirt inside a timber-and-steel auditorium hall.',
    category: 'lifestyle',
    aspect: 'square',
    resolutionLabel: 'Formal Blazer · Seminar',
    usageNote: 'Official Formal Look indoor event portrait.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-blazer-hall-stand',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_3.29.37_AM_550092db.jpeg',
    title: 'Structured Black Blazer — Seminar Hall Frame',
    caption: 'Standing formal portrait in tailored black blazer, khaki dress shirt, and dark formal trousers inside the seminar hall.',
    category: 'lifestyle',
    aspect: 'square',
    resolutionLabel: 'Formal Blazer · Seminar',
    usageNote: 'Formal Look conference appearance frame.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-panjabi-grey-street',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_3.29.53_AM_48e1cd27.jpeg',
    title: 'Silver-Grey Embroidered Panjabi & Leather Dress Shoes',
    caption: 'Full-length Bangladeshi formal traditional portrait of Blame Riad in a silver-grey Panjabi, dark denim, sunglasses, and black leather dress shoes.',
    category: 'formal',
    aspect: 'square',
    resolutionLabel: 'Traditional Formal · Panjabi',
    usageNote: 'Bangladeshi formal cultural & festive Panjabi portrait.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-formal-panjabi-maroon-mirror',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_3.29.43_AM__1__f561d11e.jpeg',
    title: 'Deep Maroon Embroidered Panjabi — Lounge Portrait',
    caption: 'Blame Riad in a rich maroon embroidered formal Panjabi in an upscale modern lounge.',
    category: 'lifestyle',
    aspect: 'square',
    resolutionLabel: 'Traditional Formal · Lounge',
    usageNote: 'Festive formal Panjabi look.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-car-suit-golden',
    src: '/assets/aistudio/rr_66cb506a.jpg',
    title: 'Navy Suit Executive Sedan Portrait',
    caption: 'Blame Riad in a formal navy tailored suit and dress shirt inside a white executive sedan at golden hour.',
    category: 'automotive',
    aspect: 'square',
    resolutionLabel: 'Executive Suit · Automotive',
    usageNote: 'Executive formal portrait for automotive brand campaigns.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-sameface-sedan-suit',
    src: '/src/assets/images/riad_sameface_sedan_suit_1795607016984.jpg',
    title: 'Midnight-Black Suit & Executive Black Sedan',
    caption: 'Blame Riad in a tailored midnight-black suit, crisp white dress shirt, and silk tie beside a sleek black executive sedan.',
    category: 'automotive',
    aspect: 'wide',
    resolutionLabel: 'Executive Suit · Automotive',
    usageNote: 'Approved for automotive brand partnerships and sponsorship decks.',
    sourceOrigin: 'Formal Studio',
  },
  {
    id: 'riad-sameface-fz-blazer',
    src: '/src/assets/images/riad_sameface_fz_blazer_1795607044473.jpg',
    title: 'Matte-Black Formal Blazer on Yamaha FZ V3',
    caption: 'Blame Riad in a tailored matte-black formal blazer and black dress shirt seated on a blue Yamaha FZ V3 motorcycle.',
    category: 'automotive',
    aspect: 'wide',
    resolutionLabel: 'Formal Blazer · Moto Division',
    usageNote: 'Approved for Dhaka motorcycle media features and automotive collaborations.',
    sourceOrigin: 'Formal Studio',
  },
];

export const STRATEGY_PILLARS: StrategyPillar[] = [
  {
    id: 'pillar-1',
    number: '01',
    category: 'events',
    title: 'Orchestrate High-Impact Community Events',
    summary:
      'Routine Facebook posts and streams rarely earn editorial news coverage. Journalists respond to clear public-interest or regional community hooks.',
    rationale:
      'Outlets like The Daily Star (Shout), Dhaka Tribune, and local tech portals regularly cover youth-led digital charity milestones and grassroots community initiatives.',
    actions: [
      {
        id: 'p1-charity',
        title: 'Host a 24-Hour Charity Live Event via Facebook Page',
        detail:
          'Promote and run a 24-hour community gaming and creator marathon where 100% of viewer donations support verified local causes such as Bangladesh flood relief or winter clothing drives.',
        targetOutlets: 'The Daily Star (Shout) · Dhaka Tribune',
        defaultStatus: 'planned',
      },
      {
        id: 'p1-country-cup',
        title: 'Organize a "Bangladesh vs. India/Nepal" Community Showdown',
        detail:
          'Mobilize players from the Blame Riad Facebook community to host a cross-border Free Fire or PUBG Mobile showdown spotlighting under-the-radar regional talent.',
        targetOutlets: 'Local Esports Portals · Youth Tech Pages',
        defaultStatus: 'planned',
      },
    ],
  },
  {
    id: 'pillar-2',
    number: '02',
    category: 'press',
    title: 'Target Local Tech & Youth Journalists',
    summary:
      'Pitch human-interest and digital-economy story angles to national newspapers rather than requesting generic profile features.',
    rationale:
      'Wikipedia requires significant coverage in reliable, secondary, independent outlets. Bangladeshi national dailies maintain dedicated youth and internet culture desks.',
    actions: [
      {
        id: 'p2-supplements',
        title: 'Map Weekly Youth & Tech Editorial Desks',
        detail:
          'Build direct editorial contacts at Shout (The Daily Star), Swapno Niye (Prothom Alo), and the tech/lifestyle desks of Somoy News and The Business Standard.',
        targetOutlets: 'Shout · Swapno Niye · Business Standard',
        defaultStatus: 'in_progress',
      },
      {
        id: 'p2-story-angle',
        title: 'Pitch the Bangladeshi Digital Creator Economy Angle',
        detail:
          'Frame a concrete story: "How Facebook creators and mobile gamers are building self-reliant digital communities across Bangladesh," featuring Blame Riad as a case study.',
        targetOutlets: 'The Business Standard · Prothom Alo',
        defaultStatus: 'planned',
      },
    ],
  },
  {
    id: 'pillar-3',
    number: '03',
    category: 'media',
    title: 'Collaborate & Guest Star on Established Media',
    summary:
      'Appear on high-authority Bangladeshi podcasts and Dhaka creator/ICT panels whose summaries and press recaps get indexed by Google.',
    rationale:
      'Established talk formats and conference speaker rosters create verifiable third-party digital footprints beyond self-published Facebook feeds.',
    actions: [
      {
        id: 'p3-podcasts',
        title: 'Guest Appearances on Pop-Culture & Creator Podcasts',
        detail:
          'Book guest slots on trending Bangladeshi talk shows such as The ICE Podcast, Gollachut, or local lifestyle & tech review channels that publish indexed episode notes.',
        targetOutlets: 'The ICE Podcast · Gollachut · Tech Reviewers',
        defaultStatus: 'planned',
      },
      {
        id: 'p3-expos',
        title: 'Speak at Dhaka Creator, Automotive & ICT Expos',
        detail:
          'Attend Dhaka ICT expos, youth creator summits, and community gaming events as an invited panelist or guest influencer.',
        targetOutlets: 'Dhaka ICT Expos · Creator Summits',
        defaultStatus: 'planned',
      },
    ],
  },
  {
    id: 'pillar-4',
    number: '04',
    category: 'infrastructure',
    title: 'Establish IMDb & Executive Creator Dossier',
    summary:
      'Present structured, verifiable brand details and formal studio imagery before approaching editors or Google Knowledge Graph curators.',
    rationale:
      'Editors verify whether a Digital Creator operates as a consistent professional brand with unified handles, public metrics, and clean attribution.',
    actions: [
      {
        id: 'p4-presskit',
        title: 'Maintain Official Executive Dossier & Formal Portfolio',
        detail:
          'Keep an accessible official hub showcasing tailored formal portraits of Blame Riad, verified community reach details, and an approved neutral biography.',
        targetOutlets: 'Journalists · Sponsors · Event Hosts',
        defaultStatus: 'completed',
      },
      {
        id: 'p4-imdb',
        title: 'Claim Verified Facebook Badge & Structured Profiles',
        detail:
          'Align the Facebook Digital Creator Page ("Blame Riad") with structured listings on creator directories and an IMDb profile for media or broadcast credits.',
        targetOutlets: 'Facebook Meta Verified · IMDb · Directories',
        defaultStatus: 'planned',
      },
    ],
  },
  {
    id: 'pillar-5',
    number: '05',
    category: 'thought_leadership',
    title: 'Publish Thought-Leadership Articles',
    summary:
      'Contribute co-authored op-eds on Bangladeshi digital creator culture, Bengali social media communities, and mobile gaming standards.',
    rationale:
      'Authoring insightful commentary for open-editorial columns and authoritative regional tech blogs builds an indexed Google News paper trail.',
    actions: [
      {
        id: 'p5-oped',
        title: 'Draft Op-Ed on Bengali Digital Creator Communities',
        detail:
          'Write a practical perspective on how Bengali-language Facebook creators combine lifestyle storytelling, automotive enthusiasm, and mobile gaming to build loyal local communities.',
        targetOutlets: 'Dhaka Tribune Op-Ed · Local Tech Blogs',
        defaultStatus: 'planned',
      },
      {
        id: 'p5-regulation',
        title: 'Co-Author Commentary on Positive Youth Online Spaces',
        detail:
          'Share creator insights on maintaining clean, respectful, and scam-free digital communities for Bangladeshi youth.',
        targetOutlets: 'Business Standard · Tech Portals',
        defaultStatus: 'planned',
      },
    ],
  },
  {
    id: 'pillar-6',
    number: '06',
    category: 'audience_growth',
    title: 'Viral Moto & Bengali Storytelling Growth Engine',
    summary:
      'Scale organic Bangladeshi discovery by pairing high-retention 60s Facebook Reels with highway motorcycle storytelling.',
    rationale:
      'Short-form vertical loops drive 3x higher algorithmic share velocity across Dhaka and regional youth feeds when anchored by signature local bike rides.',
    actions: [
      {
        id: 'p6-hook-reels',
        title: '3-Second Cold-Start Hook Template for Reels',
        detail:
          'Open every Yamaha FZ V3 or lifestyle vlog with an atmospheric cold-start audio hook and bold Bengali story caption to maximize watch-through rate.',
        targetOutlets: 'Facebook Reels · YouTube Shorts',
        defaultStatus: 'in_progress',
      },
      {
        id: 'p6-community-series',
        title: 'Weekly "Dhaka Night Ride & Q&A" Episodic Series',
        detail:
          'Publish a recurring Friday evening series answering follower questions in Bengali while spotlighting scenic Dhaka corridors.',
        targetOutlets: 'Blame Riad Page · Community Group',
        defaultStatus: 'planned',
      },
    ],
  },
  {
    id: 'pillar-7',
    number: '07',
    category: 'brand_revenue',
    title: 'Sponsor Conversion & Promotional Ad Funnel',
    summary:
      'Turn creator reach into measurable sales, app installs, and Meta whitelisting packages for Bangladeshi consumer brands.',
    rationale:
      'Structured campaign tiers (BDT 2K shoutouts to full cross-platform bundles) with clear 7-day telemetry reporting increase repeat brand retainers.',
    actions: [
      {
        id: 'p7-whitelisting',
        title: 'Offer 30-Day Paid Meta Ad Whitelisting Add-On',
        detail:
          'Allow apparel, tech, and automotive partners to boost high-performing Blame Riad promo reels directly via Meta Business Manager.',
        targetOutlets: 'Dhaka E-Commerce · Auto Brands',
        defaultStatus: 'in_progress',
      },
      {
        id: 'p7-case-decks',
        title: 'Package Verified Reach & Link-Click Case Cards',
        detail:
          'Share anonymized post-campaign reach screenshots and story swipe conversion benchmarks directly after each brand drop.',
        targetOutlets: 'Brand Marketing Teams · Agencies',
        defaultStatus: 'completed',
      },
    ],
  },
  {
    id: 'pillar-8',
    number: '08',
    category: 'cross_platform',
    title: 'Facebook-to-YouTube Cross-Platform Content Sync',
    summary:
      'Unify Facebook Page momentum with long-form YouTube vlogs, Instagram Highlights, and unified link attribution.',
    rationale:
      'Cross-pollinating vertical teasers on Facebook & TikTok with deep-dive episodes on YouTube compounds subscriber retention across all channels.',
    actions: [
      {
        id: 'p8-short-to-long',
        title: 'Pin Full YouTube Vlog Links Inside Top Facebook Reels',
        detail:
          'Automatically connect every viral Facebook Reel clip to the extended YouTube vlog cut using tracked is.gd/blameriad short links.',
        targetOutlets: 'Facebook Page · YouTube Channel',
        defaultStatus: 'in_progress',
      },
      {
        id: 'p8-formal-brand-sync',
        title: 'Unify Tailored Formal Visuals Across All Channels',
        detail:
          'Present cohesive executive formal portraits across Facebook Page banners, YouTube community cards, and sponsor pitch decks for instant brand credibility.',
        targetOutlets: 'Facebook Page · YouTube · Album',
        defaultStatus: 'completed',
      },
    ],
  },
];

export const OUTLET_TARGETS: OutletTarget[] = [
  {
    id: 'somoy-digital-dhaka',
    name: 'Somoy TV (Somoy Digital)',
    section: 'Facebook & YouTube Digital Newsroom',
    dhakaHub: 'Bangla Motor, Dhaka',
    partnerType: 'Facebook & YouTube',
    platforms: ['Facebook', 'YouTube', 'Print / Web'],
    format: 'Facebook Live Recap & YouTube Digital Feature',
    angleFit: 'Facebook creator charity drive, community milestone, or youth digital culture brief',
    contactRole: 'Digital Media & Social Producer (Dhaka)',
  },
  {
    id: 'jamuna-digital-dhaka',
    name: 'Jamuna Television (Jamuna Digital)',
    section: 'YouTube & Facebook Youth Desk',
    dhakaHub: 'Pragati Sarani, Dhaka',
    partnerType: 'Facebook & YouTube',
    platforms: ['Facebook', 'YouTube'],
    format: 'Short-Form Reel & YouTube Magazine Feature',
    angleFit: 'Bangladeshi Facebook creators, motorcycle culture, and positive youth gaming',
    contactRole: 'Digital Video & Creator Partnerships Lead (Dhaka)',
  },
  {
    id: 'daily-star-shout',
    name: 'The Daily Star',
    section: 'Shout & Star Digital (Facebook / YouTube)',
    dhakaHub: 'Farmgate, Dhaka',
    partnerType: 'National Press & Digital',
    platforms: ['Print / Web', 'Facebook', 'YouTube'],
    format: 'Weekly Feature + Facebook/YouTube Video Spotlight',
    angleFit: 'Facebook creator community charity drive or Bengali lifestyle profile',
    contactRole: 'Youth & Lifestyle Features Editor (Dhaka)',
  },
  {
    id: 'prothom-alo-swapno',
    name: 'Prothom Alo (Swapno Niye & Digital)',
    section: 'Print, Facebook & YouTube Youth Desk',
    dhakaHub: 'Karwan Bazar, Dhaka',
    partnerType: 'National Press & Digital',
    platforms: ['Print / Web', 'Facebook', 'YouTube'],
    format: 'Bengali Youth Feature + Facebook Watch Interview',
    angleFit: 'Self-reliant Bengali digital creation on Facebook & community trust',
    contactRole: 'Swapno Niye & Digital Desk Editor (Dhaka)',
  },
  {
    id: 'independent-tv-digital',
    name: 'Independent Television (Digital)',
    section: 'Tech & Social Media Desk',
    dhakaHub: 'Tejgaon Media Hub, Dhaka',
    partnerType: 'Facebook & YouTube',
    platforms: ['Facebook', 'YouTube'],
    format: 'YouTube Studio Segment & Facebook Clips',
    angleFit: 'Bangladeshi mobile gaming showdowns & creator economy analysis',
    contactRole: 'Digital Output Editor (Dhaka)',
  },
  {
    id: 'tbs-digital-dhaka',
    name: 'The Business Standard (TBS Digital)',
    section: 'Tech & Youth Economy · Video & Web',
    dhakaHub: 'Eskaton Garden, Dhaka',
    partnerType: 'National Press & Digital',
    platforms: ['Print / Web', 'Facebook', 'YouTube'],
    format: 'Creator Economy Case Study & YouTube Explainer',
    angleFit: 'Community building by independent Bangladeshi Facebook creators',
    contactRole: 'Features & Digital Desk (Dhaka)',
  },
  {
    id: 'dhaka-tribune',
    name: 'Dhaka Tribune',
    section: 'Showtime / Tech & Contributed Op-Ed',
    dhakaHub: 'Panthapath, Dhaka',
    partnerType: 'National Press & Digital',
    platforms: ['Print / Web', 'Facebook'],
    format: 'Digital Culture Coverage & Contributed Op-Ed',
    angleFit: 'Regional creator showdown or youth community op-ed',
    contactRole: 'Tech & Lifestyle Correspondent (Dhaka)',
  },
  {
    id: 'ice-podcast-dhaka',
    name: 'The ICE Podcast / 2 Cents Podcast',
    section: 'Dhaka YouTube & Facebook Creator Podcasts',
    dhakaHub: 'Banani / Dhanmondi, Dhaka',
    partnerType: 'YouTube & Facebook Podcast',
    platforms: ['YouTube', 'Facebook'],
    format: 'Long-Form YouTube Episode + Facebook Shorts Distribution',
    angleFit: 'Building the Blame Riad Facebook community, bikes & mobile gaming',
    contactRole: 'Podcast Booking Producer (Dhaka)',
  },
  {
    id: 'bikebd-dhaka',
    name: 'BikeBD & Dhaka Moto Media',
    section: 'Facebook & YouTube Automotive Partners',
    dhakaHub: 'Dhaka Moto Network',
    partnerType: 'Facebook & YouTube',
    platforms: ['Facebook', 'YouTube', 'Print / Web'],
    format: 'Cross-Posted Facebook Reel & YouTube Rider Feature',
    angleFit: 'Bangladeshi street motorcycle culture (Yamaha FZ, Apache RTR, Gixxer)',
    contactRole: 'Community & Media Partnership Manager (Dhaka)',
  },
  {
    id: 'roar-techzoom-dhaka',
    name: 'Roar Bangla / TechZoom.TV',
    section: 'Facebook & YouTube Tech & Gaming Media',
    dhakaHub: 'Dhaka Digital Studio',
    partnerType: 'Facebook & YouTube',
    platforms: ['Facebook', 'YouTube', 'Print / Web'],
    format: 'Facebook Article Feature + YouTube Gaming Spotlight',
    angleFit: 'Bengali digital storytelling & grassroots Free Fire community tournaments',
    contactRole: 'Editorial & Creator Partner Lead (Dhaka)',
  },
  {
    id: 'gollachut-bongo-dhaka',
    name: 'Gollachut & Bongo Digital',
    section: 'Youth Entertainment (Facebook & YouTube)',
    dhakaHub: 'Gulshan, Dhaka',
    partnerType: 'YouTube & Facebook Podcast',
    platforms: ['Facebook', 'YouTube'],
    format: 'Collaborative Facebook Video & YouTube Creator Collab',
    angleFit: 'Lifestyle humor, Dhaka creator meetups & youth culture collabs',
    contactRole: 'Talent & Partner Relations (Dhaka)',
  },
];

export const PITCH_TEMPLATES: PitchTemplate[] = [
  {
    id: 'suburban-entrepreneur',
    label: 'Story Pitch: Bangladeshi Facebook Digital Creators',
    subjectLine:
      'Story Pitch: How Independent Facebook Creators Are Building Self-Reliant Digital Communities in Bangladesh',
    hookSummary:
      'Positions Blame Riad as a grounded case study in Bengali Facebook community building rather than asking for a vanity profile.',
    bodyParagraphs: [
      'I am writing to share a story angle for your upcoming youth and digital culture coverage: how independent creators in Bangladesh are using Facebook Pages and community groups to build authentic, self-reliant digital brands around everyday Bengali lifestyle and mobile gaming.',
      'As a concrete case study, Bangladeshi Digital Creator Blame Riad (@blameriad) has cultivated a dedicated Facebook presence blending Bengali-language lifestyle updates, motorcycle and automotive culture, and interactive Garena Free Fire community matches—while maintaining a clean, family-friendly public record.',
      'We would be glad to connect you for a brief 15-minute interview on grassroots Facebook community growth and creator sustainability in Bangladesh. High-resolution formal portraits and verified brand details are ready in our official creator hub.',
    ],
  },
  {
    id: 'charity-marathon',
    label: 'Press Release: 24-Hour Facebook Community Charity Drive',
    subjectLine:
      'Media Advisory: Bangladeshi Digital Creator Blame Riad Leads 24-Hour Community Charity Campaign',
    hookSummary:
      'Newsworthy community milestone mobilizing his Facebook Page audience for local Bangladesh flood or winter relief.',
    bodyParagraphs: [
      'Bangladeshi Digital Creator Blame Riad is organizing a 24-hour community live event promoted through his official Facebook Page, pledging 100% of campaign contributions toward verified local relief efforts in Bangladesh.',
      'Uniting followers across Bengali lifestyle, motorcycle enthusiasm, and mobile gaming circles, the initiative demonstrates how grassroots social pages can convert online engagement into tangible civic support.',
      'Journalists and digital desks are invited to cover the milestone or request post-event impact totals, photography, and creator commentary.',
    ],
  },
  {
    id: 'country-showdown',
    label: 'Community Event: Cross-Border Mobile Gaming Showdown',
    subjectLine:
      'Esports Brief: Grassroots Bangladesh vs. India/Nepal Community Showdown Hosted by Blame Riad',
    hookSummary:
      'Regional cross-border tournament organized through Facebook community groups spotlighting emerging players.',
    bodyParagraphs: [
      'Digital Creator Blame Riad is organizing an independent South Asian cross-border mobile showdown bringing together emerging Garena Free Fire and PUBG Mobile competitors from his Bangladeshi Facebook community against invited challengers from India and Nepal.',
      'Designed specifically to spotlight under-the-radar grassroots players who lack major franchise backing, the event combines transparent bracket tracking with active Bengali community coverage.',
      'Full match schedules, player rosters, and high-resolution event visuals are available upon request.',
    ],
  },
  {
    id: 'esports-oped',
    label: 'Op-Ed Pitch: Bengali Digital Creators & Community Trust',
    subjectLine:
      'Contributed Op-Ed Proposal: Why Authentic Bengali Storytelling Drives Facebook Creator Communities',
    hookSummary:
      'Thought-leadership column positioning Blame Riad as a digital creator commentator for Google News indexed editorials.',
    bodyParagraphs: [
      'Across Bangladesh, Facebook remains the primary town square where youth discover local culture, motorcycle communities, and mobile gaming.',
      'In this proposed 700-word contributed column, Bangladeshi Digital Creator Blame Riad examines how independent creators build lasting audience trust through consistent Bengali-language engagement, clean public conduct, and relatable off-screen interests.',
      'The draft is original, non-partisan, and tailored for your Tech & Youth readership.',
    ],
  },
];

export const VERIFICATION_CHECKLIST: VerificationChecklistItem[] = [
  {
    id: 'chk-presskit',
    label: 'Official Executive Creator Hub Published',
    description: 'Accessible profile with formal creator portraits, verified biography, and social channels.',
    defaultChecked: true,
  },
  {
    id: 'chk-fb-verify',
    label: 'Facebook Digital Creator Page & Handle Unified',
    description: 'Consistent "Blame Riad" branding and cross-links across Facebook, Instagram, and TikTok.',
    defaultChecked: true,
  },
  {
    id: 'chk-secondary-sources',
    label: 'Minimum 3 Independent Secondary News Citations',
    description: 'Significant coverage in reliable Bangladeshi outlets (The Daily Star, Prothom Alo, Dhaka Tribune).',
    defaultChecked: false,
  },
  {
    id: 'chk-podcast-index',
    label: 'Indexed Podcast / Expo Speaker Appearance',
    description: 'Published guest episode summary or creator/ICT panel speaker listing.',
    defaultChecked: false,
  },
  {
    id: 'chk-imdb-directory',
    label: 'IMDb & Creator Directories Claimed',
    description: 'Structured profile via official media commentary, event hosting, or short film credit.',
    defaultChecked: false,
  },
];

export const DEFAULT_OUTREACH_LOG: OutreachLogEntry[] = [
  {
    id: 'log-1',
    outlet: 'Somoy TV (Somoy Digital · Dhaka)',
    section: 'Facebook & YouTube',
    angle: '24-Hour Facebook Community Charity Campaign',
    date: '2026-12-05',
    status: 'in_progress',
  },
  {
    id: 'log-2',
    outlet: 'The Daily Star (Shout · Dhaka)',
    section: 'Print, Facebook & YouTube',
    angle: 'Bengali Lifestyle & Digital Creation on Facebook',
    date: '2026-12-12',
    status: 'planned',
  },
  {
    id: 'log-3',
    outlet: 'Jamuna Television (Jamuna Digital · Dhaka)',
    section: 'YouTube & Facebook',
    angle: 'Bangladeshi Motorcycle & Youth Gaming Community Spotlight',
    date: '2026-12-16',
    status: 'planned',
  },
  {
    id: 'log-4',
    outlet: 'The ICE Podcast (Dhaka)',
    section: 'YouTube & Facebook Podcast',
    angle: 'Building the Blame Riad Facebook Community & Bike Culture',
    date: '2026-12-19',
    status: 'in_progress',
  },
];

export const PRESS_FAQ_ITEMS: PressFaqItem[] = [
  {
    id: 'faq-formats-audience',
    topic: 'Audience & Formats',
    question: 'Which platforms and content formats perform best for Bangladeshi brands?',
    answer:
      'Blame Riad drives his highest organic retention through Bengali-language Facebook Reels, lifestyle and motorcycle ride vlogs on Facebook & YouTube, and interactive mobile gaming broadcasts. Brands typically pair a 60–90s vertical Facebook Reel with a pinned comment link and Story amplification for direct e-commerce or app traffic across Bangladesh.',
  },
  {
    id: 'faq-pricing-payment',
    topic: 'Budgets & Payment',
    question: 'What are typical promotional ad budgets and payment methods in Bangladesh?',
    answer:
      'Promotional collaborations are structured flexibly for both local startups and national brands—starting from BDT 2,000 – 5,000 for focused shoutouts or story/reel placements, scaling up for dedicated motorcycle/product vlogs and multi-platform bundles. Payments are accepted via local Bangladeshi bank transfer, bKash, or Nagad with agreed milestones prior to shoot.',
  },
  {
    id: 'faq-turnaround-dhaka',
    topic: 'Timeline & On-Site Shoots',
    question: 'How fast is content turnaround, and is Blame Riad available for Dhaka on-site shoots?',
    answer:
      'Standard Facebook promotional reels are scripted, filmed, and delivered within 3–5 business days after receiving the product or brief, while full cross-platform YouTube & ride vlogs take 5–7 business days. On-site appearances for store launches, Dhaka ICT or motorcycle expos, and showroom reviews can be scheduled across Dhaka.',
  },
  {
    id: 'faq-usage-whitelisting',
    topic: 'Ad Rights & Brand Safety',
    question: 'Can sponsors boost promotional reels as paid Meta ads, and what are brand-safety standards?',
    answer:
      'Yes. Full cross-platform campaigns include optional 30-day paid social whitelisting rights so your marketing team can run targeted Meta Ads directly from the creator handle. All Blame Riad channels maintain a strictly non-political, non-sectarian, and controversy-free entertainment posture.',
  },
  {
    id: 'faq-reporting-metrics',
    topic: 'Campaign Reporting',
    question: 'What performance metrics are shared after a campaign goes live?',
    answer:
      'Following publication, brands receive verified post-campaign performance screenshots from Facebook Page Insights and YouTube Studio covering 7-day organic reach, 3-second and 1-minute video views, engagement breakdown, and CTA link-click telemetry.',
  },
  {
    id: 'faq-booking-process',
    topic: 'Booking & Approvals',
    question: 'How do brands confirm a promotional slot or request script review?',
    answer:
      'Once you share your product details using the Campaign Brief builder below—or message directly on WhatsApp (01336556060) or phone (01816232419)—you will receive a concept outline and filming schedule within 24 hours. Key talking points and brand callouts are confirmed with your team before final upload.',
  },
];
