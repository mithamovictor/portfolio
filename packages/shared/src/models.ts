import { randomUUID } from 'crypto';
import {
  BeforeInsert,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
  ValueTransformer,
} from 'typeorm';
import type { DataSource } from 'typeorm';

const numericTransformer: ValueTransformer = {
  to: (value) => value,
  from: (value) => (value === null || value === undefined ? value : Number(value)),
};

/* ---------------------------------- Users --------------------------------- */

export type PurchaseStatus = 'pending' | 'paid' | 'failed';
export type ReplyAuthor = 'admin' | 'client';

export interface IUser {
  _id?: string;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: Date;
  updatedAt?: Date;
}

@Entity('users')
export class User implements IUser {
  @PrimaryColumn('uuid')
  _id!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  passwordHash!: string;

  @Column({ default: 'Admin' })
  name!: string;

  /** 'active' | 'blocked' — blocked requires a DB update back to 'active'. */
  @Column({ default: 'active' })
  status!: string;

  /** Consecutive failed password attempts (reset on success). */
  @Column({ default: 0 })
  failedAttempts!: number;

  /** Earliest time the next login attempt is allowed. */
  @Column({ type: 'timestamptz', nullable: true })
  cooloffUntil!: Date | null;

  /** When true the user must complete a password reset before logging in. */
  @Column({ default: false })
  mustResetPassword!: boolean;

  /** Email-OTP second factor enabled for this user. */
  @Column({ default: false })
  twoFactorEnabled!: boolean;

  /** sha256 hash of the current OTP ('login' | 'reset' purpose). */
  @Column({ type: 'varchar', nullable: true })
  otpHash!: string | null;

  @Column({ type: 'varchar', nullable: true })
  otpPurpose!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  otpExpiresAt!: Date | null;

  @Column({ default: 0 })
  otpAttempts!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @BeforeInsert()
  protected generateId() {
    if (!this._id) this._id = randomUUID();
  }
}

/* ------------------------------- Site content ------------------------------ */

export interface SiteStat {
  value: string;
  label: string;
}

export interface SiteService {
  title: string;
  description: string;
  icon: string;
}

export interface ISiteContent {
  _id?: string;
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
  stats: SiteStat[];
  services: SiteService[];
  createdAt?: Date;
  updatedAt: Date;
}

@Entity('site_contents')
export class SiteContent implements ISiteContent {
  @PrimaryColumn('uuid')
  _id!: string;

  @Column({ unique: true, default: 'main' })
  key!: string;

  @Column({ default: '' })
  heroTitle!: string;

  @Column({ type: 'text', default: '' })
  heroSubtitle!: string;

  @Column({ type: 'text', default: '' })
  about!: string;

  @Column({ default: '' })
  email!: string;

  @Column({ default: '' })
  phone!: string;

  @Column({ default: '' })
  github!: string;

  @Column({ default: '' })
  linkedin!: string;

  @Column({ default: '' })
  twitter!: string;

  @Column({ default: '' })
  calendlyUrl!: string;

  @Column({ type: 'jsonb', default: '[]' })
  stats!: SiteStat[];

  @Column({ type: 'jsonb', default: '[]' })
  services!: SiteService[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @BeforeInsert()
  protected generateId() {
    if (!this._id) this._id = randomUUID();
  }
}

/* --------------------------------- Projects -------------------------------- */

export interface IProject {
  _id?: string;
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
  createdAt?: Date;
  updatedAt?: Date;
}

@Entity('projects')
export class Project implements IProject {
  @PrimaryColumn('uuid')
  _id!: string;

  @Column()
  title!: string;

  @Column({ default: '' })
  year!: string;

  @Column({ default: '' })
  image!: string;

  @Column({ type: 'text', default: '' })
  problem!: string;

  @Column({ type: 'text', default: '' })
  solution!: string;

  @Column({ type: 'text', default: '' })
  stack!: string;

  @Column({ type: 'text', default: '' })
  outcome!: string;

