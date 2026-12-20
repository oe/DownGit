export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  code?: {
    label?: string;
    content: string;
  };
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface Guide {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  keywords: string;
  category: string;
  readingTime: string;
  updatedAt: string;
  summary: string;
  sections: GuideSection[];
  faqs: GuideFaq[];
}
