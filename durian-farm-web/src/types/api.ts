export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  is_active: boolean;
  organization?: { id: string; name: string } | null;
}

export interface LoginPayload {
  token: string;
  token_type: 'Bearer';
  expires_at?: string | null;
  user: ApiUser;
  roles: string[];
  permissions: string[];
}

export interface MePayload {
  user: ApiUser;
  roles: string[];
  permissions: string[];
  is_farmer: boolean;
}

export interface DashboardSummary {
  totals?: {
    villages?: number;
    blocks?: number;
    gardens?: number;
    trees?: number;
  };
  harvest?: {
    total_records?: number;
    total_fruits?: number;
    total_weight_kg?: number;
  };
  [key: string]: unknown;
}
