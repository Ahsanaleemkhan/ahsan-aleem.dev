export const personalInfo = {
  name: "Ahsan Aleem",
  title: "Senior Full Stack Developer",
  email: "ahsanaleemofficial@gmail.com",
  phone: "+92 3117044164",
  location: "Lahore, Pakistan",
  website: "https://ahsan-aleem.dev",
  tagline:
    "A creative and dynamic WordPress developer with a focus on custom theme development, Shopify expert in custom themes, and MERN Stack developer skilled at developing scalable web applications that meet specific client needs.",
  bio: "I'm a passionate Full Stack Developer with 3+ years of experience crafting digital experiences. From custom WordPress themes to complex MERN Stack applications, I bring ideas to life with clean, efficient code and pixel-perfect design.",
  github: "https://github.com/Ahsanaleemkhan",
  linkedin: "https://www.linkedin.com/in/ahsan-aleem-dev",
  upwork: "https://www.upwork.com/freelancers/~01a8a3230908761fe4?mp_source=share",
};

export const stats = [
  { value: 3, suffix: "+", label: "Years Experience" },
  { value: 50, suffix: "+", label: "Projects Completed" },
  { value: 4, suffix: "", label: "Companies Worked" },
];

export const experience = [
  {
    id: 1,
    position: "Senior Full Stack Developer",
    company: "Digibit Agency",
    period: "Feb 2025 – Present",
    current: true,
    highlights: [
      "Developed custom WordPress and Shopify themes, delivering high-performance websites and e-commerce solutions",
      "Led full-stack project execution with the MERN stack, optimizing integration and user experience",
    ],
    logo: "/images/digibit-logo.jpeg",
  },
  {
    id: 2,
    position: "CMS Developer",
    company: "Digitonz Marketing Agency",
    period: "Jul 2024 – Jan 2025",
    current: false,
    highlights: [
      "Developed and customized CMS platforms, ensuring seamless content management and user-friendly interfaces",
      "Created a custom Buyback plugin and forms plugin for WordPress",
      "Designed custom Shopify product variant displays as an app",
    ],
    logo: "/images/digitonz-logo.webp",
  },
  {
    id: 3,
    position: "MERN Stack Developer",
    company: "Webtime Solutions",
    period: "Sep 2023 – Jul 2024",
    current: false,
    highlights: [
      "Developed scalable web applications using MongoDB, Express, React, and Node.js",
      "Built and optimized RESTful APIs, enhancing system performance",
      "Implemented real-time features and integrated third-party services",
    ],
    logo: "/images/webtime-logo.jpg",
  },
  {
    id: 4,
    position: "WordPress & Shopify Developer",
    company: "Armada Marketing Agency",
    period: "Sep 2022 – Jul 2023",
    current: false,
    highlights: [
      "Developed custom WordPress and Shopify themes, delivering responsive websites",
      "Customized Shopify apps and WordPress plugins",
      "Integrated third-party tools and APIs",
    ],
    logo: "/images/armada.jpg",
  },
];

export type ProjectCategory = "All" | "Custom" | "WordPress" | "Shopify";

export interface Project {
  id: number;
  name: string;
  url: string;
  category: ProjectCategory;
  previewMode?: "iframe" | "screenshot";
  screenshot?: string;
}

