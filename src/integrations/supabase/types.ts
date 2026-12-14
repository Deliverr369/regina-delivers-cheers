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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      blg_articles: {
        Row: {
          article_created_at: string | null
          article_updated_at: string | null
          content_html: string | null
          faq_json_ld: Json | null
          hero_image_url: string | null
          id: number
          json_ld: Json | null
          language_code: string | null
          meta_description: string | null
          previous_slugs: string[]
          slug: string
          synced_at: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          article_created_at?: string | null
          article_updated_at?: string | null
          content_html?: string | null
          faq_json_ld?: Json | null
          hero_image_url?: string | null
          id: number
          json_ld?: Json | null
          language_code?: string | null
          meta_description?: string | null
          previous_slugs?: string[]
          slug: string
          synced_at?: string | null
          title: string
        }
        Update: {
          article_created_at?: string | null
          article_updated_at?: string | null
          content_html?: string | null
          faq_json_ld?: Json | null
          hero_image_url?: string | null
          id?: number
          json_ld?: Json | null
          language_code?: string | null
          meta_description?: string | null
          previous_slugs?: string[]
          slug?: string
          synced_at?: string | null
          title?: string
        }
        Relationships: []
      }
      blg_sync_state: {
        Row: {
          consecutive_429: number
          id: number
          last_run_at: string | null
          lease_until: string | null
          list_complete: boolean
          list_offset: number
          next_allowed_at: string | null
        }
        ComputedFields: never
        Insert: {
          consecutive_429?: number
          id: number
          last_run_at?: string | null
          lease_until?: string | null
          list_complete?: boolean
          list_offset?: number
          next_allowed_at?: string | null
        }
        Update: {
          consecutive_429?: number
          id?: number
          last_run_at?: string | null
          lease_until?: string | null
          list_complete?: boolean
          list_offset?: number
          next_allowed_at?: string | null
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author: string | null
          content: string
          cover_image: string | null
          created_at: string
          excerpt: string | null
          id: string
          keywords: string[] | null
          meta_description: string | null
          meta_title: string | null
          published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          content: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          keywords?: string[] | null
          meta_description?: string | null
          meta_title?: string | null
          published?: boolean
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          author?: string | null
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          keywords?: string[] | null
          meta_description?: string | null
          meta_title?: string | null
          published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      bulk_image_jobs: {
        Row: {
          attempts: number
          confidence: string | null
          created_at: string
          error_message: string | null
          file_name: string
          final_image_url: string | null
          id: string
          identified_category: string | null
          identified_name: string | null
          identified_size: string | null
          is_existing: boolean | null
          processed_at: string | null
          product_ids: string[] | null
          status: string
          storage_path: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          confidence?: string | null
          created_at?: string
          error_message?: string | null
          file_name: string
          final_image_url?: string | null
          id?: string
          identified_category?: string | null
          identified_name?: string | null
          identified_size?: string | null
          is_existing?: boolean | null
          processed_at?: string | null
          product_ids?: string[] | null
          status?: string
          storage_path: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          confidence?: string | null
          created_at?: string
          error_message?: string | null
          file_name?: string
          final_image_url?: string | null
          id?: string
          identified_category?: string | null
          identified_name?: string | null
          identified_size?: string | null
          is_existing?: boolean | null
          processed_at?: string | null
          product_ids?: string[] | null
          status?: string
          storage_path?: string
          updated_at?: string
        }
        Relationships: []
      }
      cron_secrets: {
        Row: {
          name: string
          secret: string
        }
        ComputedFields: never
        Insert: {
          name: string
          secret: string
        }
        Update: {
          name?: string
          secret?: string
        }
        Relationships: []
      }
      customer_billing: {
        Row: {
          created_at: string
          stripe_customer_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          stripe_customer_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          stripe_customer_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      device_tokens: {
        Row: {
          created_at: string
          device_name: string | null
          id: string
          last_seen_at: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_name?: string | null
          id?: string
          last_seen_at?: string
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_name?: string | null
          id?: string
          last_seen_at?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: []
      }
      flyers: {
        Row: {
          created_at: string
          flyer_url: string | null
          id: string
          image_url: string | null
          is_active: boolean
          source: string
          store_name: string
          synced_at: string
          title: string | null
          updated_at: string
          valid_from: string | null
          valid_to: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          flyer_url?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          source: string
          store_name: string
          synced_at?: string
          title?: string | null
          updated_at?: string
          valid_from?: string | null
          valid_to?: string | null
        }
        Update: {
          created_at?: string
          flyer_url?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          source?: string
          store_name?: string
          synced_at?: string
          title?: string | null
          updated_at?: string
          valid_from?: string | null
          valid_to?: string | null
        }
        Relationships: []
      }
      gsc_url_status: {
        Row: {
          coverage_state: string | null
          google_canonical: string | null
          id: string
          indexing_state: string | null
          inspected_at: string
          last_crawl_time: string | null
          page_fetch_state: string | null
          robots_txt_state: string | null
          url: string
          user_canonical: string | null
          verdict: string | null
        }
        ComputedFields: never
        Insert: {
          coverage_state?: string | null
          google_canonical?: string | null
          id?: string
          indexing_state?: string | null
          inspected_at?: string
          last_crawl_time?: string | null
          page_fetch_state?: string | null
          robots_txt_state?: string | null
          url: string
          user_canonical?: string | null
          verdict?: string | null
        }
        Update: {
          coverage_state?: string | null
          google_canonical?: string | null
          id?: string
          indexing_state?: string | null
          inspected_at?: string
          last_crawl_time?: string | null
          page_fetch_state?: string | null
          robots_txt_state?: string | null
          url?: string
          user_canonical?: string | null
          verdict?: string | null
        }
        Relationships: []
      }
      image_match_jobs: {
        Row: {
          batch_size: number
          created_at: string
          enabled: boolean
          id: string
          last_error: string | null
          last_processed: number | null
          last_remaining: number | null
          last_run_at: string | null
          last_updated: number | null
          min_score: number
          source_label: string
          source_url: string
          total_runs: number
          total_updated: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          batch_size?: number
          created_at?: string
          enabled?: boolean
          id: string
          last_error?: string | null
          last_processed?: number | null
          last_remaining?: number | null
          last_run_at?: string | null
          last_updated?: number | null
          min_score?: number
          source_label: string
          source_url: string
          total_runs?: number
          total_updated?: number
          updated_at?: string
        }
        Update: {
          batch_size?: number
          created_at?: string
          enabled?: boolean
          id?: string
          last_error?: string | null
          last_processed?: number | null
          last_remaining?: number | null
          last_run_at?: string | null
          last_updated?: number | null
          min_score?: number
          source_label?: string
          source_url?: string
          total_runs?: number
          total_updated?: number
          updated_at?: string
        }
        Relationships: []
      }
      import_drafts: {
        Row: {
          assigned_store_ids: string[] | null
          availability: string | null
          brand: string | null
          category: string | null
          compare_at_price: number | null
          created_at: string
          description: string | null
          id: string
          image_action: string | null
          imported_image_url: string | null
          imported_price: number | null
          match_status: string
          matched_product_id: string | null
          price_action: string | null
          product_name: string
          review_notes: string | null
          review_status: string
          session_id: string
          size: string | null
          sku: string | null
          source_url: string | null
          updated_at: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_store_ids?: string[] | null
          availability?: string | null
          brand?: string | null
          category?: string | null
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          id?: string
          image_action?: string | null
          imported_image_url?: string | null
          imported_price?: number | null
          match_status?: string
          matched_product_id?: string | null
          price_action?: string | null
          product_name: string
          review_notes?: string | null
          review_status?: string
          session_id: string
          size?: string | null
          sku?: string | null
          source_url?: string | null
          updated_at?: string
          variant?: string | null
        }
        Update: {
          assigned_store_ids?: string[] | null
          availability?: string | null
          brand?: string | null
          category?: string | null
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          id?: string
          image_action?: string | null
          imported_image_url?: string | null
          imported_price?: number | null
          match_status?: string
          matched_product_id?: string | null
          price_action?: string | null
          product_name?: string
          review_notes?: string | null
          review_status?: string
          session_id?: string
          size?: string | null
          sku?: string | null
          source_url?: string | null
          updated_at?: string
          variant?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "import_drafts_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "import_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      import_sessions: {
        Row: {
          approved_count: number | null
          created_at: string
          failed_count: number | null
          id: string
          import_type: string
          imported_count: number | null
          rejected_count: number | null
          source_domain: string | null
          source_name: string | null
          source_url: string
          status: string
          total_scanned: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_count?: number | null
          created_at?: string
          failed_count?: number | null
          id?: string
          import_type?: string
          imported_count?: number | null
          rejected_count?: number | null
          source_domain?: string | null
          source_name?: string | null
          source_url: string
          status?: string
          total_scanned?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          approved_count?: number | null
          created_at?: string
          failed_count?: number | null
          id?: string
          import_type?: string
          imported_count?: number | null
          rejected_count?: number | null
          source_domain?: string | null
          source_name?: string | null
          source_url?: string
          status?: string
          total_scanned?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          order_id: string | null
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          order_id?: string | null
          read_at?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          order_id?: string | null
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string
          estimated_price: number | null
          final_price: number | null
          id: string
          order_id: string
          price: number
          product_id: string | null
          product_name: string
          quantity: number
          store_note: string | null
          substituted_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estimated_price?: number | null
          final_price?: number | null
          id?: string
          order_id: string
          price: number
          product_id?: string | null
          product_name: string
          quantity: number
          store_note?: string | null
          substituted_name?: string | null
        }
        Update: {
          created_at?: string
          estimated_price?: number | null
          final_price?: number | null
          id?: string
          order_id?: string
          price?: number
          product_id?: string | null
          product_name?: string
          quantity?: number
          store_note?: string | null
          substituted_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      order_price_adjustments: {
        Row: {
          changed_by: string | null
          created_at: string
          field: string
          id: string
          new_value: number | null
          old_value: number | null
          order_id: string
          order_item_id: string | null
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          field: string
          id?: string
          new_value?: number | null
          old_value?: number | null
          order_id: string
          order_item_id?: string | null
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          field?: string
          id?: string
          new_value?: number | null
          old_value?: number | null
          order_id?: string
          order_item_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_price_adjustments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_price_adjustments_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          authorized_amount: number | null
          convenience_fee: number | null
          created_at: string
          delivery_address: string
          delivery_city: string | null
          delivery_fee: number | null
          delivery_instructions: string | null
          delivery_postal_code: string | null
          delivery_scheduled_at: string | null
          delivery_type: string
          delivery_window: string | null
          discount_amount: number
          driver_receipt_amount: number | null
          estimated_subtotal: number | null
          estimated_total: number | null
          final_confirmed_at: string | null
          final_confirmed_by: string | null
          final_subtotal: number | null
          final_total: number | null
          id: string
          payment_method: string | null
          payment_status: string | null
          promo_code: string | null
          status: Database["public"]["Enums"]["order_status"] | null
          store_id: string
          stripe_payment_intent_id: string | null
          subtotal: number
          tax: number
          total: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          authorized_amount?: number | null
          convenience_fee?: number | null
          created_at?: string
          delivery_address: string
          delivery_city?: string | null
          delivery_fee?: number | null
          delivery_instructions?: string | null
          delivery_postal_code?: string | null
          delivery_scheduled_at?: string | null
          delivery_type?: string
          delivery_window?: string | null
          discount_amount?: number
          driver_receipt_amount?: number | null
          estimated_subtotal?: number | null
          estimated_total?: number | null
          final_confirmed_at?: string | null
          final_confirmed_by?: string | null
          final_subtotal?: number | null
          final_total?: number | null
          id?: string
          payment_method?: string | null
          payment_status?: string | null
          promo_code?: string | null
          status?: Database["public"]["Enums"]["order_status"] | null
          store_id: string
          stripe_payment_intent_id?: string | null
          subtotal: number
          tax: number
          total: number
          updated_at?: string
          user_id: string
        }
        Update: {
          authorized_amount?: number | null
          convenience_fee?: number | null
          created_at?: string
          delivery_address?: string
          delivery_city?: string | null
          delivery_fee?: number | null
          delivery_instructions?: string | null
          delivery_postal_code?: string | null
          delivery_scheduled_at?: string | null
          delivery_type?: string
          delivery_window?: string | null
          discount_amount?: number
          driver_receipt_amount?: number | null
          estimated_subtotal?: number | null
          estimated_total?: number | null
          final_confirmed_at?: string | null
          final_confirmed_by?: string | null
          final_subtotal?: number | null
          final_total?: number | null
          id?: string
          payment_method?: string | null
          payment_status?: string | null
          promo_code?: string | null
          status?: Database["public"]["Enums"]["order_status"] | null
          store_id?: string
          stripe_payment_intent_id?: string | null
          subtotal?: number
          tax?: number
          total?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      product_pack_prices: {
        Row: {
          created_at: string
          id: string
          is_hidden: boolean
          pack_size: string
          price: number
          product_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_hidden?: boolean
          pack_size: string
          price: number
          product_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_hidden?: boolean
          pack_size?: string
          price?: number
          product_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "beer_pack_prices_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_pack_prices_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category: Database["public"]["Enums"]["product_category"]
          created_at: string
          description: string | null
          display_order: number
          id: string
          image_url: string | null
          in_stock: boolean | null
          is_hidden: boolean | null
          name: string
          price: number
          seo_description: string | null
          seo_generated_at: string | null
          seo_keywords: string[] | null
          seo_meta_description: string | null
          seo_meta_title: string | null
          size: string | null
          store_id: string
          subcategory: string | null
        }
        ComputedFields: never
        Insert: {
          category: Database["public"]["Enums"]["product_category"]
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string | null
          in_stock?: boolean | null
          is_hidden?: boolean | null
          name: string
          price: number
          seo_description?: string | null
          seo_generated_at?: string | null
          seo_keywords?: string[] | null
          seo_meta_description?: string | null
          seo_meta_title?: string | null
          size?: string | null
          store_id: string
          subcategory?: string | null
        }
        Update: {
          category?: Database["public"]["Enums"]["product_category"]
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string | null
          in_stock?: boolean | null
          is_hidden?: boolean | null
          name?: string
          price?: number
          seo_description?: string | null
          seo_generated_at?: string | null
          seo_keywords?: string[] | null
          seo_meta_description?: string | null
          seo_meta_title?: string | null
          size?: string | null
          store_id?: string
          subcategory?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          age_verified_at: string | null
          city: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          postal_code: string | null
          sms_opt_in: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          age_verified_at?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          postal_code?: string | null
          sms_opt_in?: boolean
          updated_at?: string
        }
        Update: {
          address?: string | null
          age_verified_at?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          postal_code?: string | null
          sms_opt_in?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      promo_banners: {
        Row: {
          button_link: string | null
          button_text: string | null
          created_at: string
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          subtitle: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          button_link?: string | null
          button_text?: string | null
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          button_link?: string | null
          button_text?: string | null
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      promo_code_redemptions: {
        Row: {
          created_at: string
          discount_amount: number
          id: string
          order_id: string
          promo_code_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discount_amount: number
          id?: string
          order_id: string
          promo_code_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          discount_amount?: number
          id?: string
          order_id?: string
          promo_code_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promo_code_redemptions_promo_code_id_fkey"
            columns: ["promo_code_id"]
            isOneToOne: false
            referencedRelation: "promo_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      promo_codes: {
        Row: {
          code: string
          created_at: string
          description: string | null
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          min_order_amount: number
          one_per_customer: boolean
          updated_at: string
          use_count: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          discount_type: string
          discount_value: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          min_order_amount?: number
          one_per_customer?: boolean
          updated_at?: string
          use_count?: number
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          min_order_amount?: number
          one_per_customer?: boolean
          updated_at?: string
          use_count?: number
        }
        Relationships: []
      }
      sms_logs: {
        Row: {
          body: string
          created_at: string
          error_message: string | null
          id: string
          kind: string
          notification_id: string | null
          order_id: string | null
          recipient: string | null
          status: string
          title: string | null
          twilio_sid: string | null
          twilio_status: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          error_message?: string | null
          id?: string
          kind?: string
          notification_id?: string | null
          order_id?: string | null
          recipient?: string | null
          status?: string
          title?: string | null
          twilio_sid?: string | null
          twilio_status?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          error_message?: string | null
          id?: string
          kind?: string
          notification_id?: string | null
          order_id?: string | null
          recipient?: string | null
          status?: string
          title?: string | null
          twilio_sid?: string | null
          twilio_status?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      store_hours: {
        Row: {
          close_time: string
          created_at: string
          id: string
          is_closed: boolean
          open_time: string
          store_id: string
          updated_at: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          close_time?: string
          created_at?: string
          id?: string
          is_closed?: boolean
          open_time?: string
          store_id: string
          updated_at?: string
          weekday: number
        }
        Update: {
          close_time?: string
          created_at?: string
          id?: string
          is_closed?: boolean
          open_time?: string
          store_id?: string
          updated_at?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "store_hours_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      stores: {
        Row: {
          address: string
          created_at: string
          delivery_fee: number | null
          delivery_time: string | null
          hours: string | null
          id: string
          image_url: string | null
          is_open: boolean | null
          name: string
          phone: string | null
          rating: number | null
          reviews_count: number | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          created_at?: string
          delivery_fee?: number | null
          delivery_time?: string | null
          hours?: string | null
          id?: string
          image_url?: string | null
          is_open?: boolean | null
          name: string
          phone?: string | null
          rating?: number | null
          reviews_count?: number | null
          slug?: string | null
        }
        Update: {
          address?: string
          created_at?: string
          delivery_fee?: number | null
          delivery_time?: string | null
          hours?: string | null
          id?: string
          image_url?: string | null
          is_open?: boolean | null
          name?: string
          phone?: string | null
          rating?: number | null
          reviews_count?: number | null
          slug?: string | null
        }
        Relationships: []
      }
      user_addresses: {
        Row: {
          address: string
          city: string
          created_at: string
          delivery_instructions: string | null
          id: string
          is_default: boolean
          label: string
          phone: string | null
          postal_code: string | null
          recipient_name: string | null
          unit: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address: string
          city?: string
          created_at?: string
          delivery_instructions?: string | null
          id?: string
          is_default?: boolean
          label?: string
          phone?: string | null
          postal_code?: string | null
          recipient_name?: string | null
          unit?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string
          city?: string
          created_at?: string
          delivery_instructions?: string | null
          id?: string
          is_default?: boolean
          label?: string
          phone?: string | null
          postal_code?: string | null
          recipient_name?: string | null
          unit?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      confirm_age_19_plus: { Args: Record<PropertyKey, never>; Returns: string }
      discard_unpaid_orders: { Args: { _order_ids: string[] }; Returns: number }
      driver_set_order_status: {
        Args: {
          _order_id: string
          _status: Database["public"]["Enums"]["order_status"]
        }
        Returns: undefined
      }
      driver_set_receipt_amount: {
        Args: { _amount: number; _order_id: string }
        Returns: undefined
      }
      finalize_order_payment: {
        Args: { _order_ids: string[]; _payment_intent_id: string }
        Returns: number
      }
      get_dashboard_overview: { Args: { _days?: number }; Returns: Json }
      get_driver_orders: {
        Args: Record<PropertyKey, never>
        Returns: {
          amount_to_collect: number
          created_at: string
          customer_name: string
          customer_phone: string
          delivery_address: string
          delivery_city: string
          delivery_instructions: string
          delivery_postal_code: string
          delivery_scheduled_at: string
          delivery_type: string
          delivery_window: string
          id: string
          items: Json
          payment_method: string
          receipt_amount: number
          status: Database["public"]["Enums"]["order_status"]
          store_address: string
          store_name: string
        }[]
      }
      get_inventory_overview: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          description: string
          group_key: string
          has_image: boolean
          has_pricing: boolean
          image_url: string
          in_stock: boolean
          is_visible: boolean
          last_updated: string
          name: string
          price_max: number
          price_min: number
          product_ids: string[]
          store_count: number
          store_ids: string[]
          variant_count: number
        }[]
      }
      get_order_amounts: {
        Args: { _order_id: string }
        Returns: {
          convenience_fee: number
          delivery_fee: number
          discount: number
          is_final: boolean
          subtotal: number
          tax: number
          tip: number
          total: number
        }[]
      }
      get_product_catalog_groups: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          description: string
          image_url: string
          name: string
          store_count: number
          variant_count: number
        }[]
      }
      get_public_catalog: {
        Args: {
          _category?: string
          _limit?: number
          _offset?: number
          _search?: string
          _sort?: string
        }
        Returns: {
          category: string
          id: string
          image_url: string
          name: string
          pack_prices: Json
          price: number
          size: string
          store_count: number
          store_id: string
          store_name: string
        }[]
      }
      get_seo_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          total: number
          with_seo: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      refresh_public_catalog_groups: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      validate_promo_code: {
        Args: { _code: string; _order_amount: number }
        Returns: {
          code: string
          discount_type: string
          discount_value: number
          id: string
          min_order_amount: number
          reason: string
          valid: boolean
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user" | "driver"
      order_status:
        | "pending"
        | "confirmed"
        | "preparing"
        | "out_for_delivery"
        | "delivered"
        | "cancelled"
      product_category:
        | "beer"
        | "wine"
        | "spirits"
        | "smokes"
        | "ciders_seltzers"
        | "convenience"
        | "pet_supplies"
        | "takeout"
        | "grocery"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "moderator", "user", "driver"],
      order_status: [
        "pending",
        "confirmed",
        "preparing",
        "out_for_delivery",
        "delivered",
        "cancelled",
      ],
      product_category: [
        "beer",
        "wine",
        "spirits",
        "smokes",
        "ciders_seltzers",
        "convenience",
        "pet_supplies",
        "takeout",
        "grocery",
      ],
    },
  },
} as const
