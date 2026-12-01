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
    PostgrestVersion: "17.1"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      app_backups: {
        Row: {
          counts: Json
          created_at: string
          data: Json
          id: number
        }
        Insert: {
          counts: Json
          created_at?: string
          data: Json
          id?: number
        }
        Update: {
          counts?: Json
          created_at?: string
          data?: Json
          id?: number
        }
        Relationships: []
      }
      demands: {
        Row: {
          created_at: string
          currency: string
          date: string
          description: string
          id: string
          is_settled: boolean
          notes: string | null
          price: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency: string
          date: string
          description: string
          id?: string
          is_settled?: boolean
          notes?: string | null
          price?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          date?: string
          description?: string
          id?: string
          is_settled?: boolean
          notes?: string | null
          price?: number
          updated_at?: string
        }
        Relationships: []
      }
      heartbeat: {
        Row: {
          last_ping: string
        }
        Insert: {
          last_ping?: string
        }
        Update: {
          last_ping?: string
        }
        Relationships: []
      }
      investments: {
        Row: {
          created_at: string
          currency: string
          date: string
          id: string
          is_settled: boolean
          notes: string | null
          quantity: number
          updated_at: string
          work_name: string
        }
        Insert: {
          created_at?: string
          currency?: string
          date: string
          id?: string
          is_settled?: boolean
          notes?: string | null
          quantity?: number
          updated_at?: string
          work_name: string
        }
        Update: {
          created_at?: string
          currency?: string
          date?: string
          id?: string
          is_settled?: boolean
          notes?: string | null
          quantity?: number
          updated_at?: string
          work_name?: string
        }
        Relationships: []
      }
      scholarships: {
        Row: {
          created_at: string
          currency: string
          date: string
          description: string
          id: string
          is_sold: boolean
          notes: string | null
          price: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency: string
          date: string
          description: string
          id?: string
          is_sold?: boolean
          notes?: string | null
          price?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          date?: string
          description?: string
          id?: string
          is_sold?: boolean
          notes?: string | null
          price?: number
          updated_at?: string
        }
        Relationships: []
      }
      stocked_investments: {
        Row: {
          created_at: string
          currency: string
          date: string
          id: string
          is_released: boolean
          job_name: string
          notes: string | null
          price: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency: string
          date: string
          id?: string
          is_released?: boolean
          job_name: string
          notes?: string | null
          price?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          date?: string
          id?: string
          is_released?: boolean
          job_name?: string
          notes?: string | null
          price?: number
          updated_at?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          currency: string
          demand_id: string | null
          description: string
          id: string
          investment_id: string | null
          scholarship_id: string | null
          source_id: string | null
          source_type: string | null
          stocked_investment_id: string | null
          transaction_date: string
          type: string
          updated_at: string
          withdrawal_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          currency: string
          demand_id?: string | null
          description: string
          id?: string
          investment_id?: string | null
          scholarship_id?: string | null
          source_id?: string | null
          source_type?: string | null
          stocked_investment_id?: string | null
          transaction_date: string
          type: string
          updated_at?: string
          withdrawal_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          demand_id?: string | null
          description?: string
          id?: string
          investment_id?: string | null
          scholarship_id?: string | null
          source_id?: string | null
          source_type?: string | null
          stocked_investment_id?: string | null
          transaction_date?: string
          type?: string
          updated_at?: string
          withdrawal_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_demand_id_fkey"
            columns: ["demand_id"]
            isOneToOne: true
            referencedRelation: "demands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_investment_id_fkey"
            columns: ["investment_id"]
            isOneToOne: true
            referencedRelation: "investments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_scholarship_id_fkey"
            columns: ["scholarship_id"]
            isOneToOne: true
            referencedRelation: "scholarships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_stocked_investment_id_fkey"
            columns: ["stocked_investment_id"]
            isOneToOne: true
            referencedRelation: "stocked_investments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_withdrawal_id_fkey"
            columns: ["withdrawal_id"]
            isOneToOne: true
            referencedRelation: "withdrawals"
            referencedColumns: ["id"]
          },
        ]
      }
      withdrawals: {
        Row: {
          created_at: string
          currency: string
          date: string
          id: string
          name: string
          price: number
          reason: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency: string
          date: string
          id?: string
          name: string
          price?: number
          reason: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          date?: string
          id?: string
          name?: string
          price?: number
          reason?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_auth_user_id: { Args: never; Returns: string }
      rpc_create_demand: {
        Args: {
          p_currency: string
          p_date: string
          p_description: string
          p_is_settled: boolean
          p_notes?: string
          p_price: number
        }
        Returns: {
          created_at: string
          currency: string
          date: string
          description: string
          id: string
          is_settled: boolean
          notes: string | null
          price: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "demands"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      rpc_create_manual_transaction: {
        Args: {
          p_amount: number
          p_currency: string
          p_date: string
          p_description: string
          p_type: string
        }
        Returns: {
          amount: number
          created_at: string
          currency: string
          demand_id: string | null
          description: string
          id: string
          investment_id: string | null
          scholarship_id: string | null
          source_id: string | null
          source_type: string | null
          stocked_investment_id: string | null
          transaction_date: string
          type: string
          updated_at: string
          withdrawal_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "transactions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      rpc_create_scholarship: {
        Args: {
          p_currency: string
          p_date: string
          p_description: string
          p_is_sold: boolean
          p_notes?: string
          p_price: number
        }
        Returns: {
          created_at: string
          currency: string
          date: string
          description: string
          id: string
          is_sold: boolean
          notes: string | null
          price: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "scholarships"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      rpc_create_stocked_investment: {
        Args: {
          p_currency: string
          p_date: string
          p_is_released: boolean
          p_job_name: string
          p_notes?: string
          p_price: number
        }
        Returns: {
          created_at: string
          currency: string
          date: string
          id: string
          is_released: boolean
          job_name: string
          notes: string | null
          price: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "stocked_investments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      rpc_create_withdrawal: {
        Args: {
          p_currency: string
          p_date: string
          p_name: string
          p_price: number
          p_reason: string
        }
        Returns: {
          created_at: string
          currency: string
          date: string
          id: string
          name: string
          price: number
          reason: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "withdrawals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      rpc_delete_demand: { Args: { p_id: string }; Returns: undefined }
      rpc_delete_manual_transaction: {
        Args: { p_id: string }
        Returns: undefined
      }
      rpc_delete_scholarship: { Args: { p_id: string }; Returns: undefined }
      rpc_delete_stocked_investment: {
        Args: { p_id: string }
        Returns: undefined
      }
      rpc_delete_withdrawal: { Args: { p_id: string }; Returns: undefined }
      rpc_get_financial_summary: {
        Args: never
        Returns: {
          balance: number
          currency: string
          total_expense: number
          total_income: number
        }[]
      }
      rpc_update_demand: {
        Args: {
          p_currency: string
          p_date: string
          p_description: string
          p_id: string
          p_is_settled: boolean
          p_notes?: string
          p_price: number
        }
        Returns: {
          created_at: string
          currency: string
          date: string
          description: string
          id: string
          is_settled: boolean
          notes: string | null
          price: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "demands"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      rpc_update_manual_transaction: {
        Args: {
          p_amount: number
          p_currency: string
          p_date: string
          p_description: string
          p_id: string
          p_type: string
        }
        Returns: {
          amount: number
          created_at: string
          currency: string
          demand_id: string | null
          description: string
          id: string
          investment_id: string | null
          scholarship_id: string | null
          source_id: string | null
          source_type: string | null
          stocked_investment_id: string | null
          transaction_date: string
          type: string
          updated_at: string
          withdrawal_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "transactions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      rpc_update_scholarship: {
        Args: {
          p_currency: string
          p_date: string
          p_description: string
          p_id: string
          p_is_sold: boolean
          p_notes?: string
          p_price: number
        }
        Returns: {
          created_at: string
          currency: string
          date: string
          description: string
          id: string
          is_sold: boolean
          notes: string | null
          price: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "scholarships"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      rpc_update_stocked_investment: {
        Args: {
          p_currency: string
          p_date: string
          p_id: string
          p_is_released: boolean
          p_job_name: string
          p_notes?: string
          p_price: number
        }
        Returns: {
          created_at: string
          currency: string
          date: string
          id: string
          is_released: boolean
          job_name: string
          notes: string | null
          price: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "stocked_investments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      rpc_update_withdrawal: {
        Args: {
          p_currency: string
          p_date: string
          p_id: string
          p_name: string
          p_price: number
          p_reason: string
        }
        Returns: {
          created_at: string
          currency: string
          date: string
          id: string
          name: string
          price: number
          reason: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "withdrawals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      [_ in never]: never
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
