export type NavSectionId =
  | 'dashboard'
  | 'properties'
  | 'rooms'
  | 'reservations'
  | 'guests'
  | 'checkin'
  | 'housekeeping'
  | 'maintenance'
  | 'invoices'
  | 'payments'
  | 'expenses'
  | 'reports'
  | 'staff'
  | 'roles'
  | 'settings'
  | 'login';

export type RoomStatus = 'available' | 'occupied' | 'cleaning' | 'maintenance';
export type RateFrequency = 'daily' | 'monthly' | '3-months' | '6-months' | 'yearly';

export type ReservationStatus =
  | 'checked_in'
  | 'arriving_today'
  | 'confirmed'
  | 'checked_out'
  | 'cancelled';

export type BookingSource =
  | 'Direct Website'
  | 'Corporate & Diplomatic'
  | 'Booking.com'
  | 'Airbnb Luxe'
  | 'Travel Advisors';

export interface Property {
  id: string;
  name: string;
  shortName: string;
  location: string;
  type: 'Boutique Hotel' | 'Serviced Apartments' | 'Eco-Lodge' | 'Coastal Villas' | 'Mountain Suites';
  imageUrl: string;
  monthlyRevenue: number;
  monthlyExpenses: number;
  occupancyTarget: number;
  syncStatus: 'Synced' | 'Syncing';
  lastSynced: string;
  managerName: string;
}

export interface Room {
  id: string;
  propertyId: string;
  number: string;
  name: string;
  category: string;
  floor: string;
  nightlyRate: number;
  rateFrequency?: RateFrequency;
  maxGuests: number;
  status: RoomStatus;
  bedrooms?: number;
  bathrooms?: number;
  amenities?: string[];
  housekeepingNote?: string;
}

export interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  nationality: string;
  tier: 'Standard' | 'Returning' | 'VIP';
  totalStays: number;
  lifetimeSpend: number;
  preferences: string;
  lastVisit: string;
}

export interface Reservation {
  id: string;
  reference: string;
  propertyId: string;
  roomId: string;
  guestId: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  adults: number;
  children: number;
  source: BookingSource;
  status: ReservationStatus;
  totalAmount: number;
  paidAmount: number;
  isArrivalToday?: boolean;
  isDepartureToday?: boolean;
  notes?: string;
}

export interface HousekeepingTask {
  id: string;
  propertyId: string;
  roomId: string;
  type: 'Full Turnover' | 'Stayover Refresh' | 'Deep Inspection' | 'VIP Turndown';
  priority: 'Urgent' | 'High' | 'Normal';
  assignee: string;
  scheduledTime: string;
  status: 'Pending' | 'In Progress' | 'Inspected';
  notes: string;
}

export interface MaintenanceTicket {
  id: string;
  propertyId: string;
  roomId: string;
  title: string;
  category: 'HVAC' | 'Plumbing' | 'Electrical' | 'Joinery' | 'Smart Lock';
  severity: 'Critical' | 'Moderate' | 'Low';
  assignee: string;
  estimatedCost: number;
  reportedAt: string;
  status: 'Open' | 'In Progress' | 'Resolved';
}

export interface InvoiceLineItem {
  description: string;
  qty: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  reservationId: string;
  propertyId: string;
  guestId: string;
  issuedDate: string;
  dueDate: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
  items: InvoiceLineItem[];
}

export interface PaymentRecord {
  id: string;
  transactionRef: string;
  invoiceId: string;
  propertyId: string;
  guestName: string;
  method: 'Corporate Wire' | 'Visa Infinite' | 'Amex Platinum' | 'Bank Transfer' | 'Apple Pay';
  amount: number;
  date: string;
  status: 'Settled' | 'Processing';
}

export interface ExpenseRecord {
  id: string;
  propertyId: string;
  category: 'Staff & Payroll' | 'Housekeeping' | 'Utilities' | 'Maintenance' | 'F&B Supply';
  vendor: string;
  description: string;
  amount: number;
  date: string;
  status: 'Approved' | 'Pending';
}

export interface StaffMember {
  id: string;
  name: string;
  initials: string;
  role: 'Owner' | 'General Manager' | 'Front Desk' | 'Housekeeping Lead' | 'Chief Engineer' | 'Financial Controller' | 'Cashier';
  propertyId: string | 'all';
  email: string;
  shift: string;
  status: 'On Duty' | 'Off Shift';
}

export interface RolePermissionMatrix {
  role: StaffMember['role'];
  description: string;
  permissions: {
    viewFinancials: boolean;
    manageReservations: boolean;
    checkInOut: boolean;
    housekeepingControl: boolean;
    maintenanceDispatch: boolean;
    manageStaffRoles: boolean;
    exportReports: boolean;
  };
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  targetSection: NavSectionId;
  unread: boolean;
}

export interface SuiteSettings {
  organizationName: string;
  currency: 'USD' | 'EUR' | 'GBP';
  defaultCheckInTime: string;
  defaultCheckOutTime: string;
  taxRatePercent: number;
  autoAssignHousekeepingOnCheckout: boolean;
  multiPropertyRealTimeSync: boolean;
  theme: 'light' | 'dark';
}