export const projects: Project[] = [
  // Custom
  { id: 1, name: "Chinese New Year", url: "https://chinesenewyear.net/", category: "Custom" },
  { id: 2, name: "Indian House Sale", url: "https://sale.indianhouse.co.uk/", category: "Custom" },
  { id: 3, name: "Wego Pakistan", url: "https://www.wego.pk/", category: "Custom" },
  { id: 4, name: "CheapOair", url: "https://www.cheapoair.com/", category: "Custom" },
  { id: 5, name: "Aslams", url: "https://aslams.pk/", category: "Custom" },
  { id: 6, name: "Pizza Junction", url: "http://pizzajunction.pk/", category: "Custom" },

  // WordPress
  { id: 7, name: "Marcelo Design X", url: "https://www.marcelodesignx.com/", category: "WordPress" },
  { id: 8, name: "Developify", url: "https://www.developify.net/", category: "WordPress" },
  { id: 9, name: "Bin Khalid Group", url: "https://binkhalidgroup.com/", category: "WordPress" },
  { id: 10, name: "Droplets of Mercy", url: "https://dropletsofmercy.org/", category: "WordPress" },
  { id: 11, name: "Visionary Merger", url: "https://visionarymerger.com/", category: "WordPress" },
  { id: 12, name: "StockToc", url: "https://stocktoc.com/", category: "WordPress" },
  { id: 13, name: "Fulfillit", url: "https://fulfillit.pk/", category: "WordPress" },
  { id: 14, name: "RepStack", url: "https://repstack.co/", category: "WordPress" },

  // Shopify
  { id: 15, name: "XIIX Official", url: "https://xiixofficial.com", category: "Shopify" },
  { id: 16, name: "Al Fatah", url: "https://alfatah.pk", category: "Shopify" },
  { id: 17, name: "Sapphire Online", url: "https://pk.sapphireonline.pk", category: "Shopify" },
  { id: 18, name: "Hamme", url: "https://www.hamme.com.pk", category: "Shopify" },
  { id: 19, name: "The Row", url: "https://www.therow.com", category: "Shopify" },
  { id: 20, name: "Vapour Bull", url: "https://vapourbull.co.uk/", category: "Shopify" },
  { id: 21, name: "Best Vapes", url: "https://bestvapes.co.uk/", category: "Shopify" },
  { id: 22, name: "Lorianne", url: "https://ae.lorianne-lr.com/", category: "Shopify" },
  { id: 23, name: "Vape Kraze", url: "https://vapekraze.co.uk/", category: "Shopify" },
  { id: 24, name: "Sentimental Creations", url: "https://sentimentalcreationsco.com/", category: "Shopify" },
  { id: 25, name: "Make Love California", url: "https://makelovecalifornia.com/", category: "Shopify" },
  { id: 26, name: "Dahlia by Humaira", url: "https://dahliabyhumaira.com", category: "Shopify" },
];

export const technicalSkills = [
  { name: "Custom WordPress & Shopify Theme Development", level: 96 },
  { name: "MERN Stack (MongoDB, Express, React, Node.js)", level: 88 },
  { name: "E-commerce Solutions & Integration", level: 94 },
  { name: "RESTful API Development", level: 85 },
  { name: "SEO Optimization", level: 80 },
  { name: "AI & Automation Integration", level: 75 },
];

export const tools = [
  "React.js",
  "Next.js",
  "Node.js",
  "Express",
  "MongoDB",
  "MySQL",
  "WordPress",
  "WooCommerce",
  "Shopify",
  "Liquid",
  "Git / GitHub",
  "Figma",
  "Tailwind CSS",
  "TypeScript",
];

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

