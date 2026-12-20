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
    calendlyUrl: {
      type: String,
      default: process.env.NEXT_PUBLIC_CALENDLY_URL || 'https://calendly.com/hello-mithamo/30min',
    },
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
  visible: boolean; // false = hidden from the public site (portal only)
  price: number; // 0 = free, >0 = monetized (USD)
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
    visible: { type: Boolean, default: true },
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
    currency: { type: String, default: 'USD' },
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

/* --------------------------------- Cart orders ------------------------------ */

/**
 * A single Paystack checkout covering multiple projects. On successful
 * payment, fulfillment creates one Purchase doc per item (each with its
 * own proof-of-purchase code and one-time download token) so the
 * existing /api/download/[token] and reissue flows work unchanged.
 */
export interface ICartOrderItem {
  projectId: mongoose.Types.ObjectId;
  projectTitle: string;
  amount: number; // USD
}

export interface ICartOrder {
  _id?: mongoose.Types.ObjectId;
  email: string;
  items: ICartOrderItem[];
  total: number; // USD
  currency: string;
  paystackReference: string;
  status: 'pending' | 'paid' | 'failed';
  createdAt: Date;
}

const cartOrderSchema = new Schema<ICartOrder>(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    items: {
      type: [
        {
          projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
          projectTitle: { type: String, required: true },
          amount: { type: Number, required: true },
        },
      ],
      default: [],
    },
    total: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    paystackReference: { type: String, required: true, unique: true },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  },
  { timestamps: true },
);

export const CartOrder: Model<ICartOrder> = models.CartOrder || model<ICartOrder>('CartOrder', cartOrderSchema);

/* ------------------------------ Blog post cache ---------------------------- */

/**
 * Cached copy of a dev.to article. The full API payload is stored in
 * `article` (Mixed) so the UI can keep using the DevToArticle shape;
 * `publishedAt` is denormalized for sorting/indexing.
 * Refreshed daily at 02:00 GMT by the scheduler in lib/blogScheduler.ts —
 * the collection is wiped and repopulated on each sync.
 */
export interface IBlogPost {
  _id?: mongoose.Types.ObjectId;
  devToId: number;
  article: unknown;
  publishedAt: Date;
  syncedAt: Date;
}

const blogPostSchema = new Schema<IBlogPost>(
  {
    devToId: { type: Number, required: true, unique: true },
    article: { type: Schema.Types.Mixed, required: true },
    publishedAt: { type: Date, required: true },
    syncedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

blogPostSchema.index({ publishedAt: -1 });

export const BlogPost: Model<IBlogPost> = models.BlogPost || model<IBlogPost>('BlogPost', blogPostSchema);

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
      description: 'Scalable, secure RESTful APIs built with Java and Spring Boot, designed for reliability and speed.',
      icon: 'storage',
    },
    {
      title: 'Payments & Fintech Integration',
      description: 'Card, mobile money and M-Pesa integrations, payment gateways and core-banking connectivity.',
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
      description: 'Moving your infrastructure to the cloud for better scalability, availability, and cost-efficiency.',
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
  // Seed the default admin user exactly once — credentials come from
  // ADMIN_EMAIL / ADMIN_PASSWORD in .env. No-op when any user exists.
  if ((await User.countDocuments()) === 0) {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (email && password) {
      const bcrypt = (await import('bcryptjs')).default;
      await User.create({
        email: email.toLowerCase(),
        name: 'Admin',
        passwordHash: await bcrypt.hash(password, 10),
      });
    }
  }

  // Projects are upserted by title below — this runs on every call so new
  // entries in `defaults` are added to existing databases automatically.
  {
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
      // ── Projects recovered from the pre-rewrite site (PortfolioItems.js,
      //    ~2021–2022) — images already live in /public/images/sites ──
      {
        title: 'Spot The Ball - Premium',
        year: '2019',
        image: '/images/sites/stb_premium.png',
        problem: 'The free games platform needed a premium tier to monetise engaged players.',
        solution: 'Built a premium gaming portal with enhanced features and a separate branded experience.',
        stack: 'PHP, MySQL, JavaScript',
        outcome: 'Created a second revenue stream for Spot The Ball Limited.',
        link: 'https://premium.spottheball.co.ke',
        featured: false,
        order: 11,
      },
      {
        title: 'Academic Prowess',
        year: '2020',
        image: '/images/sites/ap.png',
        problem: 'An education brand needed a credible public website to attract students and parents.',
        solution: 'Designed and built a responsive marketing site with course information and enrollment CTAs.',
        stack: 'WordPress, PHP, JavaScript, CSS',
        outcome: 'Gave Academic Prowess a professional online presence that generates enquiries.',
        link: 'https://academicprowess.com',
        featured: false,
        order: 12,
      },
      {
        title: 'Academic Prowess - Client Dashboard',
        year: '2020',
        image: '/images/sites/writers_dashboard.png',
        problem: 'Clients needed a self-service portal to place and track orders with the admin team.',
        solution: 'Developed a client dashboard with order placement, status tracking and admin processing views.',
        stack: 'PHP, MySQL, JavaScript',
        outcome: 'Streamlined the order workflow and reduced manual back-and-forth with clients.',
        link: 'https://academicprowess.com',
        featured: false,
        order: 13,
      },
      {
        title: 'Best Academic Tutors',
        year: '2020',
        image: '/images/sites/bat.png',
        problem: 'A tutoring company needed a website to showcase tutors and attract new students.',
        solution: 'Built a clean, responsive site with tutor profiles, subjects and contact pathways.',
        stack: 'WordPress, PHP, JavaScript, CSS',
        outcome: 'Established an online presence that supports the company\u2019s recruitment of students.',
        link: 'https://bestacademictutors.com',
        featured: false,
        order: 14,
      },
      {
        title: 'Todo List - React App',
        year: '2022',
        image: '/images/sites/todo_list_react.png',
        problem: 'A frontend exercise to build a feature-rich task manager entirely in React.',
        solution: 'Implemented a todo app with add, complete, filter and delete flows, deployed on Vercel.',
        stack: 'React, JavaScript, CSS',
        outcome: 'A polished, deployed React app demonstrating component state and hooks.',
        link: 'https://csb-swntkb.vercel.app',
        featured: false,
        order: 15,
      },
      {
        title: 'My Portfolio',
        year: '2022',
        image: '/images/sites/portfolio.png',
        problem: 'Needed a public portfolio site to showcase projects and attract clients.',
        solution: 'Designed and built a responsive single-page portfolio with project showcases and contact links.',
        stack: 'React, TypeScript, Tailwind CSS',
        outcome: 'Became the central hub for professional presence and client inquiries.',
        link: 'https://mithamovictor.github.io',
        featured: false,
        order: 16,
      },
    ];
    // Upsert-by-title: insert only projects missing from the collection so
    // existing databases pick up the recovered projects on next request.
    const existing = await Project.find({}, { title: 1 }).lean<{ title: string }[]>();
    const existingTitles = new Set(existing.map((p) => p.title));
    const missing = defaults.filter((d) => !existingTitles.has(d.title as string));
    if (missing.length > 0) {
      await Project.insertMany(missing);
    }
  }

  const contentCount = await SiteContent.countDocuments({ key: 'main' });
  if (contentCount === 0) {
    // Insert the full default document — schema defaults cover scalars but the
    // services array and stats must come from DEFAULT_SITE_CONTENT.
    await SiteContent.create(DEFAULT_SITE_CONTENT);
  }
}
