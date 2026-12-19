import mongoose, { Schema, models, model, Model } from 'mongoose';

/* ---------------------------------- Users --------------------------------- */

export interface IUser {
  _id?: mongoose.Types.ObjectId;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, default: 'Admin' },
  },
  { timestamps: true },
);

export const User: Model<IUser> = models.User || model<IUser>('User', userSchema);

/* ------------------------------- Site content ------------------------------ */

export interface ISiteContent {
  _id?: mongoose.Types.ObjectId;
  key: string;
  heroTitle: string;
  heroSubtitle: string;
  about: string;
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  twitter: string;
  calendlyUrl: string;
  stats: { value: string; label: string }[];
  services: { title: string; description: string; icon: string }[];
  updatedAt: Date;
}

const siteContentSchema = new Schema<ISiteContent>(
  {
    key: { type: String, required: true, unique: true, default: 'main' },
    heroTitle: { type: String, default: 'Enterprise-grade Java backends, modern React frontends.' },
    heroSubtitle: {
      type: String,
      default:
        "Hi, I'm Victor Mithamo. I build reliable, scalable business applications with 9+ years of experience in regulated, high-security financial environments.",
    },
    about: { type: String, default: '' },
    email: { type: String, default: 'hello@mithamo.cc' },
    phone: { type: String, default: '0722402438' },
    github: { type: String, default: 'https://github.com/mithamovictor' },
    linkedin: { type: String, default: 'https://www.linkedin.com/in/mithamovictor/' },
    twitter: { type: String, default: '' },
    calendlyUrl: { type: String, default: process.env.NEXT_PUBLIC_CALENDLY_URL || 'https://calendly.com/hello-mithamo/30min' },
    stats: {
      type: [{ value: String, label: String }],
      default: [
        { value: '50+', label: 'Projects Completed' },
        { value: '30+', label: 'Happy Clients' },
        { value: '9+', label: 'Years of Experience' },
      ],
    },
    services: {
      type: [{ title: String, description: String, icon: { type: String, default: 'code' } }],
      default: [],
    },
  },
  { timestamps: true },
);

export const SiteContent: Model<ISiteContent> =
  models.SiteContent || model<ISiteContent>('SiteContent', siteContentSchema);

/* --------------------------------- Projects -------------------------------- */

export interface IProject {
  _id?: mongoose.Types.ObjectId;
  title: string;
  year: string;
  image: string;
  problem: string;
  solution: string;
  stack: string;
  outcome: string;
  link: string;
  featured: boolean;
  downloadable: boolean;
  price: number; // 0 = free, >0 = monetized (KES)
  codeKey: string | null; // RustFS object key for zip
  order: number;
}

const projectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true },
    year: { type: String, default: '' },
    image: { type: String, default: '' },
    problem: { type: String, default: '' },
    solution: { type: String, default: '' },
    stack: { type: String, default: '' },
    outcome: { type: String, default: '' },
    link: { type: String, default: '#' },
    featured: { type: Boolean, default: true },
    downloadable: { type: Boolean, default: false },
    price: { type: Number, default: 0 },
    codeKey: { type: String, default: null },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Project: Model<IProject> = models.Project || model<IProject>('Project', projectSchema);

/* ------------------------------ Contact messages ---------------------------- */

export interface IMessageReply {
  from: 'admin' | 'client';
  body: string;
  createdAt: Date;
}

export interface IContactMessage {
  _id?: mongoose.Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  message: string;
  token: string; // public thread access token
  replies: IMessageReply[];
  read: boolean;
  createdAt: Date;
}

