export type ContactStatus = 'open' | 'answered' | 'closed';

export const CONTACT_STATUS_LABELS: Record<ContactStatus, string> = {
  open: 'Open',
  answered: 'Answered',
  closed: 'Closed',
};

export interface ContactFormModel {
  id: number;
  subject: string;
  name: string;
  email: string;
  user_id: number | null;
  status: ContactStatus;
  created_at: string;
  updated_at: string;
  last_message_at: string;
  preview?: string;
  reply_count?: number;
  is_guest?: boolean;
  last_from_staff?: boolean;
}

export interface ContactMessageModel {
  id: number;
  from_staff: boolean;
  author_name: string;
  body: string;
  created_at: string;
}

export interface ContactThreadModel extends ContactFormModel {
  messages: ContactMessageModel[];
}

export type ContactCounts = Record<ContactStatus, number>;

export interface ContactPageModel {
  items: ContactFormModel[];
  total: number;
  skip: number;
  limit: number;
  status_counts: ContactCounts;
}
