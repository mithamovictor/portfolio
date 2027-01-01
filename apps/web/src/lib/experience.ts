/**
 * Work experience entries rendered by the Experience timeline section.
 * Mirrors the resume content — kept as static data (not DB-driven) since
 * roles change rarely; edit here to update the timeline.
 */
export interface IExperience {
  role: string;
  org: string;
  location: string;
  dates: string;
  summary: string;
  highlights: string[];
  tags: string[];
  current?: boolean;
}

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

/** Parse 'Aug 2022' → { y: 2022, m: 7 }; returns null for 'Present' etc. */
function parseEndpoint(s: string): { y: number; m: number } | null {
  const match = s.trim().match(/([A-Za-z]+)\s+(\d{4})/);
  if (!match) return null;
  const m = MONTH_INDEX[match[1].slice(0, 3).toLowerCase()];
  return m === undefined ? null : { y: Number(match[2]), m };
}

/**
 * Exact tenure derived from the `dates` string ('Aug 2022 – Present').
 * Returns e.g. '4 yrs 3 mos', '1 yr 2 mos', or '2 yrs'. 'Present' resolves
 * to the current month so the figure stays accurate over time.
 */
export function getDuration(dates: string): string {
  const [startRaw, endRaw] = dates.split(/[–—-]/);
  const start = startRaw ? parseEndpoint(startRaw) : null;
  if (!start) return '';
  const now = new Date();
  const end = (endRaw && parseEndpoint(endRaw)) || { y: now.getFullYear(), m: now.getMonth() };

  const months = Math.max(0, (end.y - start.y) * 12 + (end.m - start.m));
  const yrs = Math.floor(months / 12);
  const mos = months % 12;
  const yrPart = `${yrs} yr${yrs === 1 ? '' : 's'}`;
  return mos > 0 ? `${yrPart} ${mos} mos` : yrPart;
}

/** Total career span in whole years — earliest role start → now. */
export function getTotalYears(): number {
  const now = new Date();
  let earliest: { y: number; m: number } | null = null;
  for (const e of EXPERIENCE) {
    const start = parseEndpoint(e.dates.split(/[–—-]/)[0] ?? '');
    if (start && (!earliest || start.y * 12 + start.m < earliest.y * 12 + earliest.m)) {
      earliest = start;
    }
  }
  if (!earliest) return 0;
  const months = (now.getFullYear() - earliest.y) * 12 + (now.getMonth() - earliest.m);
  return Math.max(0, Math.floor(months / 12));
}

export const EXPERIENCE: IExperience[] = [
  {
    role: 'Software Engineer (Java / Spring Boot)',
    org: 'Diamond Trust Bank',
    location: 'Nairobi, Kenya',
    dates: 'Aug 2022 – Present',
    summary: 'Backend engineer on Mobile and Internet Banking — payments, microservices and core-banking integrations.',
    highlights: [
      'Design, build and deploy Spring Boot REST APIs behind Mobile and Internet Banking — bill payments, cardless withdrawals, automated mobile-banking registration.',
      'Built the Infiniti Lite Checkout payment gateway: card + mobile money collection with real-time settlement for merchants.',
      'Integrate services between the Enterprise Service Bus and Core Banking System for reliable transaction processing.',
      'Developed a NestJS merchant on-boarding microservice; release via Docker, Kubernetes and GitHub Actions CI/CD.',
    ],
    tags: ['Java', 'Spring Boot', 'NestJS', 'Docker', 'Kubernetes', 'M-Pesa'],
    current: true,
  },
  {
    role: 'Software Development & Uptake Consultant',
    org: 'Wakandi Group AS & Akeo AS',
    location: 'Nairobi, Kenya',
    dates: 'Mar 2021 – May 2022',
    summary:
      'Technical go-to-market lead for a cloud core banking platform used by SACCOs and microfinance institutions.',
    highlights: [
      'Led technical go-to-market for a cloud core banking platform used by SACCOs and microfinance institutions.',
      'Owned client on-boarding, data migration and customisation as Technical Support Lead across Norway and Kenya teams.',
    ],
    tags: ['Cloud Banking', 'SACCOs', 'Data Migration', 'Consulting'],
  },
  {
    role: 'Software Developer (PHP / Laravel)',
    org: 'Spot The Ball Limited',
    location: 'Nairobi, Kenya',
    dates: 'Jul 2019 – Sep 2021',
    summary: 'Full-stack development on a high-traffic gaming platform with mobile-money billing.',
    highlights: [
      'Built and maintained a Laravel + MySQL gaming platform serving thousands of concurrent users.',
      'Integrated the M-Pesa API for automated payments and Safaricom SDP airtime billing.',
    ],
    tags: ['PHP', 'Laravel', 'MySQL', 'M-Pesa', 'JavaScript'],
  },
  {
    role: 'Junior Web Developer',
    org: 'Orrasis Limited',
    location: 'Nairobi, Kenya',
    dates: 'Jul 2017 – Jun 2019',
    summary: 'Delivered WordPress sites, custom themes and plugins for international clients.',
    highlights: ['Delivered WordPress sites, custom themes and plugins for international clients.'],
    tags: ['WordPress', 'PHP', 'JavaScript', 'CSS'],
  },
  {
    role: 'Retail Banking Officer',
    org: 'SMEP Microfinance Bank',
    location: 'Nairobi, Kenya',
    dates: 'Jun 2015 – Jun 2017',
    summary:
      'Front-line retail banking in a regulated environment — the domain expertise behind the fintech work that followed.',
    highlights: ['Cash management, customer on-boarding and credit analysis in a regulated environment.'],
    tags: ['Retail Banking', 'Credit Analysis', 'Compliance'],
  },
];
