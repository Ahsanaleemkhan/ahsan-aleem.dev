import content from "@/data/content.json";

export interface PersonalInfo {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  github: string;
  linkedin: string;
  upwork?: string;
  tagline: string;
  bio: string;
}

export interface Stat {
  value: number;
  suffix: string;
  label: string;
}

export interface ExperienceItem {
  id: number;
  position: string;
  company: string;
  period: string;
  current: boolean;
  logo: string;
  highlights: string[];
}

export type ProjectCategory = "All" | "Custom" | "WordPress" | "Shopify";

export interface Project {
  id: number;
  name: string;
  url: string;
  category: Exclude<ProjectCategory, "All">;
  previewMode?: "iframe" | "screenshot";
  screenshot?: string;
}

export interface Skill {
  name: string;
  level: number;
}

export interface EducationItem {
  degree: string;
  institution: string;
  duration?: string;
  logo?: string | null;
  tagline?: string;
  note: string;
  highlights?: string[];
  accentColor?: string;
}

export type ProductCategory =
  | "All"
  | "WordPress Plugins"
  | "Shopify Apps"
  | "Custom Software"
  | "N8N Workflows";

export interface Product {
  id: number;
  name: string;
  tagline: string;
  description: string;
  category: Exclude<ProductCategory, "All">;
  emoji: string;
  tags: string[];
  status: "Live" | "Beta" | "Coming Soon";
  features: string[];
  color: string;
  demoUrl?: string;
}

export interface HeroConfig {
  availabilityText: string;
  headlineTop: string;
  headlineAccent: string;
  description: string;
  roles: string[];
}

export interface NavLink {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

interface ContentData {
  personalInfo: PersonalInfo;
  stats: Stat[];
  experience: ExperienceItem[];
  projects: Project[];
  technicalSkills: Skill[];
  tools: string[];
  education: EducationItem[];
  products: Product[];
  navLinks?: NavLink[];
  hero?: HeroConfig;
  aboutHighlights?: string[];
  socialLinks?: SocialLink[];
}

const defaultPersonalInfo: PersonalInfo = {
  name: "Ahsan Aleem",
  title: "Senior Full Stack Developer",
  email: "ahsanaleemofficial@gmail.com",
  phone: "+92 3117044164",
  location: "Lahore, Pakistan",
  website: "https://ahsan-aleem.dev",
  github: "https://github.com/Ahsanaleemkhan",
  linkedin: "https://www.linkedin.com/in/ahsan-aleem-dev",
  upwork: "https://www.upwork.com/freelancers/~01a8a3230908761fe4?mp_source=share",
  tagline:
    "A creative and dynamic WordPress developer with a focus on custom theme development, Shopify expert in custom themes, and MERN Stack developer skilled at developing scalable web applications that meet specific client needs.",
  bio:
    "I'm a passionate Full Stack Developer with 3+ years of experience crafting digital experiences. From custom WordPress themes to complex MERN Stack applications, I bring ideas to life with clean, efficient code and pixel-perfect design.",
};

const defaultHero: HeroConfig = {
  availabilityText: "Available for work",
  headlineTop: "Senior Full",
  headlineAccent: "Stack Developer",
  description:
    "Crafting digital experiences with clean code and pixel-perfect design. From custom WordPress themes to scalable MERN applications.",
  roles: ["WordPress Expert", "Shopify Specialist", "MERN Stack Developer", "Full Stack Developer"],
};

const defaultNavLinks: NavLink[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Products", href: "#products" },
  { label: "Contact", href: "#contact" },
];

const defaultAboutHighlights = [
  "Custom WordPress & Shopify theme development from scratch",
  "MERN Stack applications with real-time features",
  "E-commerce solutions with payment integrations",
  "API development and third-party integrations",
];

const raw = content as Partial<ContentData>;

export const personalInfo: PersonalInfo = {
  ...defaultPersonalInfo,
  ...(raw.personalInfo ?? {}),
};

const heroRaw = (raw.hero ?? {}) as Partial<HeroConfig>;
export const hero: HeroConfig = {
  ...defaultHero,
  ...heroRaw,
  roles: Array.isArray(heroRaw.roles) && heroRaw.roles.length > 0 ? heroRaw.roles : defaultHero.roles,
};

export const stats: Stat[] = Array.isArray(raw.stats) ? (raw.stats as Stat[]) : [];
export const experience: ExperienceItem[] = Array.isArray(raw.experience)
  ? (raw.experience as ExperienceItem[])
  : [];
export const projects: Project[] = Array.isArray(raw.projects) ? (raw.projects as Project[]) : [];
export const technicalSkills: Skill[] = Array.isArray(raw.technicalSkills)
  ? (raw.technicalSkills as Skill[])
  : [];
export const tools: string[] = Array.isArray(raw.tools) ? (raw.tools as string[]) : [];
export const education: EducationItem[] = Array.isArray(raw.education)
  ? (raw.education as EducationItem[])
  : [];
export const products: Product[] = Array.isArray(raw.products) ? (raw.products as Product[]) : [];

export const navLinks: NavLink[] = Array.isArray(raw.navLinks) && raw.navLinks.length > 0
  ? (raw.navLinks as NavLink[])
  : defaultNavLinks;

export const aboutHighlights: string[] = Array.isArray(raw.aboutHighlights) && raw.aboutHighlights.length > 0
  ? (raw.aboutHighlights as string[])
  : defaultAboutHighlights;

export const socialLinks: SocialLink[] =
  Array.isArray(raw.socialLinks) && raw.socialLinks.length > 0
    ? (raw.socialLinks as SocialLink[])
    : [
        { label: "GitHub", href: personalInfo.github },
        { label: "LinkedIn", href: personalInfo.linkedin },
        { label: "Upwork", href: personalInfo.upwork ?? "" },
        { label: "Email", href: `mailto:${personalInfo.email}` },
      ].filter((link) => link.href);
