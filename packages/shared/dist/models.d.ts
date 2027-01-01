import type { DataSource } from 'typeorm';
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
export declare class User implements IUser {
  _id: string;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  protected generateId(): void;
}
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
export declare class SiteContent implements ISiteContent {
  _id: string;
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
  createdAt: Date;
  updatedAt: Date;
  protected generateId(): void;
}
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
  visible: boolean;
  price: number;
  codeKey: string | null;
  order: number;
  createdAt?: Date;
  updatedAt?: Date;
}
export declare class Project implements IProject {
  _id: string;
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
  visible: boolean;
  price: number;
  codeKey: string | null;
  order: number;
  createdAt: Date;
  updatedAt: Date;
  protected generateId(): void;
}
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
  token: string;
  replies: IMessageReply[];
  read: boolean;
  createdAt: Date;
  updatedAt?: Date;
}
export declare class ContactMessage implements IContactMessage {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  message: string;
  token: string;
  replies: IMessageReply[];
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
  protected generateId(): void;
}
export interface IPurchase {
  _id?: string;
  projectId: string;
  projectTitle: string;
  email: string;
  amount: number;
  currency: string;
  paystackReference: string;
  status: PurchaseStatus;
  downloadCode: string | null;
  downloadToken: string | null;
  downloadTokenUsed: boolean;
  downloadTokenUsedAt: Date | null;
  createdAt: Date;
  updatedAt?: Date;
}
export declare class Purchase implements IPurchase {
  _id: string;
  projectId: string;
  projectTitle: string;
  email: string;
  amount: number;
  currency: string;
  paystackReference: string;
  status: PurchaseStatus;
  downloadCode: string | null;
  downloadToken: string | null;
  downloadTokenUsed: boolean;
  downloadTokenUsedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  protected generateId(): void;
}
/**
 * A single Paystack checkout covering multiple projects. On successful
 * payment, fulfillment creates one Purchase doc per item (each with its
 * own proof-of-purchase code and one-time download token) so the
 * existing /api/download/[token] and reissue flows work unchanged.
 */
export interface ICartOrderItem {
  projectId: string;
  projectTitle: string;
  amount: number;
}
export interface ICartOrder {
  _id?: string;
  email: string;
  items: ICartOrderItem[];
  total: number;
  currency: string;
  paystackReference: string;
  status: PurchaseStatus;
  createdAt: Date;
  updatedAt?: Date;
}
export declare class CartOrder implements ICartOrder {
  _id: string;
  email: string;
  items: ICartOrderItem[];
  total: number;
  currency: string;
  paystackReference: string;
  status: PurchaseStatus;
  createdAt: Date;
  updatedAt: Date;
  protected generateId(): void;
}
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
export declare class BlogPost implements IBlogPost {
  _id: string;
  devToId: number;
  article: unknown;
  publishedAt: Date;
  syncedAt: Date;
  createdAt: Date;
  updatedAt: Date;
  protected generateId(): void;
}
/**
 * Canonical first-run site content. Seeded into Postgres by seedIfEmpty()
 * on first startup — the portal can then edit every field. Kept here (not in
 * content.ts) so the seed and the offline fallback share one source of truth.
 */
export declare const DEFAULT_SITE_CONTENT: Omit<ISiteContent, '_id' | 'createdAt' | 'updatedAt'>;
export declare function seedIfEmpty(dataSource: DataSource): Promise<void>;
