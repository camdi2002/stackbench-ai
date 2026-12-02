export interface AffiliateTool {
  id: string;
  name: string;
  category: string;
  tagline: string;
  pricing: string;
  commission: string;
  network: string;
  signupUrl: string;
  affiliateUrl: string;
  rating: number;
  bestFor: string;
  pros: string[];
  cons: string[];
}

export interface SiteConfig {
  siteName: string;
  tagline: string;
  siteUrl: string;
  contactEmail: string;
  author: string;
  affiliates: AffiliateTool[];
}

export interface ComparisonRow {
  feature: string;
  values: string[];
}

export interface ArticleSection {
  heading: string;
  body: string;
}

export interface ArticleFaq {
  q: string;
  a: string;
}

export interface Article {
  slug: string;
  title: string;
  metaDescription: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  featuredTools: string[];
  quickVerdict: string;
  comparisonRows: ComparisonRow[];
  sections: ArticleSection[];
  faqs: ArticleFaq[];
}
