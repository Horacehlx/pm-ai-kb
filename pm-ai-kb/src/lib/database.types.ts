export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          icon: string | null
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          icon?: string | null
          sort_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          icon?: string | null
          sort_order?: number
          created_at?: string
        }
      }
      scenarios: {
        Row: {
          id: string
          title: string
          slug: string
          summary: string | null
          content: string | null
          category_id: string | null
          status: "draft" | "published"
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          summary?: string | null
          content?: string | null
          category_id?: string | null
          status?: "draft" | "published"
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          summary?: string | null
          content?: string | null
          category_id?: string | null
          status?: "draft" | "published"
          created_at?: string
          updated_at?: string
        }
      }
      tools: {
        Row: {
          id: string
          name: string
          url: string
          description: string | null
          tags: string[] | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          url: string
          description?: string | null
          tags?: string[] | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          url?: string
          description?: string | null
          tags?: string[] | null
          created_at?: string
        }
      }
      scenario_tools: {
        Row: {
          scenario_id: string
          tool_id: string
        }
        Insert: {
          scenario_id: string
          tool_id: string
        }
        Update: {
          scenario_id?: string
          tool_id?: string
        }
      }
      files: {
        Row: {
          id: string
          name: string
          storage_path: string
          size_bytes: number
          mime_type: string | null
          scenario_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          storage_path: string
          size_bytes: number
          mime_type?: string | null
          scenario_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          storage_path?: string
          size_bytes?: number
          mime_type?: string | null
          scenario_id?: string | null
          created_at?: string
        }
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      scenario_status: "draft" | "published"
    }
  }
}
