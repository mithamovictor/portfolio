'use strict';
var __createBinding =
  (this && this.__createBinding) ||
  (Object.create
    ? function (o, m, k, k2) {
        if (k2 === undefined) k2 = k;
        var desc = Object.getOwnPropertyDescriptor(m, k);
        if (!desc || ('get' in desc ? !m.__esModule : desc.writable || desc.configurable)) {
          desc = {
            enumerable: true,
            get: function () {
              return m[k];
            },
          };
        }
        Object.defineProperty(o, k2, desc);
      }
    : function (o, m, k, k2) {
        if (k2 === undefined) k2 = k;
        o[k2] = m[k];
      });
var __setModuleDefault =
  (this && this.__setModuleDefault) ||
  (Object.create
    ? function (o, v) {
        Object.defineProperty(o, 'default', { enumerable: true, value: v });
      }
    : function (o, v) {
        o['default'] = v;
      });
var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r = c < 3 ? target : desc === null ? (desc = Object.getOwnPropertyDescriptor(target, key)) : desc,
      d;
    if (typeof Reflect === 'object' && typeof Reflect.decorate === 'function')
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if ((d = decorators[i])) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
var __importStar =
  (this && this.__importStar) ||
  (function () {
    var ownKeys = function (o) {
      ownKeys =
        Object.getOwnPropertyNames ||
        function (o) {
          var ar = [];
          for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
          return ar;
        };
      return ownKeys(o);
    };
    return function (mod) {
      if (mod && mod.__esModule) return mod;
      var result = {};
      if (mod != null)
        for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== 'default') __createBinding(result, mod, k[i]);
      __setModuleDefault(result, mod);
      return result;
    };
  })();
