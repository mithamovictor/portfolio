/**
 * API response types — mirror the entities exposed by the NestJS API.
 * Kept local to the web app so the client bundle never pulls in
 * server-side code (TypeORM entities, DB drivers).
 */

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
  order: number;
  codeKey?: string | null;
  createdAt?: string;
}

export interface IStat {
  value: string;
  label: string;
}

export interface IService {
  title: string;
  description: string;
  icon: string;
}

export interface ISiteContent {
  heroTitle: string;
  heroSubtitle: string;
  about: string;
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  twitter: string;
  calendlyUrl: string;
  stats: IStat[];
  services: IService[];
}

export interface DevToArticle {
  id: number;
  title: string;
  description: string;
  url: string;
  cover_image: string | null;
  social_image: string | null;
  published_at: string;
  tag_list: string[];
  reading_time_minutes: number;
  positive_reactions_count: number;
  body_markdown?: string;
}

export interface IThreadReply {
  from: 'admin' | 'client';
  body: string;
  createdAt: string;
}

export interface IContactMessage {
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  message: string;
  token: string;
  read: boolean;
  replies: IThreadReply[];
  createdAt: string;
}

export interface IPurchase {
  _id?: string;
  projectId: string;
  projectTitle: string;
  email: string;
  amount: number;
  currency: string;
  paystackReference: string;
  status: 'pending' | 'paid' | 'failed';
  downloadCode?: string;
  downloadTokenUsed?: boolean;
  createdAt: string;
}

export interface IThread {
  firstName: string;
  email: string;
  message: string;
  replies: IThreadReply[];
  createdAt: string;
}