  @Column({ default: '#' })
  link!: string;

  @Column({ default: true })
  featured!: boolean;

  @Column({ default: false })
  downloadable!: boolean;

  @Column({ default: true })
  visible!: boolean;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0, transformer: numericTransformer })
  price!: number;

  @Column({ type: 'varchar', nullable: true })
  codeKey!: string | null;

  @Index()
  @Column({ type: 'int', default: 0 })
  order!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @BeforeInsert()
  protected generateId() {
    if (!this._id) this._id = randomUUID();
  }
}

/* ------------------------------ Contact messages ---------------------------- */

export interface IMessageReply {
  from: ReplyAuthor;
  body: string;
  createdAt: Date | string;
}

export interface IContactMessage {
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  message: string;
  token: string; // public thread access token
  replies: IMessageReply[];
  read: boolean;
  createdAt: Date;
  updatedAt?: Date;
}

@Entity('contact_messages')
export class ContactMessage implements IContactMessage {
  @PrimaryColumn('uuid')
  _id!: string;

  @Column()
  firstName!: string;

  @Column()
  lastName!: string;

  @Column()
  email!: string;

  @Column({ type: 'text' })
  message!: string;

  @Column({ unique: true })
  token!: string;

  @Column({ type: 'jsonb', default: '[]' })
  replies!: IMessageReply[];

  @Index()
  @Column({ default: false })
  read!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @BeforeInsert()
  protected generateId() {
    if (!this._id) this._id = randomUUID();
  }
}

/* --------------------------------- Purchases -------------------------------- */

export interface IPurchase {
  _id?: string;
  projectId: string;
  projectTitle: string;
  email: string;
  amount: number;
  currency: string;
  paystackReference: string;
  status: PurchaseStatus;
  downloadCode: string | null; // unique proof-of-purchase code
  downloadToken: string | null; // one-time download token
  downloadTokenUsed: boolean;
  downloadTokenUsedAt: Date | null;
  createdAt: Date;
  updatedAt?: Date;
}

@Entity('purchases')
export class Purchase implements IPurchase {
  @PrimaryColumn('uuid')
  _id!: string;

  @Index()
  @Column({ type: 'uuid' })
  projectId!: string;

  @Column()
  projectTitle!: string;

  @Column()
  email!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numericTransformer })
  amount!: number;

  @Column({ default: 'USD' })
  currency!: string;

  @Column({ unique: true })
  paystackReference!: string;

  @Index()
  @Column({ type: 'varchar', default: 'pending' })
  status!: PurchaseStatus;

  @Column({ type: 'varchar', nullable: true })
  downloadCode!: string | null;

  @Index()
  @Column({ type: 'varchar', nullable: true })
  downloadToken!: string | null;

  @Column({ default: false })
  downloadTokenUsed!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  downloadTokenUsedAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @BeforeInsert()
  protected generateId() {
    if (!this._id) this._id = randomUUID();
  }
}

/* --------------------------------- Cart orders ------------------------------ */

/**
 * A single Paystack checkout covering multiple projects. On successful
 * payment, fulfillment creates one Purchase doc per item (each with its
 * own proof-of-purchase code and one-time download token) so the
 * existing /api/download/[token] and reissue flows work unchanged.
 */
export interface ICartOrderItem {
  projectId: string;
  projectTitle: string;
  amount: number; // USD
}

export interface ICartOrder {
  _id?: string;
  email: string;
  items: ICartOrderItem[];
  total: number; // USD
  currency: string;
  paystackReference: string;
  status: PurchaseStatus;
  createdAt: Date;
  updatedAt?: Date;
}

@Entity('cart_orders')
export class CartOrder implements ICartOrder {
  @PrimaryColumn('uuid')
  _id!: string;

  @Column()
  email!: string;