var __metadata =
  (this && this.__metadata) ||
  function (k, v) {
    if (typeof Reflect === 'object' && typeof Reflect.metadata === 'function') return Reflect.metadata(k, v);
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.DEFAULT_SITE_CONTENT =
  exports.BlogPost =
  exports.CartOrder =
  exports.Purchase =
  exports.ContactMessage =
  exports.Project =
  exports.SiteContent =
  exports.User =
    void 0;
exports.seedIfEmpty = seedIfEmpty;
const crypto_1 = require('crypto');
const typeorm_1 = require('typeorm');
const numericTransformer = {
  to: (value) => value,
  from: (value) => (value === null || value === undefined ? value : Number(value)),
};
let User = class User {
  _id;
  email;
  passwordHash;
  name;
  createdAt;
  updatedAt;
  generateId() {
    if (!this._id) this._id = (0, crypto_1.randomUUID)();
  }
};
exports.User = User;
__decorate([(0, typeorm_1.PrimaryColumn)('uuid'), __metadata('design:type', String)], User.prototype, '_id', void 0);
__decorate(
  [(0, typeorm_1.Column)({ unique: true }), __metadata('design:type', String)],
  User.prototype,
  'email',
  void 0,
);
__decorate([(0, typeorm_1.Column)(), __metadata('design:type', String)], User.prototype, 'passwordHash', void 0);
__decorate(
  [(0, typeorm_1.Column)({ default: 'Admin' }), __metadata('design:type', String)],
  User.prototype,
  'name',
  void 0,
);
__decorate([(0, typeorm_1.CreateDateColumn)(), __metadata('design:type', Date)], User.prototype, 'createdAt', void 0);
__decorate([(0, typeorm_1.UpdateDateColumn)(), __metadata('design:type', Date)], User.prototype, 'updatedAt', void 0);
__decorate(
  [
    (0, typeorm_1.BeforeInsert)(),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', []),
    __metadata('design:returntype', void 0),
  ],
  User.prototype,
  'generateId',
  null,
);
exports.User = User = __decorate([(0, typeorm_1.Entity)('users')], User);
let SiteContent = class SiteContent {
  _id;
  key;
  heroTitle;
  heroSubtitle;
  about;
  email;
  phone;
  github;
  linkedin;
  twitter;
  calendlyUrl;
  stats;
  services;
  createdAt;
  updatedAt;
  generateId() {
    if (!this._id) this._id = (0, crypto_1.randomUUID)();
  }
};
exports.SiteContent = SiteContent;
__decorate(
  [(0, typeorm_1.PrimaryColumn)('uuid'), __metadata('design:type', String)],
  SiteContent.prototype,
  '_id',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ unique: true, default: 'main' }), __metadata('design:type', String)],
  SiteContent.prototype,
  'key',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: '' }), __metadata('design:type', String)],
  SiteContent.prototype,
  'heroTitle',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'text', default: '' }), __metadata('design:type', String)],
  SiteContent.prototype,
  'heroSubtitle',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'text', default: '' }), __metadata('design:type', String)],
  SiteContent.prototype,
  'about',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: '' }), __metadata('design:type', String)],
  SiteContent.prototype,
  'email',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: '' }), __metadata('design:type', String)],
  SiteContent.prototype,
  'phone',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: '' }), __metadata('design:type', String)],
  SiteContent.prototype,
  'github',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: '' }), __metadata('design:type', String)],
  SiteContent.prototype,
  'linkedin',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: '' }), __metadata('design:type', String)],
  SiteContent.prototype,
  'twitter',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: '' }), __metadata('design:type', String)],
  SiteContent.prototype,
  'calendlyUrl',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'jsonb', default: '[]' }), __metadata('design:type', Array)],
  SiteContent.prototype,
  'stats',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'jsonb', default: '[]' }), __metadata('design:type', Array)],
  SiteContent.prototype,
  'services',
  void 0,
);
__decorate(
  [(0, typeorm_1.CreateDateColumn)(), __metadata('design:type', Date)],
  SiteContent.prototype,
  'createdAt',
  void 0,
);
__decorate(
  [(0, typeorm_1.UpdateDateColumn)(), __metadata('design:type', Date)],
  SiteContent.prototype,
  'updatedAt',
  void 0,
);
__decorate(
  [
    (0, typeorm_1.BeforeInsert)(),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', []),
    __metadata('design:returntype', void 0),
  ],
  SiteContent.prototype,
  'generateId',
  null,
);
exports.SiteContent = SiteContent = __decorate([(0, typeorm_1.Entity)('site_contents')], SiteContent);
let Project = class Project {
  _id;
  title;
  year;
  image;
  problem;
  solution;
  stack;
  outcome;
  link;
  featured;
  downloadable;
  visible;
  price;
  codeKey;
  order;
  createdAt;
  updatedAt;
  generateId() {
    if (!this._id) this._id = (0, crypto_1.randomUUID)();
  }
};
exports.Project = Project;
__decorate([(0, typeorm_1.PrimaryColumn)('uuid'), __metadata('design:type', String)], Project.prototype, '_id', void 0);
__decorate([(0, typeorm_1.Column)(), __metadata('design:type', String)], Project.prototype, 'title', void 0);
__decorate(
  [(0, typeorm_1.Column)({ default: '' }), __metadata('design:type', String)],
  Project.prototype,
  'year',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: '' }), __metadata('design:type', String)],
  Project.prototype,
  'image',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'text', default: '' }), __metadata('design:type', String)],
  Project.prototype,
  'problem',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'text', default: '' }), __metadata('design:type', String)],
  Project.prototype,
  'solution',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'text', default: '' }), __metadata('design:type', String)],
  Project.prototype,
  'stack',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'text', default: '' }), __metadata('design:type', String)],
  Project.prototype,
  'outcome',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: '#' }), __metadata('design:type', String)],
  Project.prototype,
  'link',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: true }), __metadata('design:type', Boolean)],
  Project.prototype,
  'featured',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: false }), __metadata('design:type', Boolean)],
  Project.prototype,
  'downloadable',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: true }), __metadata('design:type', Boolean)],
  Project.prototype,
  'visible',
  void 0,
);
__decorate(
  [
    (0, typeorm_1.Column)({ type: 'numeric', precision: 12, scale: 2, default: 0, transformer: numericTransformer }),
    __metadata('design:type', Number),
  ],
  Project.prototype,
  'price',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'varchar', nullable: true }), __metadata('design:type', Object)],
  Project.prototype,
  'codeKey',
  void 0,
);
__decorate(
  [(0, typeorm_1.Index)(), (0, typeorm_1.Column)({ type: 'int', default: 0 }), __metadata('design:type', Number)],
  Project.prototype,
  'order',
  void 0,
);
__decorate(
  [(0, typeorm_1.CreateDateColumn)(), __metadata('design:type', Date)],
  Project.prototype,
  'createdAt',
  void 0,
);
__decorate(
  [(0, typeorm_1.UpdateDateColumn)(), __metadata('design:type', Date)],
  Project.prototype,
  'updatedAt',
  void 0,
);
__decorate(
  [
    (0, typeorm_1.BeforeInsert)(),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', []),
    __metadata('design:returntype', void 0),
  ],
  Project.prototype,
  'generateId',
  null,
);
exports.Project = Project = __decorate([(0, typeorm_1.Entity)('projects')], Project);
let ContactMessage = class ContactMessage {
  _id;
  firstName;
  lastName;
  email;
  message;
  token;
  replies;
  read;
  createdAt;
  updatedAt;
  generateId() {
    if (!this._id) this._id = (0, crypto_1.randomUUID)();
  }
};
exports.ContactMessage = ContactMessage;
__decorate(
  [(0, typeorm_1.PrimaryColumn)('uuid'), __metadata('design:type', String)],
  ContactMessage.prototype,
  '_id',
  void 0,
);
__decorate([(0, typeorm_1.Column)(), __metadata('design:type', String)], ContactMessage.prototype, 'firstName', void 0);
__decorate([(0, typeorm_1.Column)(), __metadata('design:type', String)], ContactMessage.prototype, 'lastName', void 0);
__decorate([(0, typeorm_1.Column)(), __metadata('design:type', String)], ContactMessage.prototype, 'email', void 0);
__decorate(
  [(0, typeorm_1.Column)({ type: 'text' }), __metadata('design:type', String)],
  ContactMessage.prototype,
  'message',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ unique: true }), __metadata('design:type', String)],
  ContactMessage.prototype,
  'token',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'jsonb', default: '[]' }), __metadata('design:type', Array)],
  ContactMessage.prototype,
  'replies',
  void 0,
);
__decorate(
  [(0, typeorm_1.Index)(), (0, typeorm_1.Column)({ default: false }), __metadata('design:type', Boolean)],
  ContactMessage.prototype,
  'read',
  void 0,
);
__decorate(
  [(0, typeorm_1.CreateDateColumn)(), __metadata('design:type', Date)],
  ContactMessage.prototype,
  'createdAt',
  void 0,
);
__decorate(
  [(0, typeorm_1.UpdateDateColumn)(), __metadata('design:type', Date)],
  ContactMessage.prototype,
  'updatedAt',
  void 0,
);
__decorate(
  [
    (0, typeorm_1.BeforeInsert)(),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', []),
    __metadata('design:returntype', void 0),
  ],
  ContactMessage.prototype,
  'generateId',
  null,
);
exports.ContactMessage = ContactMessage = __decorate([(0, typeorm_1.Entity)('contact_messages')], ContactMessage);
let Purchase = class Purchase {
  _id;
  projectId;
  projectTitle;
  email;
  amount;
  currency;
  paystackReference;
  status;
  downloadCode;
  downloadToken;
  downloadTokenUsed;
  downloadTokenUsedAt;
  createdAt;
  updatedAt;
  generateId() {
    if (!this._id) this._id = (0, crypto_1.randomUUID)();
  }
};
exports.Purchase = Purchase;
__decorate(
  [(0, typeorm_1.PrimaryColumn)('uuid'), __metadata('design:type', String)],
  Purchase.prototype,
  '_id',
  void 0,
);
__decorate(
  [(0, typeorm_1.Index)(), (0, typeorm_1.Column)({ type: 'uuid' }), __metadata('design:type', String)],
  Purchase.prototype,
  'projectId',
  void 0,
);
__decorate([(0, typeorm_1.Column)(), __metadata('design:type', String)], Purchase.prototype, 'projectTitle', void 0);
__decorate([(0, typeorm_1.Column)(), __metadata('design:type', String)], Purchase.prototype, 'email', void 0);
__decorate(
  [
    (0, typeorm_1.Column)({ type: 'numeric', precision: 12, scale: 2, transformer: numericTransformer }),
    __metadata('design:type', Number),
  ],
  Purchase.prototype,
  'amount',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: 'USD' }), __metadata('design:type', String)],
  Purchase.prototype,
  'currency',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ unique: true }), __metadata('design:type', String)],
  Purchase.prototype,
  'paystackReference',
  void 0,
);
__decorate(
  [
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ type: 'varchar', default: 'pending' }),
    __metadata('design:type', String),
  ],
  Purchase.prototype,
  'status',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'varchar', nullable: true }), __metadata('design:type', Object)],
  Purchase.prototype,
  'downloadCode',
  void 0,
);
__decorate(
  [
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ type: 'varchar', nullable: true }),
    __metadata('design:type', Object),
  ],
  Purchase.prototype,
  'downloadToken',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: false }), __metadata('design:type', Boolean)],
  Purchase.prototype,
  'downloadTokenUsed',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'timestamp', nullable: true }), __metadata('design:type', Object)],
  Purchase.prototype,
  'downloadTokenUsedAt',
  void 0,
);
__decorate(
  [(0, typeorm_1.CreateDateColumn)(), __metadata('design:type', Date)],
  Purchase.prototype,
  'createdAt',
  void 0,
);
__decorate(
  [(0, typeorm_1.UpdateDateColumn)(), __metadata('design:type', Date)],
  Purchase.prototype,
  'updatedAt',
  void 0,
);
__decorate(
  [
    (0, typeorm_1.BeforeInsert)(),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', []),
    __metadata('design:returntype', void 0),
  ],
  Purchase.prototype,
  'generateId',
  null,
);
exports.Purchase = Purchase = __decorate([(0, typeorm_1.Entity)('purchases')], Purchase);
let CartOrder = class CartOrder {
  _id;
  email;
  items;
  total;
  currency;
  paystackReference;
  status;
  createdAt;
  updatedAt;
  generateId() {
    if (!this._id) this._id = (0, crypto_1.randomUUID)();
  }
};
exports.CartOrder = CartOrder;
__decorate(
  [(0, typeorm_1.PrimaryColumn)('uuid'), __metadata('design:type', String)],
  CartOrder.prototype,
  '_id',
  void 0,
);
__decorate([(0, typeorm_1.Column)(), __metadata('design:type', String)], CartOrder.prototype, 'email', void 0);
__decorate(
  [(0, typeorm_1.Column)({ type: 'jsonb', default: '[]' }), __metadata('design:type', Array)],
  CartOrder.prototype,
  'items',
  void 0,
);
__decorate(
  [
    (0, typeorm_1.Column)({ type: 'numeric', precision: 12, scale: 2, transformer: numericTransformer }),
    __metadata('design:type', Number),
  ],
  CartOrder.prototype,
  'total',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ default: 'USD' }), __metadata('design:type', String)],
  CartOrder.prototype,
  'currency',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ unique: true }), __metadata('design:type', String)],
  CartOrder.prototype,
  'paystackReference',
  void 0,
);
__decorate(
  [
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ type: 'varchar', default: 'pending' }),
    __metadata('design:type', String),
  ],
  CartOrder.prototype,
  'status',
  void 0,
);
__decorate(
  [(0, typeorm_1.CreateDateColumn)(), __metadata('design:type', Date)],
  CartOrder.prototype,
  'createdAt',
  void 0,
);
__decorate(
  [(0, typeorm_1.UpdateDateColumn)(), __metadata('design:type', Date)],
  CartOrder.prototype,
  'updatedAt',
  void 0,
);
__decorate(
  [
    (0, typeorm_1.BeforeInsert)(),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', []),
    __metadata('design:returntype', void 0),
  ],
  CartOrder.prototype,
  'generateId',
  null,
);
exports.CartOrder = CartOrder = __decorate([(0, typeorm_1.Entity)('cart_orders')], CartOrder);
let BlogPost = class BlogPost {
  _id;
  devToId;
  article;
  publishedAt;
  syncedAt;
  createdAt;
  updatedAt;
  generateId() {
    if (!this._id) this._id = (0, crypto_1.randomUUID)();
  }
};
exports.BlogPost = BlogPost;
__decorate(
  [(0, typeorm_1.PrimaryColumn)('uuid'), __metadata('design:type', String)],
  BlogPost.prototype,
  '_id',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'int', unique: true }), __metadata('design:type', Number)],
  BlogPost.prototype,
  'devToId',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'jsonb' }), __metadata('design:type', Object)],
  BlogPost.prototype,
  'article',
  void 0,
);
__decorate(
  [(0, typeorm_1.Index)(), (0, typeorm_1.Column)({ type: 'timestamp' }), __metadata('design:type', Date)],
  BlogPost.prototype,
  'publishedAt',
  void 0,
);
__decorate(
  [(0, typeorm_1.Column)({ type: 'timestamp' }), __metadata('design:type', Date)],
  BlogPost.prototype,
  'syncedAt',
  void 0,
);
__decorate(
  [(0, typeorm_1.CreateDateColumn)(), __metadata('design:type', Date)],
  BlogPost.prototype,
  'createdAt',
  void 0,
);
__decorate(
  [(0, typeorm_1.UpdateDateColumn)(), __metadata('design:type', Date)],
  BlogPost.prototype,
  'updatedAt',
  void 0,
);
__decorate(
  [
    (0, typeorm_1.BeforeInsert)(),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', []),
    __metadata('design:returntype', void 0),
  ],
  BlogPost.prototype,
  'generateId',
  null,
);
exports.BlogPost = BlogPost = __decorate([(0, typeorm_1.Entity)('blog_posts')], BlogPost);
/* ---------------------------------- Helpers --------------------------------- */
/**
 * Canonical first-run site content. Seeded into Postgres by seedIfEmpty()
 * on first startup — the portal can then edit every field. Kept here (not in
 * content.ts) so the seed and the offline fallback share one source of truth.
 */
exports.DEFAULT_SITE_CONTENT = {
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
async function seedIfEmpty(dataSource) {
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
    const { hash: argon2Hash } = await Promise.resolve().then(() => __importStar(require('@node-rs/argon2')));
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
    const defaults = [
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
      const title = d.title;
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
    await siteRepo.save(siteRepo.create(exports.DEFAULT_SITE_CONTENT));
  }
}
