export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ReviewStatus = 'pending' | 'approved' | 'rejected';
export type ProfileRole = 'admin' | 'client';

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          full_name: string | null;
          role: ProfileRole;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          full_name?: string | null;
          role?: ProfileRole;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<Database['public']['Tables']['profiles']['Insert'], 'id'>>;
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          owner_id: string;
          title: string;
          category: string;
          summary: string;
          description: string | null;
          image_url: string;
          live_url: string | null;
          dribbble_url: string | null;
          case_study_url: string | null;
          tags: string[] | null;
          featured: boolean;
          published: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          title: string;
          category: string;
          summary: string;
          description?: string | null;
          image_url?: string;
          live_url?: string | null;
          dribbble_url?: string | null;
          case_study_url?: string | null;
          tags?: string[] | null;
          featured?: boolean;
          published?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<Database['public']['Tables']['projects']['Insert'], 'owner_id'>>;
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          user_id: string;
          project_id: string | null;
          author_name: string;
          author_role: string | null;
          author_avatar_url: string | null;
          company: string | null;
          headline: string | null;
          body: string;
          rating: number;
          status: ReviewStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id?: string | null;
          author_name: string;
          author_role?: string | null;
          author_avatar_url?: string | null;
          company?: string | null;
          headline?: string | null;
          body: string;
          rating: number;
          status?: ReviewStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<Database['public']['Tables']['reviews']['Insert'], 'user_id' | 'author_name'>>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      review_status: ReviewStatus;
      profile_role: ProfileRole;
    };
    CompositeTypes: Record<string, never>;
  };
};

export type ProjectRecord = Database['public']['Tables']['projects']['Row'];
export type ReviewRecord = Database['public']['Tables']['reviews']['Row'];
export type ProfileRecord = Database['public']['Tables']['profiles']['Row'];

