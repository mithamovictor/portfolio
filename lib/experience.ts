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
  /** Human-readable tenure, e.g. '3+ yrs' — shown next to the dates. */
  duration: string;
  summary: string;
  highlights: string[];
  tags: string[];
  current?: boolean;
}

export const EXPERIENCE: IExperience[] = [
  {
    role: 'Software Engineer (Java / Spring Boot)',
    org: 'Diamond Trust Bank',
    location: 'Nairobi, Kenya',
    dates: 'Aug 2022 – Present',
    duration: '3+ yrs',
    summary:
      'Backend engineer on Mobile and Internet Banking — payments, microservices and core-banking integrations.',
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
    duration: '1 yr',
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
    duration: '2 yrs',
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
    duration: '2 yrs',
    summary: 'Delivered WordPress sites, custom themes and plugins for international clients.',
    highlights: [
      'Delivered WordPress sites, custom themes and plugins for international clients.',
    ],
    tags: ['WordPress', 'PHP', 'JavaScript', 'CSS'],
  },
  {
    role: 'Retail Banking Officer',
    org: 'SMEP Microfinance Bank',
    location: 'Nairobi, Kenya',
    dates: 'Jun 2015 – Jun 2017',
    duration: '2 yrs',
    summary: 'Front-line retail banking in a regulated environment — the domain expertise behind the fintech work that followed.',
    highlights: [
      'Cash management, customer on-boarding and credit analysis in a regulated environment.',
    ],
    tags: ['Retail Banking', 'Credit Analysis', 'Compliance'],
  },
];
