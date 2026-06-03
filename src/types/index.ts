export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  openai_api_key: string | null;
  created_at: string;
}

export interface Client {
  id: string;
  user_id: string;
  business_name: string;
  industry: string | null;
  website: string | null;
  instagram_handle: string | null;
  facebook_page: string | null;
  tiktok_handle: string | null;
  linkedin_page: string | null;
  brand_voice: string | null;
  target_audience: string | null;
  monthly_goal: string | null;
  created_at: string;
  updated_at: string;
}

export type ContentStatus = 'Draft' | 'Needs Edit' | 'Approved' | 'Scheduled' | 'Posted';
export type ContentPlatform = 'Instagram' | 'Facebook' | 'TikTok' | 'LinkedIn';

export interface ContentItem {
  id: string;
  user_id: string;
  client_id: string;
  file_url: string | null;
  file_type: string | null;
  notes: string | null;
  caption: string | null;
  hook: string | null;
  cta: string | null;
  hashtags: string | null;
  status: ContentStatus;
  scheduled_date: string | null;
  platform: ContentPlatform | null;
  created_at: string;
  updated_at: string;
  clients?: Client;
}

export interface Report {
  id: string;
  user_id: string;
  client_id: string;
  month: number;
  year: number;
  ai_summary: string | null;
  what_worked: string | null;
  what_didnt_work: string | null;
  best_performing_content: string | null;
  audience_insights: string | null;
  recommendations: string | null;
  content_ideas: string | null;
  share_token: string | null;
  created_at: string;
  updated_at: string;
  clients?: Client;
  report_metrics?: ReportMetrics[];
}

export interface ReportMetrics {
  id: string;
  report_id: string;
  followers_start: number;
  followers_end: number;
  reach: number;
  impressions: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  link_clicks: number;
  leads: number;
  sales: number;
  top_post_title: string | null;
  top_post_reach: number;
  top_post_engagement: number;
}

export interface AICaptionResult {
  captions: string[];
  hooks: string[];
  cta: string;
  hashtags: string;
  platform_recommendation: string;
}

export interface AIReportResult {
  ai_summary: string;
  what_worked: string;
  what_didnt_work: string;
  best_performing_content: string;
  audience_insights: string;
  recommendations: string;
  content_ideas: string;
}
