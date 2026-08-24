export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      applications: {
        Row: {
          code: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
          project_id: string | null
        }
        Insert: {
          code?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          project_id?: string | null
        }
        Update: {
          code?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          project_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "applications_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      approval_statuses: {
        Row: {
          id: string
          is_active: boolean
          name: string
          sort_order: number
        }
        Insert: {
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          changed_at: string
          changed_by: string | null
          entity_id: string
          entity_type: string
          field_name: string | null
          id: string
          metadata: Json | null
          new_value: string | null
          old_value: string | null
        }
        Insert: {
          action: string
          changed_at?: string
          changed_by?: string | null
          entity_id: string
          entity_type: string
          field_name?: string | null
          id?: string
          metadata?: Json | null
          new_value?: string | null
          old_value?: string | null
        }
        Update: {
          action?: string
          changed_at?: string
          changed_by?: string | null
          entity_id?: string
          entity_type?: string
          field_name?: string | null
          id?: string
          metadata?: Json | null
          new_value?: string | null
          old_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_phases: {
        Row: {
          id: string
          is_active: boolean
          name: string
          sort_order: number
        }
        Insert: {
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      billing_statuses: {
        Row: {
          id: string
          is_active: boolean
          name: string
          sort_order: number
        }
        Insert: {
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      business_verticals: {
        Row: {
          code: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          code?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          code?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      change_requests: {
        Row: {
          actual_effort_minutes: number | null
          application_id: string | null
          approval_status_id: string | null
          assigned_to: string | null
          billing_phase_id: string | null
          billing_status_id: string | null
          blocked_reason: string | null
          business_vertical_id: string | null
          client_id: string
          client_signoff_date: string | null
          commercial_type: Database["public"]["Enums"]["commercial_type"] | null
          completion_date: string | null
          cr_number: string
          created_at: string
          created_by: string | null
          date_raised: string | null
          deleted_at: string | null
          deployment_date: string | null
          description: string | null
          development_start_date: string | null
          estimated_effort_minutes: number | null
          eta: string | null
          group_id: string | null
          id: string
          import_batch_id: string | null
          is_at_risk: boolean
          is_blocked: boolean
          last_activity_at: string
          module_id: string | null
          owner_id: string | null
          priority_id: string | null
          project_id: string
          project_manager_id: string | null
          requirement_type_id: string | null
          source_id: string | null
          source_item_id: string | null
          source_last_synced_at: string | null
          source_owner_name: string | null
          status_id: string
          tags: string[]
          team_id: string | null
          team_lead_id: string | null
          testing_status_id: string | null
          title: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          actual_effort_minutes?: number | null
          application_id?: string | null
          approval_status_id?: string | null
          assigned_to?: string | null
          billing_phase_id?: string | null
          billing_status_id?: string | null
          blocked_reason?: string | null
          business_vertical_id?: string | null
          client_id: string
          client_signoff_date?: string | null
          commercial_type?:
            | Database["public"]["Enums"]["commercial_type"]
            | null
          completion_date?: string | null
          cr_number: string
          created_at?: string
          created_by?: string | null
          date_raised?: string | null
          deleted_at?: string | null
          deployment_date?: string | null
          description?: string | null
          development_start_date?: string | null
          estimated_effort_minutes?: number | null
          eta?: string | null
          group_id?: string | null
          id?: string
          import_batch_id?: string | null
          is_at_risk?: boolean
          is_blocked?: boolean
          last_activity_at?: string
          module_id?: string | null
          owner_id?: string | null
          priority_id?: string | null
          project_id: string
          project_manager_id?: string | null
          requirement_type_id?: string | null
          source_id?: string | null
          source_item_id?: string | null
          source_last_synced_at?: string | null
          source_owner_name?: string | null
          status_id: string
          tags?: string[]
          team_id?: string | null
          team_lead_id?: string | null
          testing_status_id?: string | null
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          actual_effort_minutes?: number | null
          application_id?: string | null
          approval_status_id?: string | null
          assigned_to?: string | null
          billing_phase_id?: string | null
          billing_status_id?: string | null
          blocked_reason?: string | null
          business_vertical_id?: string | null
          client_id?: string
          client_signoff_date?: string | null
          commercial_type?:
            | Database["public"]["Enums"]["commercial_type"]
            | null
          completion_date?: string | null
          cr_number?: string
          created_at?: string
          created_by?: string | null
          date_raised?: string | null
          deleted_at?: string | null
          deployment_date?: string | null
          description?: string | null
          development_start_date?: string | null
          estimated_effort_minutes?: number | null
          eta?: string | null
          group_id?: string | null
          id?: string
          import_batch_id?: string | null
          is_at_risk?: boolean
          is_blocked?: boolean
          last_activity_at?: string
          module_id?: string | null
          owner_id?: string | null
          priority_id?: string | null
          project_id?: string
          project_manager_id?: string | null
          requirement_type_id?: string | null
          source_id?: string | null
          source_item_id?: string | null
          source_last_synced_at?: string | null
          source_owner_name?: string | null
          status_id?: string
          tags?: string[]
          team_id?: string | null
          team_lead_id?: string | null
          testing_status_id?: string | null
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "change_requests_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_approval_status_id_fkey"
            columns: ["approval_status_id"]
            isOneToOne: false
            referencedRelation: "approval_statuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "team_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_billing_phase_id_fkey"
            columns: ["billing_phase_id"]
            isOneToOne: false
            referencedRelation: "billing_phases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_billing_status_id_fkey"
            columns: ["billing_status_id"]
            isOneToOne: false
            referencedRelation: "billing_statuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_business_vertical_id_fkey"
            columns: ["business_vertical_id"]
            isOneToOne: false
            referencedRelation: "business_verticals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_priority_id_fkey"
            columns: ["priority_id"]
            isOneToOne: false
            referencedRelation: "priorities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_project_manager_id_fkey"
            columns: ["project_manager_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_requirement_type_id_fkey"
            columns: ["requirement_type_id"]
            isOneToOne: false
            referencedRelation: "requirement_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "data_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_status_id_fkey"
            columns: ["status_id"]
            isOneToOne: false
            referencedRelation: "cr_statuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_team_lead_id_fkey"
            columns: ["team_lead_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_testing_status_id_fkey"
            columns: ["testing_status_id"]
            isOneToOne: false
            referencedRelation: "testing_statuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          code: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        Insert: {
          code?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          code?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clients_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      column_mappings: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          mapping: Json
          name: string
          project_id: string | null
          source_type: Database["public"]["Enums"]["data_source_type"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          mapping?: Json
          name: string
          project_id?: string | null
          source_type?: Database["public"]["Enums"]["data_source_type"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          mapping?: Json
          name?: string
          project_id?: string | null
          source_type?: Database["public"]["Enums"]["data_source_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "column_mappings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "column_mappings_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      cr_approvals: {
        Row: {
          approval_date: string | null
          approval_status_id: string | null
          approved_by: string | null
          comments: string | null
          cr_id: string
          created_at: string
          evidence_path: string | null
          id: string
          requested_by: string | null
          requested_date: string | null
          requested_from: string | null
          updated_at: string
        }
        Insert: {
          approval_date?: string | null
          approval_status_id?: string | null
          approved_by?: string | null
          comments?: string | null
          cr_id: string
          created_at?: string
          evidence_path?: string | null
          id?: string
          requested_by?: string | null
          requested_date?: string | null
          requested_from?: string | null
          updated_at?: string
        }
        Update: {
          approval_date?: string | null
          approval_status_id?: string | null
          approved_by?: string | null
          comments?: string | null
          cr_id?: string
          created_at?: string
          evidence_path?: string | null
          id?: string
          requested_by?: string | null
          requested_date?: string | null
          requested_from?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cr_approvals_approval_status_id_fkey"
            columns: ["approval_status_id"]
            isOneToOne: false
            referencedRelation: "approval_statuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_approvals_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_approvals_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_approvals_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "cr_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_approvals_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cr_attachments: {
        Row: {
          cr_id: string
          created_at: string
          deleted_at: string | null
          document_type: Database["public"]["Enums"]["attachment_document_type"]
          file_name: string
          id: string
          mime_type: string | null
          size_bytes: number | null
          storage_path: string
          uploaded_by: string | null
          version: number
        }
        Insert: {
          cr_id: string
          created_at?: string
          deleted_at?: string | null
          document_type?: Database["public"]["Enums"]["attachment_document_type"]
          file_name: string
          id?: string
          mime_type?: string | null
          size_bytes?: number | null
          storage_path: string
          uploaded_by?: string | null
          version?: number
        }
        Update: {
          cr_id?: string
          created_at?: string
          deleted_at?: string | null
          document_type?: Database["public"]["Enums"]["attachment_document_type"]
          file_name?: string
          id?: string
          mime_type?: string | null
          size_bytes?: number | null
          storage_path?: string
          uploaded_by?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "cr_attachments_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_attachments_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "cr_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_attachments_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cr_billing: {
        Row: {
          amount: number | null
          approved_hours: number | null
          billable_hours: number | null
          billing_phase_id: string | null
          billing_status_id: string | null
          comments: string | null
          cr_id: string
          created_at: string
          currency: string | null
          id: string
          invoice_date: string | null
          invoice_number: string | null
          updated_at: string
        }
        Insert: {
          amount?: number | null
          approved_hours?: number | null
          billable_hours?: number | null
          billing_phase_id?: string | null
          billing_status_id?: string | null
          comments?: string | null
          cr_id: string
          created_at?: string
          currency?: string | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number | null
          approved_hours?: number | null
          billable_hours?: number | null
          billing_phase_id?: string | null
          billing_status_id?: string | null
          comments?: string | null
          cr_id?: string
          created_at?: string
          currency?: string | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cr_billing_billing_phase_id_fkey"
            columns: ["billing_phase_id"]
            isOneToOne: false
            referencedRelation: "billing_phases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_billing_billing_status_id_fkey"
            columns: ["billing_status_id"]
            isOneToOne: false
            referencedRelation: "billing_statuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_billing_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_billing_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "cr_enriched"
            referencedColumns: ["id"]
          },
        ]
      }
      cr_comments: {
        Row: {
          body: string
          comment_type: Database["public"]["Enums"]["comment_type"]
          cr_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          mentions: string[]
          updated_at: string
        }
        Insert: {
          body: string
          comment_type?: Database["public"]["Enums"]["comment_type"]
          cr_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          mentions?: string[]
          updated_at?: string
        }
        Update: {
          body?: string
          comment_type?: Database["public"]["Enums"]["comment_type"]
          cr_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          mentions?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cr_comments_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_comments_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "cr_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_comments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cr_modules: {
        Row: {
          cr_id: string
          created_at: string
          id: string
          module_id: string
        }
        Insert: {
          cr_id: string
          created_at?: string
          id?: string
          module_id: string
        }
        Update: {
          cr_id?: string
          created_at?: string
          id?: string
          module_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cr_modules_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_modules_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "cr_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_modules_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      cr_relationships: {
        Row: {
          cr_id: string
          created_at: string
          created_by: string | null
          id: string
          related_cr_id: string
          relationship_type: Database["public"]["Enums"]["relationship_type"]
        }
        Insert: {
          cr_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          related_cr_id: string
          relationship_type?: Database["public"]["Enums"]["relationship_type"]
        }
        Update: {
          cr_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          related_cr_id?: string
          relationship_type?: Database["public"]["Enums"]["relationship_type"]
        }
        Relationships: [
          {
            foreignKeyName: "cr_relationships_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_relationships_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "cr_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_relationships_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_relationships_related_cr_id_fkey"
            columns: ["related_cr_id"]
            isOneToOne: false
            referencedRelation: "change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_relationships_related_cr_id_fkey"
            columns: ["related_cr_id"]
            isOneToOne: false
            referencedRelation: "cr_enriched"
            referencedColumns: ["id"]
          },
        ]
      }
      cr_statuses: {
        Row: {
          category: string
          color: string | null
          id: string
          is_active: boolean
          is_completed: boolean
          is_terminal: boolean
          name: string
          requires_owner: boolean
          sort_order: number
        }
        Insert: {
          category?: string
          color?: string | null
          id?: string
          is_active?: boolean
          is_completed?: boolean
          is_terminal?: boolean
          name: string
          requires_owner?: boolean
          sort_order?: number
        }
        Update: {
          category?: string
          color?: string | null
          id?: string
          is_active?: boolean
          is_completed?: boolean
          is_terminal?: boolean
          name?: string
          requires_owner?: boolean
          sort_order?: number
        }
        Relationships: []
      }
      cr_testing: {
        Row: {
          comments: string | null
          completion_date: string | null
          cr_id: string
          created_at: string
          defects: string | null
          evidence_path: string | null
          id: string
          retest_count: number
          start_date: string | null
          tester_id: string | null
          testing_status_id: string | null
          updated_at: string
        }
        Insert: {
          comments?: string | null
          completion_date?: string | null
          cr_id: string
          created_at?: string
          defects?: string | null
          evidence_path?: string | null
          id?: string
          retest_count?: number
          start_date?: string | null
          tester_id?: string | null
          testing_status_id?: string | null
          updated_at?: string
        }
        Update: {
          comments?: string | null
          completion_date?: string | null
          cr_id?: string
          created_at?: string
          defects?: string | null
          evidence_path?: string | null
          id?: string
          retest_count?: number
          start_date?: string | null
          tester_id?: string | null
          testing_status_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cr_testing_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_testing_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "cr_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_testing_tester_id_fkey"
            columns: ["tester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_testing_testing_status_id_fkey"
            columns: ["testing_status_id"]
            isOneToOne: false
            referencedRelation: "testing_statuses"
            referencedColumns: ["id"]
          },
        ]
      }
      cr_updates: {
        Row: {
          blocker: string | null
          comment: string | null
          cr_id: string
          created_at: string
          created_by: string | null
          current_status: string | null
          effort_minutes: number | null
          id: string
          next_action: string | null
          revised_eta: string | null
          work_completed: string | null
        }
        Insert: {
          blocker?: string | null
          comment?: string | null
          cr_id: string
          created_at?: string
          created_by?: string | null
          current_status?: string | null
          effort_minutes?: number | null
          id?: string
          next_action?: string | null
          revised_eta?: string | null
          work_completed?: string | null
        }
        Update: {
          blocker?: string | null
          comment?: string | null
          cr_id?: string
          created_at?: string
          created_by?: string | null
          current_status?: string | null
          effort_minutes?: number | null
          id?: string
          next_action?: string | null
          revised_eta?: string | null
          work_completed?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cr_updates_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_updates_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "cr_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cr_updates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      data_sources: {
        Row: {
          client_id: string | null
          created_at: string
          created_by: string | null
          failed_count: number
          id: string
          is_active: boolean
          last_import_at: string | null
          mapping_template_id: string | null
          name: string
          project_id: string
          record_count: number
          sheet_tab: string | null
          source_type: Database["public"]["Enums"]["data_source_type"]
          status: string
          success_count: number
          updated_at: string
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          failed_count?: number
          id?: string
          is_active?: boolean
          last_import_at?: string | null
          mapping_template_id?: string | null
          name: string
          project_id: string
          record_count?: number
          sheet_tab?: string | null
          source_type?: Database["public"]["Enums"]["data_source_type"]
          status?: string
          success_count?: number
          updated_at?: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          failed_count?: number
          id?: string
          is_active?: boolean
          last_import_at?: string | null
          mapping_template_id?: string | null
          name?: string
          project_id?: string
          record_count?: number
          sheet_tab?: string | null
          source_type?: Database["public"]["Enums"]["data_source_type"]
          status?: string
          success_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_sources_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_sources_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_sources_mapping_template_id_fkey"
            columns: ["mapping_template_id"]
            isOneToOne: false
            referencedRelation: "column_mappings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_sources_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      effort_logs: {
        Row: {
          cr_id: string
          created_at: string
          created_by: string | null
          id: string
          minutes: number
          notes: string | null
          user_id: string | null
          work_date: string
        }
        Insert: {
          cr_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          minutes: number
          notes?: string | null
          user_id?: string | null
          work_date?: string
        }
        Update: {
          cr_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          minutes?: number
          notes?: string | null
          user_id?: string | null
          work_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "effort_logs_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "effort_logs_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "cr_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "effort_logs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "effort_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          code: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          code?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          code?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      import_batches: {
        Row: {
          client_id: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          data_source_id: string | null
          duplicate_rows: number
          error_summary: Json | null
          file_name: string | null
          file_path: string | null
          id: string
          imported_rows: number
          invalid_rows: number
          mapping: Json
          project_id: string
          status: Database["public"]["Enums"]["import_batch_status"]
          total_rows: number
          valid_rows: number
        }
        Insert: {
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          data_source_id?: string | null
          duplicate_rows?: number
          error_summary?: Json | null
          file_name?: string | null
          file_path?: string | null
          id?: string
          imported_rows?: number
          invalid_rows?: number
          mapping?: Json
          project_id: string
          status?: Database["public"]["Enums"]["import_batch_status"]
          total_rows?: number
          valid_rows?: number
        }
        Update: {
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          data_source_id?: string | null
          duplicate_rows?: number
          error_summary?: Json | null
          file_name?: string | null
          file_path?: string | null
          id?: string
          imported_rows?: number
          invalid_rows?: number
          mapping?: Json
          project_id?: string
          status?: Database["public"]["Enums"]["import_batch_status"]
          total_rows?: number
          valid_rows?: number
        }
        Relationships: [
          {
            foreignKeyName: "import_batches_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "import_batches_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "import_batches_data_source_id_fkey"
            columns: ["data_source_id"]
            isOneToOne: false
            referencedRelation: "data_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "import_batches_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      import_rows: {
        Row: {
          batch_id: string
          cr_id: string | null
          created_at: string
          errors: Json | null
          id: string
          mapped_data: Json | null
          raw_data: Json
          row_number: number
          status: Database["public"]["Enums"]["import_row_status"]
        }
        Insert: {
          batch_id: string
          cr_id?: string | null
          created_at?: string
          errors?: Json | null
          id?: string
          mapped_data?: Json | null
          raw_data?: Json
          row_number: number
          status?: Database["public"]["Enums"]["import_row_status"]
        }
        Update: {
          batch_id?: string
          cr_id?: string | null
          created_at?: string
          errors?: Json | null
          id?: string
          mapped_data?: Json | null
          raw_data?: Json
          row_number?: number
          status?: Database["public"]["Enums"]["import_row_status"]
        }
        Relationships: [
          {
            foreignKeyName: "import_rows_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "import_rows_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "import_rows_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "cr_enriched"
            referencedColumns: ["id"]
          },
        ]
      }
      modules: {
        Row: {
          application_id: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          application_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          application_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "modules_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          cr_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          is_read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body?: string | null
          cr_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_read?: boolean
          title: string
          type?: string
          user_id: string
        }
        Update: {
          body?: string | null
          cr_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_cr_id_fkey"
            columns: ["cr_id"]
            isOneToOne: false
            referencedRelation: "cr_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      priorities: {
        Row: {
          color: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
        }
        Insert: {
          color?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          color?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          reporting_manager_id: string | null
          role: Database["public"]["Enums"]["app_role"]
          team_id: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name?: string
          id: string
          is_active?: boolean
          phone?: string | null
          reporting_manager_id?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          team_id?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          reporting_manager_id?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          team_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_reporting_manager_id_fkey"
            columns: ["reporting_manager_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      project_members: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          project_id: string
          project_role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          project_id: string
          project_role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          project_id?: string
          project_role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_members_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          client_id: string
          code: string | null
          cr_prefix: string
          cr_seq: number
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        Insert: {
          client_id: string
          code?: string | null
          cr_prefix?: string
          cr_seq?: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          code?: string | null
          cr_prefix?: string
          cr_seq?: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      requirement_types: {
        Row: {
          id: string
          is_active: boolean
          name: string
          sort_order: number
        }
        Insert: {
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      team_members: {
        Row: {
          created_at: string
          created_by: string | null
          email: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "team_members_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          lead_id: string | null
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          lead_id?: string | null
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          lead_id?: string | null
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      testing_statuses: {
        Row: {
          id: string
          is_active: boolean
          is_passed: boolean
          name: string
          sort_order: number
        }
        Insert: {
          id?: string
          is_active?: boolean
          is_passed?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          id?: string
          is_active?: boolean
          is_passed?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
    }
    Views: {
      cr_enriched: {
        Row: {
          actual_effort_minutes: number | null
          application_id: string | null
          application_name: string | null
          approval_status_id: string | null
          approval_status_name: string | null
          assigned_member_name: string | null
          assigned_to: string | null
          assigned_user_id: string | null
          billing_phase_id: string | null
          billing_phase_name: string | null
          billing_status_id: string | null
          billing_status_name: string | null
          blocked_reason: string | null
          business_vertical_id: string | null
          business_vertical_name: string | null
          client_id: string | null
          client_name: string | null
          client_signoff_date: string | null
          commercial_type: Database["public"]["Enums"]["commercial_type"] | null
          completion_date: string | null
          cr_age_days: number | null
          cr_number: string | null
          created_at: string | null
          created_by: string | null
          date_raised: string | null
          days_since_update: number | null
          deleted_at: string | null
          deployment_date: string | null
          description: string | null
          dev_cycle_days: number | null
          development_start_date: string | null
          estimated_effort_minutes: number | null
          eta: string | null
          eta_variance_days: number | null
          group_id: string | null
          group_name: string | null
          health: string | null
          id: string | null
          import_batch_id: string | null
          is_at_risk: boolean | null
          is_blocked: boolean | null
          is_overdue: boolean | null
          is_stale: boolean | null
          last_activity_at: string | null
          module_id: string | null
          module_name: string | null
          modules_all: string | null
          owner_id: string | null
          owner_name: string | null
          priority_color: string | null
          priority_id: string | null
          priority_name: string | null
          priority_sort: number | null
          project_id: string | null
          project_manager_id: string | null
          project_manager_name: string | null
          project_name: string | null
          requirement_type_id: string | null
          requirement_type_name: string | null
          source_id: string | null
          source_item_id: string | null
          source_last_synced_at: string | null
          source_owner_name: string | null
          status_category: string | null
          status_color: string | null
          status_id: string | null
          status_is_completed: boolean | null
          status_is_terminal: boolean | null
          status_name: string | null
          tags: string[] | null
          team_id: string | null
          team_lead_id: string | null
          team_lead_name: string | null
          team_name: string | null
          testing_status_id: string | null
          testing_status_name: string | null
          title: string | null
          total_cycle_days: number | null
          updated_at: string | null
          updated_by: string | null
        }
        Relationships: [
          {
            foreignKeyName: "change_requests_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_approval_status_id_fkey"
            columns: ["approval_status_id"]
            isOneToOne: false
            referencedRelation: "approval_statuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "team_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_billing_phase_id_fkey"
            columns: ["billing_phase_id"]
            isOneToOne: false
            referencedRelation: "billing_phases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_billing_status_id_fkey"
            columns: ["billing_status_id"]
            isOneToOne: false
            referencedRelation: "billing_statuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_business_vertical_id_fkey"
            columns: ["business_vertical_id"]
            isOneToOne: false
            referencedRelation: "business_verticals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_priority_id_fkey"
            columns: ["priority_id"]
            isOneToOne: false
            referencedRelation: "priorities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_project_manager_id_fkey"
            columns: ["project_manager_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_requirement_type_id_fkey"
            columns: ["requirement_type_id"]
            isOneToOne: false
            referencedRelation: "requirement_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "data_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_status_id_fkey"
            columns: ["status_id"]
            isOneToOne: false
            referencedRelation: "cr_statuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_team_lead_id_fkey"
            columns: ["team_lead_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_testing_status_id_fkey"
            columns: ["testing_status_id"]
            isOneToOne: false
            referencedRelation: "testing_statuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_user_id_fkey"
            columns: ["assigned_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      get_cr_priority_distribution: {
        Args: { p_client_id?: string; p_project_id?: string }
        Returns: {
          color: string
          cr_count: number
          priority_name: string
        }[]
      }
      get_cr_status_distribution: {
        Args: { p_client_id?: string; p_project_id?: string }
        Returns: {
          category: string
          color: string
          cr_count: number
          status_name: string
        }[]
      }
      get_dashboard_summary: {
        Args: { p_client_id?: string; p_project_id?: string }
        Returns: Json
      }
      get_monthly_trend: {
        Args: { p_client_id?: string; p_months?: number; p_project_id?: string }
        Returns: {
          completed: number
          month: string
          raised: number
        }[]
      }
      get_owner_workload: {
        Args: { p_client_id?: string; p_project_id?: string }
        Returns: {
          completed_count: number
          open_count: number
          overdue_count: number
          owner_id: string
          owner_name: string
        }[]
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "delivery_lead"
        | "project_manager"
        | "team_lead"
        | "business_analyst"
        | "developer"
        | "qa"
        | "finance"
        | "management"
        | "client"
      attachment_document_type:
        | "requirement"
        | "fsd"
        | "screenshot"
        | "email"
        | "approval"
        | "testing_evidence"
        | "uat_evidence"
        | "deployment_evidence"
        | "billing_document"
        | "other"
      comment_type:
        | "internal"
        | "client"
        | "development"
        | "testing"
        | "approval"
        | "billing"
        | "general"
      commercial_type: "Billable" | "Non-Billable"
      data_source_type:
        | "excel"
        | "csv"
        | "google_sheet"
        | "zoho_sheet"
        | "sharepoint"
        | "onedrive"
      import_batch_status:
        | "uploaded"
        | "mapping_required"
        | "validating"
        | "ready"
        | "importing"
        | "completed"
        | "completed_with_errors"
        | "failed"
      import_row_status:
        | "pending"
        | "valid"
        | "invalid"
        | "duplicate"
        | "imported"
        | "skipped"
      relationship_type:
        | "parent"
        | "child"
        | "related"
        | "duplicate_of"
        | "blocked_by"
        | "depends_on"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "admin",
        "delivery_lead",
        "project_manager",
        "team_lead",
        "business_analyst",
        "developer",
        "qa",
        "finance",
        "management",
        "client",
      ],
      attachment_document_type: [
        "requirement",
        "fsd",
        "screenshot",
        "email",
        "approval",
        "testing_evidence",
        "uat_evidence",
        "deployment_evidence",
        "billing_document",
        "other",
      ],
      comment_type: [
        "internal",
        "client",
        "development",
        "testing",
        "approval",
        "billing",
        "general",
      ],
      commercial_type: ["Billable", "Non-Billable"],
      data_source_type: [
        "excel",
        "csv",
        "google_sheet",
        "zoho_sheet",
        "sharepoint",
        "onedrive",
      ],
      import_batch_status: [
        "uploaded",
        "mapping_required",
        "validating",
        "ready",
        "importing",
        "completed",
        "completed_with_errors",
        "failed",
      ],
      import_row_status: [
        "pending",
        "valid",
        "invalid",
        "duplicate",
        "imported",
        "skipped",
      ],
      relationship_type: [
        "parent",
        "child",
        "related",
        "duplicate_of",
        "blocked_by",
        "depends_on",
      ],
    },
  },
} as const
