export interface ClientReview {
  id: string;
  clientName: string;
  role: string;
  company: string;
  projectType: string;
  rating: number;
  quote: string;
  metricBadge: string;
  avatarInitials: string;
  featured?: boolean;
}
