export interface AnalyticsDaily {
  id: string;
  date: string;
  country: string | null;
  page_view: number;
  job_click: number;
  referral_click: number;
  application_count: number;
}