  @Column({ type: 'jsonb', default: '[]' })
  items!: ICartOrderItem[];

  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numericTransformer })
  total!: number;

  @Column({ default: 'USD' })
  currency!: string;

  @Column({ unique: true })
  paystackReference!: string;

  @Index()
  @Column({ type: 'varchar', default: 'pending' })
  status!: PurchaseStatus;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @BeforeInsert()
  protected generateId() {
    if (!this._id) this._id = randomUUID();
  }
}

/* ------------------------------ Blog post cache ---------------------------- */

/**
 * Cached copy of a dev.to article. The full API payload is stored in
 * `article` (Mixed) so the UI can keep using the DevToArticle shape;
 * `publishedAt` is denormalized for sorting/indexing.
 * Refreshed daily at 02:00 GMT by the scheduler in lib/blogScheduler.ts —
 * the collection is wiped and repopulated on each sync.
 */
export interface IBlogPost {
  _id?: string;
  devToId: number;
  article: unknown;
  publishedAt: Date;
  syncedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

@Entity('blog_posts')
export class BlogPost implements IBlogPost {
  @PrimaryColumn('uuid')
  _id!: string;

  @Column({ type: 'int', unique: true })
  devToId!: number;

  @Column({ type: 'jsonb' })
  article!: unknown;

  @Index()
  @Column({ type: 'timestamp' })
  publishedAt!: Date;

  @Column({ type: 'timestamp' })
  syncedAt!: Date;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @BeforeInsert()
  protected generateId() {
    if (!this._id) this._id = randomUUID();
  }
}

/* ---------------------------------- Helpers --------------------------------- */

/**
 * Canonical first-run site content. Seeded into Postgres by seedIfEmpty()
 * on first startup — the portal can then edit every field. Kept here (not in
 * content.ts) so the seed and the offline fallback share one source of truth.
 */
export const DEFAULT_SITE_CONTENT: Omit<ISiteContent, '_id' | 'createdAt' | 'updatedAt'> = {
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

export async function seedIfEmpty(dataSource: DataSource) {
  const userRepo = dataSource.getRepository(User);
  const projectRepo = dataSource.getRepository(Project);
  const siteRepo = dataSource.getRepository(SiteContent);

  // Seed the default admin user exactly once — credentials come from
  // ADMIN_EMAIL / ADMIN_PASSWORD in .env. Looks up by email (not table
  // count) so the admin is inserted even if other users already exist,
  // and the unique email constraint makes a concurrent double-insert fail
  // safely on the second boot.
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password && !(await userRepo.findOne({ where: { email } }))) {
    const { hash: argon2Hash } = await import('@node-rs/argon2');
    try {
      await userRepo.save(
        userRepo.create({
          email,
          name: 'Admin',
          passwordHash: await argon2Hash(password),
        }),
      );
    } catch (e) {
      // Unique-constraint race (two instances booting together) — the row
      // already exists, which is the desired end state.
      console.error('[seed] admin user insert skipped:', e);
    }
  }

  // Projects are inserted by title below — this runs on every boot so new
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
    // Insert only projects missing from the table so existing databases
    // pick up the recovered projects on next boot. Dedupe by title both
    // against the DB and within `defaults` itself.
    const existing = await projectRepo.find({ select: { title: true } });
    const seenTitles = new Set(existing.map((p) => p.title));
    const missing = defaults.filter((d) => {
      const title = d.title as string;
      if (seenTitles.has(title)) return false;
      seenTitles.add(title);
      return true;
    });
    if (missing.length > 0) {
      await projectRepo.save(
        projectRepo.create(
          missing.map((project) => ({
            featured: true,
            downloadable: false,
            visible: true,
            price: 0,
            codeKey: null,
            ...project,
          })),
        ),
      );
    }
  }

  if ((await siteRepo.count({ where: { key: 'main' } })) === 0) {
    // Insert the full default document — column defaults cover scalars but the
    // services array and stats must come from DEFAULT_SITE_CONTENT.
    await siteRepo.save(siteRepo.create(DEFAULT_SITE_CONTENT));
  }
}
