export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Currency = 'TRY' | 'USD'
export type TransactionType = 'income' | 'expense'
export type SourceType = 'stocked_investment' | 'demand' | 'scholarship' | 'withdrawal' | 'investment' | 'manual'

export interface Investment {
  id: string
  work_name: string
  quantity: number
  currency: Currency
  date: string
  is_settled: boolean
  notes: string | null
  created_at: string
  updated_at: string
}

export interface StockedInvestment {
  id: string
  job_name: string
  price: number
  currency: Currency
  date: string
  is_released: boolean
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Demand {
  id: string
  description: string
  price: number
  currency: Currency
  date: string
  is_settled: boolean
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Scholarship {
  id: string
  description: string
  price: number
  currency: Currency
  date: string
  is_sold: boolean
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Withdrawal {
  id: string
  name: string
  reason: string
  price: number
  currency: Currency
  date: string
  created_at: string
  updated_at: string
}

export interface Transaction {
  id: string
  description: string
  amount: number
  currency: Currency
  type: TransactionType
  source_type: SourceType | null
  source_id: string | null
  stocked_investment_id?: string | null
  demand_id?: string | null
  scholarship_id?: string | null
  withdrawal_id?: string | null
  investment_id?: string | null
  transaction_date: string
  created_at: string
  updated_at: string
}

export interface FinancialSummary {
  currency: Currency
  total_income: number
  total_expense: number
  balance: number
}
