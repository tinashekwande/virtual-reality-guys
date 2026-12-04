// types/index.ts — Shared TypeScript types

export interface Category {
  id: string
  name: string
  created_at: string
  media_count?: number
}

export interface Media {
  id: string
  file_url: string
  type: 'image' | 'video'
  title?: string
  description?: string
  category_id?: string
  categories?: Category
  created_at: string
}

export interface TeamMember {
  id: string
  name: string
  role: string
  image_url?: string
  bio?: string
  sort_order: number
  created_at: string
}

export type RequestStatus = 'new' | 'in_progress' | 'completed' | 'archived' | 'pending_confirmation' | 'booking_confirmed' | 'event_completed'

export interface FormRequest {
  id: string
  name: string
  email: string
  phone?: string
  suburb?: string
  message: string
  form_type: string
  status: RequestStatus
  created_at: string
  booked_game?: string
  event_date?: string
  event_time?: string
  lead_source?: string | null
  attribution?: Record<string, string> | null
}

export interface DashboardStats {
  totalMedia: number
  totalCategories: number
  totalTeamMembers: number
  totalRequests: number
  newRequests: number
  recentMedia: Media[]
  recentRequests: FormRequest[]
}

export interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unit_price: number
  total: number
}

export type InvoiceType = 'quote' | 'invoice'
export type InvoiceStatus = 'draft' | 'pending' | 'deposit_paid' | 'sent' | 'paid' | 'cancelled'

export interface Invoice {
  id: string
  type: InvoiceType
  doc_number: string
  client_name: string
  client_email?: string
  client_phone?: string
  client_address?: string
  event_date?: string
  event_time?: string
  start_time?: string
  end_time?: string
  issue_date: string
  due_date?: string
  status: InvoiceStatus
  items: InvoiceItem[]
  subtotal: number
  discount: number
  transport_fee: number
  total: number
  deposit_percentage?: number
  request_id?: string
  notes?: string
  created_at: string
  updated_at?: string
}

export interface EventItem {
  id: string
  title: string
  event_date: string
  event_time?: string
  start_time?: string
  end_time?: string
  event_type: string
  location?: string
  description?: string
  total_revenue: number
  total_expenses: number
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  created_at: string
  updated_at?: string
}

export type ExpenseCategory =
  | 'Staff Wages'
  | 'Transport / Fuel'
  | 'Venue Fee'
  | 'Equipment / Maintenance'
  | 'Marketing / Ads'
  | 'Food & Refreshments'
  | 'Other'

export type ExpenseKind = 'running' | 'asset'
export type ExpensePaymentStatus = 'paid' | 'owed'

export interface ExpenseItem {
  id: string
  event_id?: string
  invoice_id?: string
  title: string
  category: ExpenseCategory
  amount: number
  date: string
  notes?: string
  /** 'running' = normal cost; 'asset' = equipment bought to keep (spread over useful_life_months) */
  kind?: ExpenseKind
  useful_life_months?: number | null
  receipt_path?: string | null
  /** Explicitly marked as general business overhead (not tied to a booking) */
  is_overhead?: boolean
  /** Who was paid (staff payouts) */
  payee?: string | null
  payment_status?: ExpensePaymentStatus
  paid_on?: string | null
  /** Equipment that was sold: stops depreciating from this date (YYYY-MM-DD) */
  disposed_on?: string | null
  created_at: string
  updated_at?: string
}

/** Money received from selling equipment (kept apart from booking revenue) */
export interface EquipmentSale {
  id: string
  title: string
  sale_price: number
  sold_on: string
  buyer?: string | null
  method: PaymentMethod
  /** The fleet item that was sold */
  equipment_id?: string | null
  /** The expense entry for when it was bought (gives the book value) */
  asset_expense_id?: string | null
  /** What it cost, when there is no purchase expense on record */
  original_cost?: number | null
  notes?: string | null
  created_at?: string
}

export type PaymentMethod = 'EFT' | 'Cash' | 'Card' | 'Other'

export interface PaymentItem {
  id: string
  invoice_id: string
  amount: number
  paid_on: string
  method: PaymentMethod
  reference?: string | null
  received_by?: string | null
  notes?: string | null
  /** manual = entered by hand; backfill = one-off import; status_* = recorded automatically when the invoice status was set */
  source?: 'manual' | 'backfill' | 'status_deposit' | 'status_paid'
  created_at?: string
}

export type RentalAgreementStatus = 'draft' | 'active' | 'returned' | 'completed' | 'cancelled'

export interface RentalAgreementRecord {
  id: string
  agreement_number: string
  renter_name: string
  renter_email?: string
  renter_phone?: string
  renter_id_number?: string
  renter_address?: string
  is_company?: boolean
  company_name?: string
  company_reg?: string
  company_rep?: string
  company_position?: string
  start_date?: string
  start_time?: string
  end_date?: string
  end_time?: string
  delivery_address?: string
  purpose?: string
  purpose_other?: string
  rental_fee: number
  delivery_fee: number
  other_charges: number
  total_amount: number
  booking_deposit_paid: number
  deposit_date_paid?: string
  security_deposit: number
  status: RentalAgreementStatus
  equipment_list: any[]
  headset_serial_numbers?: string
  replacement_values?: any[]
  late_return_charge?: number
  late_return_unit?: string
  handover_notes?: string
  return_notes?: string
  full_agreement_data: any
  created_at: string
  updated_at?: string
}

export * from './ai'