export const products: Product[] = [
  // WordPress Plugins
  {
    id: 1,
    name: "WP Buyback Pro",
    tagline: "Complete buyback & trade-in management for WooCommerce",
    description:
      "A powerful WordPress plugin that adds a full-featured buyback/trade-in system to any WooCommerce store. Customers submit items, get instant quotes, and track their trade-in status — all from a sleek frontend interface.",
    category: "WordPress Plugins",
    emoji: "🔄",
    tags: ["WooCommerce", "PHP", "REST API", "AJAX"],
    status: "Live",
    features: [
      "Dynamic pricing engine with condition-based quotes",
      "Multi-step submission form with file uploads",
      "Admin dashboard with status pipeline",
      "Email notifications at every stage",
      "CSV export for accounting",
    ],
    color: "#21759b",
  },
  {
    id: 2,
    name: "Smart Forms Builder",
    tagline: "Drag-and-drop form builder with advanced conditional logic",
    description:
      "A lightweight yet powerful form builder plugin for WordPress. Build complex multi-step forms with conditional logic, file uploads, and direct CRM integrations — no bloat, no monthly fees.",
    category: "WordPress Plugins",
    emoji: "📋",
    tags: ["PHP", "JavaScript", "MySQL", "Webhooks"],
    status: "Live",
    features: [
      "Visual drag-and-drop builder",
      "Conditional logic & branching",
      "Webhook & Zapier integration",
      "Spam protection built-in",
      "PDF submissions export",
    ],
    color: "#21759b",
  },
  {
    id: 3,
    name: "SEO Booster WP",
    tagline: "AI-powered SEO analysis and schema markup generator",
    description:
      "Automates on-page SEO audits, generates schema markup for products, articles, and local businesses, and provides actionable optimization recommendations powered by AI suggestions.",
    category: "WordPress Plugins",
    emoji: "🚀",
    tags: ["PHP", "OpenAI API", "JSON-LD", "REST API"],
    status: "Beta",
    features: [
      "AI content optimization hints",
      "Automatic schema markup injection",
      "Page speed recommendations",
      "Sitemap auto-generation",
      "Google Search Console integration",
    ],
    color: "#21759b",
  },

  // Shopify Apps
  {
    id: 4,
    name: "Variant Visualizer",
    tagline: "Rich product variant swatches with live preview",
    description:
      "Replaces default Shopify dropdowns with beautiful color/image swatches, size grids, and material tiles. Customers see exactly what they're selecting — reducing returns and boosting conversions.",
    category: "Shopify Apps",
    emoji: "🎨",
    tags: ["Shopify CLI", "Liquid", "React", "GraphQL"],
    status: "Live",
    features: [
      "Color, image & text swatch types",
      "Cross-variant image switching",
      "Out-of-stock visual indicators",
      "Mobile-optimized touch UX",
      "Works with all themes",
    ],
    color: "#96bf48",
  },
  {
    id: 5,
    name: "Bundle Builder",
    tagline: "Create custom product bundles and kits with dynamic pricing",
    description:
      "Let customers build their own product bundles with real-time price calculations, quantity rules, and discount tiers. Increases average order value with minimal merchant setup.",
    category: "Shopify Apps",
    emoji: "📦",
    tags: ["Shopify API", "Node.js", "React", "Polaris"],
    status: "Live",
    features: [
      "Drag-and-drop bundle composer",
      "Tiered discount rules",
      "Min/max quantity controls",
      "Real-time price calculator",
      "Inventory sync across bundle items",
    ],
    color: "#96bf48",
  },
  {
    id: 6,
    name: "Review Collector",
    tagline: "Automated post-purchase review requests with rich media",
    description:
      "Automatically sends branded review request emails after delivery, supports photo/video reviews, and displays them in a stunning masonry gallery widget — fully customizable to match any storefront.",
    category: "Shopify Apps",
    emoji: "⭐",
    tags: ["Node.js", "Shopify Webhooks", "React", "SendGrid"],
    status: "Beta",
    features: [
      "Smart delivery-triggered emails",
      "Photo & video review support",
      "SEO-rich review schema",
      "Masonry gallery widget",
      "Q&A module for products",
    ],
    color: "#96bf48",
  },

  // Custom Software
  {
    id: 7,
    name: "POS System",
    tagline: "Modern point-of-sale for retail and restaurants",
    description:
      "A full-featured web-based POS system built with the MERN stack. Handles products, inventory, orders, receipts, staff management, and real-time analytics — works offline too.",
    category: "Custom Software",
    emoji: "🏪",
    tags: ["React", "Node.js", "MongoDB", "Socket.io"],
    status: "Live",
    features: [
      "Offline-first with sync on reconnect",
      "Multi-till, multi-location support",
      "Barcode scanner integration",
      "Real-time sales dashboard",
      "Role-based staff permissions",
    ],
    color: "#3b82f6",
  },
  {
    id: 8,
    name: "Inventory Manager",
    tagline: "Real-time inventory tracking with low-stock alerts",
    description:
      "A standalone inventory management SaaS for small businesses. Tracks stock across warehouses, generates purchase orders automatically when thresholds are hit, and integrates with WooCommerce and Shopify.",
    category: "Custom Software",
    emoji: "📊",
    tags: ["Next.js", "PostgreSQL", "REST API", "Webhooks"],
    status: "Live",
    features: [
      "Multi-warehouse stock tracking",
      "Automated low-stock purchase orders",
      "Shopify & WooCommerce sync",
      "Barcode / QR label printing",
      "Supplier management module",
    ],
    color: "#3b82f6",
  },
  {
    id: 9,
    name: "Client Portal",
    tagline: "White-label client portal for agencies and freelancers",
    description:
      "A branded client portal where agencies deliver project updates, share files, collect feedback, send invoices, and manage contracts — all in one clean dashboard that clients actually enjoy using.",
    category: "Custom Software",
    emoji: "🗂️",
    tags: ["Next.js", "Prisma", "Stripe", "Uploadthing"],
    status: "Beta",
    features: [
      "Project timeline & milestone view",
      "File sharing with version history",
      "Inline feedback & annotation tool",
      "Invoice generation & Stripe payments",
      "Contract e-signing",
    ],
    color: "#3b82f6",
  },

  // N8N Workflows
  {
    id: 10,
    name: "Lead Capture Automator",
    tagline: "Auto-qualify and route leads from any source to your CRM",
    description:
      "An N8N workflow that captures leads from web forms, Facebook Ads, and LinkedIn, scores them with AI, enriches with Clearbit, then routes hot leads to sales via Slack with full context — zero manual work.",
    category: "N8N Workflows",
    emoji: "🤖",
    tags: ["N8N", "OpenAI", "HubSpot", "Clearbit"],
    status: "Live",
    features: [
      "Multi-source lead capture (forms, ads, LinkedIn)",
      "AI lead scoring & qualification",
      "Data enrichment via Clearbit",
      "Smart CRM routing rules",
      "Instant Slack notifications with lead summary",
    ],
    color: "#ea580c",
  },
  {
    id: 11,
    name: "E-commerce Order Bot",
    tagline: "Automate order processing, fulfillment & customer updates",
    description:
      "Connects your Shopify or WooCommerce store to fulfillment centers, automates shipping label creation, sends branded tracking emails, and handles refund workflows — all without touching a dashboard.",
    category: "N8N Workflows",
    emoji: "📬",
    tags: ["N8N", "Shopify API", "SendGrid", "ShipStation"],
    status: "Live",
    features: [
      "Auto fulfillment trigger on payment",
      "Multi-carrier shipping label generation",
      "Branded tracking email sequences",
      "Refund & return automation",
      "Daily digest report to Slack",
    ],
    color: "#ea580c",
  },
  {
    id: 12,
    name: "Content Publisher",
    tagline: "AI-written content → published across all platforms automatically",
    description:
      "Feeds a topic list into GPT-4o, generates SEO-optimized blog posts, formats them for WordPress/Ghost/Medium, generates matching social posts, schedules everything, and posts autonomously on your calendar.",
    category: "N8N Workflows",
    emoji: "✍️",
    tags: ["N8N", "GPT-4o", "WordPress API", "Buffer"],
    status: "Beta",
    features: [
      "Topic-to-full-article generation",
      "Automatic image sourcing (Unsplash/DALL-E)",
      "WordPress & Ghost direct publishing",
      "Social media variant generation",
      "Airtable editorial calendar sync",
    ],
    color: "#ea580c",
  },
];

export const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Products", href: "#products" },
  { label: "Contact", href: "#contact" },
];
