export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type TableRow<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type TableInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];

export type TableUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          first_name: string | null;
          avatar_url: string | null;
          role: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          first_name?: string | null;
          avatar_url?: string | null;
          role?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string;
          first_name?: string | null;
          avatar_url?: string | null;
          role?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      couples: {
        Row: {
          id: string;
          name: string;
          slug: string | null;
          wedding_date: string | null;
          relationship_start_date: string | null;
          cover_image_url: string | null;
          main_phrase: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug?: string | null;
          wedding_date?: string | null;
          relationship_start_date?: string | null;
          cover_image_url?: string | null;
          main_phrase?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["couples"]["Insert"]>;
        Relationships: [];
      };
      couple_members: {
        Row: {
          id: string;
          couple_id: string;
          user_id: string;
          member_name: string;
          member_role: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          user_id: string;
          member_name: string;
          member_role?: string;
          created_at?: string;
        };
        Update: {
          member_name?: string;
          member_role?: string;
        };
        Relationships: [];
      };
      wedding_categories: {
        Row: {
          id: string;
          couple_id: string;
          name: string;
          description: string | null;
          cover_image_url: string | null;
          status: string;
          progress: number;
          estimated_budget: number;
          sort_order: number;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          name: string;
          description?: string | null;
          cover_image_url?: string | null;
          status?: string;
          progress?: number;
          estimated_budget?: number;
          sort_order?: number;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["wedding_categories"]["Insert"]>;
        Relationships: [];
      };
      house_rooms: {
        Row: {
          id: string;
          couple_id: string;
          name: string;
          description: string | null;
          style: string | null;
          color_palette: Json;
          cover_image_url: string | null;
          status: string;
          progress: number;
          estimated_budget: number;
          sort_order: number;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          name: string;
          description?: string | null;
          style?: string | null;
          color_palette?: Json;
          cover_image_url?: string | null;
          status?: string;
          progress?: number;
          estimated_budget?: number;
          sort_order?: number;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["house_rooms"]["Insert"]>;
        Relationships: [];
      };
      inspirations: {
        Row: {
          id: string;
          couple_id: string;
          type: "wedding" | "house";
          wedding_category_id: string | null;
          house_room_id: string | null;
          title: string;
          description: string | null;
          image_url: string;
          storage_path: string | null;
          source_url: string | null;
          tags: string[];
          status: string;
          is_couple_choice: boolean;
          estimated_price: number | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          type: "wedding" | "house";
          wedding_category_id?: string | null;
          house_room_id?: string | null;
          title: string;
          description?: string | null;
          image_url: string;
          storage_path?: string | null;
          source_url?: string | null;
          tags?: string[];
          status?: string;
          is_couple_choice?: boolean;
          estimated_price?: number | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["inspirations"]["Insert"]>;
        Relationships: [];
      };
      inspiration_favorites: {
        Row: {
          id: string;
          inspiration_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          inspiration_id: string;
          user_id?: string;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      comparisons: {
        Row: {
          id: string;
          couple_id: string;
          title: string;
          question: string | null;
          option_a_inspiration_id: string;
          option_b_inspiration_id: string;
          status: string;
          winner_inspiration_id: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          title: string;
          question?: string | null;
          option_a_inspiration_id: string;
          option_b_inspiration_id: string;
          status?: string;
          winner_inspiration_id?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["comparisons"]["Insert"]>;
        Relationships: [];
      };
      comparison_votes: {
        Row: {
          id: string;
          comparison_id: string;
          user_id: string;
          selected_inspiration_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          comparison_id: string;
          user_id?: string;
          selected_inspiration_id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          selected_inspiration_id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      comments: {
        Row: {
          id: string;
          couple_id: string;
          inspiration_id: string | null;
          parent_id: string | null;
          content: string;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          inspiration_id?: string | null;
          parent_id?: string | null;
          content: string;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          content?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      choices: {
        Row: {
          id: string;
          couple_id: string;
          type: "wedding" | "house";
          inspiration_id: string | null;
          wedding_category_id: string | null;
          house_room_id: string | null;
          title: string;
          description: string | null;
          decision_date: string;
          estimated_value: number | null;
          actual_value: number | null;
          status: string;
          decided_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          type: "wedding" | "house";
          inspiration_id?: string | null;
          wedding_category_id?: string | null;
          house_room_id?: string | null;
          title: string;
          description?: string | null;
          decision_date?: string;
          estimated_value?: number | null;
          actual_value?: number | null;
          status?: string;
          decided_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["choices"]["Insert"]>;
        Relationships: [];
      };
      tasks: {
        Row: {
          id: string;
          couple_id: string;
          type: "wedding" | "house";
          wedding_category_id: string | null;
          house_room_id: string | null;
          title: string;
          description: string | null;
          assigned_to: string | null;
          assigned_to_both: boolean;
          due_date: string | null;
          priority: string;
          status: string;
          kanban_column: string;
          completed_at: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          type: "wedding" | "house";
          wedding_category_id?: string | null;
          house_room_id?: string | null;
          title: string;
          description?: string | null;
          assigned_to?: string | null;
          assigned_to_both?: boolean;
          due_date?: string | null;
          priority?: string;
          status?: string;
          kanban_column?: string;
          completed_at?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["tasks"]["Insert"]>;
        Relationships: [];
      };
      budget_items: {
        Row: {
          id: string;
          couple_id: string;
          type: "wedding" | "house";
          wedding_category_id: string | null;
          house_room_id: string | null;
          title: string;
          description: string | null;
          supplier_name: string | null;
          estimated_value: number;
          actual_value: number;
          amount_paid: number;
          due_date: string | null;
          payment_date: string | null;
          status: string;
          responsible_user_id: string | null;
          notes: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          type: "wedding" | "house";
          wedding_category_id?: string | null;
          house_room_id?: string | null;
          title: string;
          description?: string | null;
          supplier_name?: string | null;
          estimated_value?: number;
          actual_value?: number;
          amount_paid?: number;
          due_date?: string | null;
          payment_date?: string | null;
          status?: string;
          responsible_user_id?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["budget_items"]["Insert"]>;
        Relationships: [];
      };
      timeline_events: {
        Row: {
          id: string;
          couple_id: string;
          title: string;
          event_date: string;
          description: string | null;
          image_url: string | null;
          storage_path: string | null;
          special_phrase: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          title: string;
          event_date: string;
          description?: string | null;
          image_url?: string | null;
          storage_path?: string | null;
          special_phrase?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["timeline_events"]["Insert"]>;
        Relationships: [];
      };
      couple_settings: {
        Row: {
          id: string;
          couple_id: string;
          wedding_date: string | null;
          relationship_start_date: string | null;
          main_phrase: string | null;
          cover_image_url: string | null;
          currency: string;
          theme: string;
          show_financial_values: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          wedding_date?: string | null;
          relationship_start_date?: string | null;
          main_phrase?: string | null;
          cover_image_url?: string | null;
          currency?: string;
          theme?: string;
          show_financial_values?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["couple_settings"]["Insert"]>;
        Relationships: [];
      };
      activity_logs: {
        Row: {
          id: string;
          couple_id: string;
          user_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          description: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          user_id?: string | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          description: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_couple_member: {
        Args: {
          target_couple_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
  };
}