const contactMessageSchema = new Schema<IContactMessage>(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    token: { type: String, required: true, unique: true },
    replies: {
      type: [
        {
          from: { type: String, enum: ['admin', 'client'] },
          body: { type: String },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const ContactMessage: Model<IContactMessage> =
  models.ContactMessage || model<IContactMessage>('ContactMessage', contactMessageSchema);

/* --------------------------------- Purchases -------------------------------- */

export interface IPurchase {
  _id?: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  projectTitle: string;
  email: string;
  amount: number;
  currency: string;
  paystackReference: string;
  status: 'pending' | 'paid' | 'failed';
  downloadCode: string | null; // unique proof-of-purchase code
  downloadToken: string | null; // one-time download token
  downloadTokenUsed: boolean;
  downloadTokenUsedAt: Date | null;
  createdAt: Date;
}

const purchaseSchema = new Schema<IPurchase>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    projectTitle: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'KES' },
    paystackReference: { type: String, required: true, unique: true },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    downloadCode: { type: String, default: null },
    downloadToken: { type: String, default: null },
    downloadTokenUsed: { type: Boolean, default: false },
    downloadTokenUsedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const Purchase: Model<IPurchase> = models.Purchase || model<IPurchase>('Purchase', purchaseSchema);

/* ---------------------------------- Helpers --------------------------------- */

/**
 * Canonical first-run site content. Seeded into MongoDB by seedIfEmpty()
 * on first startup — the portal can then edit every field. Kept here (not in
 * content.ts) so the seed and the offline fallback share one source of truth.
 */
export const DEFAULT_SITE_CONTENT: Omit<ISiteContent, '_id' | 'updatedAt'> = {
  key: 'main',
  heroTitle: 'Enterprise-grade Java backends, modern React frontends.',
  heroSubtitle:
    "Hi, I'm Victor Mithamo. I build reliable, scalable business applications with 9+ years of experience in regulated, high-security financial environments.",
  about: '',
  email: 'hello@mithamo.cc',
  phone: '0722402438',
  github: 'https://github.com/mithamovictor',
  linkedin: 'https://www.linkedin.com/in/mithamovictor/',
  twitter: '',
  calendlyUrl: process.env.NEXT_PUBLIC_CALENDLY_URL || 'https://calendly.com/hello-mithamo/30min',
  stats: [
    { value: '50+', label: 'Projects Completed' },
    { value: '30+', label: 'Happy Clients' },
    { value: '9+', label: 'Years of Experience' },
  ],
  services: [
    {
      title: 'Custom Web App Development',
      description:
        'High-performance, responsive web applications built with React and Next.js, tailored to your business needs.',
      icon: 'code',
    },
    {
      title: 'API & Backend Engineering',
      description:
        'Scalable, secure RESTful APIs built with Java and Spring Boot, designed for reliability and speed.',
      icon: 'storage',
    },
    {
      title: 'Payments & Fintech Integration',
      description:
        'Card, mobile money and M-Pesa integrations, payment gateways and core-banking connectivity.',
      icon: 'payments',
    },
    {
      title: 'Legacy System Modernization',
      description:
        'Updating outdated systems with modern technology stacks to improve performance, security, and maintainability.',
      icon: 'autorenew',
    },
    {
      title: 'Cloud Migration & Strategy',
      description:
        'Moving your infrastructure to the cloud for better scalability, availability, and cost-efficiency.',
      icon: 'cloud',
    },
    {
      title: 'Code Audits & Consulting',
      description:
        'Expert review of your codebase for security, performance, and best practices, providing actionable recommendations.',
      icon: 'security',
    },
  ],
};

export async function seedIfEmpty() {
  const projectCount = await Project.countDocuments();
  if (projectCount === 0) {
    const defaults: Partial<IProject>[] = [
      {
        title: 'Mediloop',
        year: '2026',
        image: '/images/sites/mediloop.png',
        problem: 'Many medical facilities store patient records in paper form with no digital records.',
        solution: 'Digitize medical facilities that have no form of digitization.',
        stack: 'Java, Spring Boot, React, PostgreSQL',
        outcome: 'Enabled 10+ clinics to go digital with safe record keeping.',
        link: 'https://mediloop.co.ke/',
        featured: true,
        order: 1,
      },
      {
        title: 'Infiniti Lite',
        year: '2023',
        image: '/images/sites/portfolio.png',
        problem: 'Merchants needed a secure, direct way to receive payments to their bank accounts.',
        solution: 'Built a robust merchant portal integrated with banking APIs.',
        stack: 'Java, Spring Boot, React, PostgreSQL',
        outcome: 'Enabled 100+ merchants to process payments securely with 99.9% uptime.',
        link: 'https://www.infinitiafrica.co/payment-gateway/',
        featured: true,
        order: 2,
      },
      {
        title: 'Spot The Ball',
        year: '2019',
        image: '/images/sites/stb_games.png',
        problem: 'High-latency in a real-time gaming application leading to poor user experience.',
        solution: 'Optimized backend logic and implemented WebSocket for real-time updates.',
        stack: 'Node.js, React',
        outcome: 'Reduced latency by 60%, increasing user retention by 25%.',
        link: '#',
        featured: true,
        order: 3,
      },
      {
        title: 'Clinic Software',
        year: '2019',
        image: '/images/sites/dgmc.png',
        problem: 'Paper-based patient records causing delays and data loss in a busy clinic.',
        solution: 'Developed a comprehensive electronic health record (EHR) system with secure data storage.',
        stack: 'PHP, MySQL',
        outcome: 'Reduced patient wait times by 40% and eliminated paper record costs.',
        link: 'https://dgmc.cc',
        featured: true,
        order: 4,
      },
      {
        title: 'Spoken Swahili - Posts',
        year: '2018',
        image: '/images/sites/ss.png',
        problem: 'Limited access to quality Swahili language tutorials for beginners.',
        solution: 'Created and recorded a comprehensive series of video tutorials and blog posts.',
        stack: 'WordPress, PHP, JavaScript, MySQL, CSS, jQuery',
        outcome: 'Reached 1000+ monthly learners with engaging language content.',
        link: 'https://www.spokenswahili.com/',
        featured: false,
        order: 5,
      },
      {
        title: 'Kenya Quilt Guild',
        year: '2018',
        image: '/images/sites/kqg.png',
        problem: 'The guild had an outdated website that was difficult to maintain and not mobile-friendly.',
        solution: 'Rebuilt the theme and created custom plugins for member management and gallery features.',
        stack: 'WordPress, PHP, JavaScript, MySQL, CSS, jQuery',
        outcome: 'Improved mobile traffic by 50% and simplified content updates for the guild.',
        link: 'https://www.kenyaquiltguild.org/',
        featured: false,
        order: 6,
      },
      {
        title: 'Sathya Sai School Kisaju',
        year: '2017',
        image: '/images/sites/ss_school.png',
        problem: 'The school needed a professional online presence to share information with parents and donors.',
        solution: 'Developed a modern website with custom plugins for news updates and school information.',
        stack: 'WordPress, PHP, JavaScript, MySQL, CSS, jQuery',
        outcome: 'Established a strong online identity and improved communication with stakeholders.',
        link: 'https://sathyasaischoolkisaju.org/',
        featured: false,
        order: 7,
      },
      {
        title: 'Sri Sathya Sai Centre - Nairobi',
        year: '2017',
        image: '/images/sites/ssc.png',
        problem: 'The centre had no online presence to showcase its spiritual and community programs.',
        solution: 'Rebuilt the website with a responsive theme and custom-built plugins.',
        stack: 'WordPress, PHP, JavaScript, MySQL, CSS, jQuery',
        outcome: "Enhanced user engagement and made the centre's resources accessible on all devices.",
        link: 'https://sathyasaicentrekenya.org/',
        featured: false,
        order: 8,
      },
      {
        title: 'Javascript Calculator',
        year: '2017',
        image: '/images/sites/calculator.png',
        problem: 'Need for a high-precision, interactive calculation tool for financial modeling.',
        solution: 'Implemented a custom math engine to handle decimal precision in the browser.',
        stack: 'JavaScript, HTML, CSS',
        outcome: 'Created a reliable tool used for quick financial estimations and educational purposes.',
        link: 'https://codepen.io/karungarum/pen/mjWzBX',
        featured: false,
        order: 9,
      },
      {
        title: 'Swiss Movement Clock',
        year: '2017',
        image: '/images/sites/clock.png',
        problem: 'The challenge of replicating complex mechanical movements using only web technologies.',
        solution: 'Built a clock that mimics the Apple Watch interface with smooth Swiss movement animation.',
        stack: 'JavaScript, HTML, CSS',
        outcome: 'Showcased advanced CSS and JS animation techniques with a highly polished UI.',
        link: 'https://codepen.io/karungarum/pen/jQPXGY',
        featured: false,
        order: 10,
      },
    ];
    await Project.insertMany(defaults);
  }

  const contentCount = await SiteContent.countDocuments({ key: 'main' });
  if (contentCount === 0) {
    // Insert the full default document — schema defaults cover scalars but the
    // services array and stats must come from DEFAULT_SITE_CONTENT.
    await SiteContent.create(DEFAULT_SITE_CONTENT);
  }
}
