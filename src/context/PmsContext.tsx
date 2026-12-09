import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_EXPENSES,
  INITIAL_GUESTS,
  INITIAL_HOUSEKEEPING,
  INITIAL_INVOICES,
  INITIAL_MAINTENANCE,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_PROPERTIES,
  INITIAL_RESERVATIONS,
  INITIAL_ROLES,
  INITIAL_ROOMS,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
} from '../data/seedData';
import {
  BookingSource,
  ExpenseRecord,
  Guest,
  HousekeepingTask,
  Invoice,
  MaintenanceTicket,
  NavSectionId,
  NotificationItem,
  PaymentRecord,
  Property,
  Reservation,
  RolePermissionMatrix,
  Room,
  RoomStatus,
  StaffMember,
  SuiteSettings,
} from '../types/pms';
import {
  getBillableRatePeriods,
  getRatePeriodUnitLabel,
} from '../utils/pricing';

export interface DateRangeFilter {
  startDate: string;
  endDate: string;
  presetLabel: string;
}

interface NewReservationInput {
  propertyId: string;
  roomId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  source: BookingSource;
  notes?: string;
}

interface PmsContextValue {
  activeSection: NavSectionId;
  setActiveSection: (section: NavSectionId) => void;
  currentRole: RolePermissionMatrix['role'] | null;
  signIn: (role: RolePermissionMatrix['role']) => void;
  signOut: () => void;
  canAccessSection: (section: NavSectionId) => boolean;
  selectedPropertyId: string;
  setSelectedPropertyId: (propertyId: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  dateRange: DateRangeFilter;
  setDateRange: (range: DateRangeFilter) => void;
  isNewReservationOpen: boolean;
  setNewReservationOpen: (open: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;

  properties: Property[];
  rooms: Room[];
  guests: Guest[];
  reservations: Reservation[];
  housekeepingTasks: HousekeepingTask[];
  maintenanceTickets: MaintenanceTicket[];
  invoices: Invoice[];
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  staff: StaffMember[];
  roles: RolePermissionMatrix[];
  notifications: NotificationItem[];
  settings: SuiteSettings;

  // Actions
  createReservation: (input: NewReservationInput) => Reservation;
  checkInReservation: (reservationId: string) => void;
  checkOutReservation: (reservationId: string) => void;
  cancelReservation: (reservationId: string) => void;
  updateRoomStatus: (roomId: string, status: RoomStatus) => void;
  updateRoomRate: (roomId: string, nightlyRate: number) => void;
  addRoom: (room: Omit<Room, 'id'>) => void;
  updateRoom: (roomId: string, updates: Partial<Omit<Room, 'id'>>) => void;
  deleteRoom: (roomId: string) => void;
  addProperty: (property: Omit<Property, 'id' | 'syncStatus' | 'lastSynced'>) => void;
  updateProperty: (
    propertyId: string,
    updates: Partial<Omit<Property, 'id' | 'syncStatus' | 'lastSynced'>>
  ) => void;
  deleteProperty: (propertyId: string) => void;
  addGuest: (guest: Omit<Guest, 'id' | 'totalStays' | 'lifetimeSpend' | 'lastVisit'>) => void;
  updateHousekeepingStatus: (taskId: string, status: HousekeepingTask['status']) => void;
  addHousekeepingTask: (task: Omit<HousekeepingTask, 'id'>) => void;
  updateMaintenanceStatus: (ticketId: string, status: MaintenanceTicket['status']) => void;
  addMaintenanceTicket: (ticket: Omit<MaintenanceTicket, 'id' | 'reportedAt'>) => void;
  markInvoicePaid: (invoiceId: string, method?: PaymentRecord['method']) => void;
  createInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceNumber'>) => void;
  addExpense: (expense: Omit<ExpenseRecord, 'id'>) => void;
  toggleExpenseApproval: (expenseId: string) => void;
  addStaffMember: (member: Omit<StaffMember, 'id' | 'initials'>) => void;
  toggleStaffShift: (staffId: string) => void;
  toggleRolePermission: (
    role: RolePermissionMatrix['role'],
    permKey: keyof RolePermissionMatrix['permissions']
  ) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (partial: Partial<SuiteSettings>) => void;
  resetDemoData: () => void;
  syncAllProperties: () => void;

  // Derived filtered metrics
  formatCurrency: (amount: number) => string;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const STORAGE_KEY = 'veridian_pms_state_v1';

const sectionFromPath = (pathname: string): NavSectionId => {
  const section = pathname.replace(/^\/+|\/+$/g, '') as NavSectionId;
  const sections: NavSectionId[] = [
    'dashboard', 'properties', 'rooms', 'reservations', 'guests', 'checkin',
    'housekeeping', 'maintenance', 'invoices', 'payments', 'expenses', 'reports',
    'staff', 'roles', 'settings', 'login',
  ];
  return sections.includes(section) ? section : 'dashboard';
};

const PmsContext = createContext<PmsContextValue | null>(null);

export const PmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const loadSaved = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage errors
    }
    return null;
  };

  const saved = useMemo(() => loadSaved(), []);

  const [activeSection, setCurrentSection] = useState<NavSectionId>(() => {
    const path = window.location.pathname;
    if (path !== '/login') window.history.replaceState({}, '', '/login');
    return 'login';
  });
  const [currentRole, setCurrentRole] = useState<RolePermissionMatrix['role'] | null>(null);
  const setActiveSection = (section: NavSectionId) => {
    if (section !== 'login' && (!currentRole || !canAccessSection(section))) return;
    if (section === 'login') {
      setCurrentRole(null);
      setNewReservationOpenState(false);
    }
    setCurrentSection(section);
    const path = section === 'dashboard' ? '/' : `/${section}`;
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
  };

  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dateRange, setDateRange] = useState<DateRangeFilter>({
    startDate: '',
    endDate: '',
    presetLabel: 'Q4 2026',
  });
  const [isNewReservationOpen, setNewReservationOpenState] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [properties, setProperties] = useState<Property[]>(saved?.properties ?? INITIAL_PROPERTIES);
  const [rooms, setRooms] = useState<Room[]>(saved?.rooms ?? INITIAL_ROOMS);
  const [guests, setGuests] = useState<Guest[]>(saved?.guests ?? INITIAL_GUESTS);
  const [reservations, setReservations] = useState<Reservation[]>(
    saved?.reservations ?? INITIAL_RESERVATIONS
  );
  const [housekeepingTasks, setHousekeepingTasks] = useState<HousekeepingTask[]>(
    saved?.housekeepingTasks ?? INITIAL_HOUSEKEEPING
  );
  const [maintenanceTickets, setMaintenanceTickets] = useState<MaintenanceTicket[]>(
    saved?.maintenanceTickets ?? INITIAL_MAINTENANCE
  );
  const [invoices, setInvoices] = useState<Invoice[]>(saved?.invoices ?? INITIAL_INVOICES);
  const [payments, setPayments] = useState<PaymentRecord[]>(saved?.payments ?? INITIAL_PAYMENTS);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(saved?.expenses ?? INITIAL_EXPENSES);
  const [staff, setStaff] = useState<StaffMember[]>(saved?.staff ?? INITIAL_STAFF);
  const [roles, setRoles] = useState<RolePermissionMatrix[]>(() => {
    const savedRoles: RolePermissionMatrix[] = saved?.roles ?? [];
    return [
      ...savedRoles,
      ...INITIAL_ROLES.filter((initialRole) => !savedRoles.some((role) => role.role === initialRole.role)),
    ];
  });
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    saved?.notifications ?? INITIAL_NOTIFICATIONS
  );
  const [settings, setSettings] = useState<SuiteSettings>(saved?.settings ?? INITIAL_SETTINGS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const currentPermissions = roles.find((role) => role.role === currentRole)?.permissions;
  function canAccessSection(section: NavSectionId): boolean {
    if (section === 'login') return true;
    if (!currentRole || !currentPermissions) return false;
    switch (section) {
      case 'dashboard': return true;
      case 'properties':
      case 'rooms': return currentPermissions.manageReservations || currentPermissions.checkInOut || currentPermissions.housekeepingControl || currentPermissions.maintenanceDispatch;
      case 'reservations':
      case 'guests': return currentPermissions.manageReservations;
      case 'checkin': return currentPermissions.checkInOut;
      case 'housekeeping': return currentPermissions.housekeepingControl;
      case 'maintenance': return currentPermissions.maintenanceDispatch;
      case 'invoices':
      case 'payments': return currentPermissions.viewFinancials;
      case 'expenses': return currentPermissions.viewFinancials && currentRole !== 'Cashier';
      case 'reports': return currentPermissions.exportReports;
      case 'staff':
      case 'roles':
      case 'settings': return currentPermissions.manageStaffRoles;
    }
  }
  const setNewReservationOpen = (open: boolean) => {
    if (!open || currentPermissions?.manageReservations) setNewReservationOpenState(open);
  };
  const signIn = (role: RolePermissionMatrix['role']) => {
    setCurrentRole(role);
    setCurrentSection('dashboard');
    if (window.location.pathname !== '/') window.history.pushState({}, '', '/');
  };
  const signOut = () => setActiveSection('login');
  useEffect(() => {
    const handlePopState = () => {
      const requested = sectionFromPath(window.location.pathname);
      if (requested !== 'login' && !canAccessSection(requested)) {
        setCurrentRole(null);
        setCurrentSection('login');
        window.history.replaceState({}, '', '/login');
        return;
      }
      if (requested === 'login') setCurrentRole(null);
      setCurrentSection(requested);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentRole, roles]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          properties,
          rooms,
          guests,
          reservations,
          housekeepingTasks,
          maintenanceTickets,
          invoices,
          payments,
          expenses,
          staff,
          roles,
          notifications,
          settings,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [
    properties,
    rooms,
    guests,
    reservations,
    housekeepingTasks,
    maintenanceTickets,
    invoices,
    payments,
    expenses,
    staff,
    roles,
    notifications,
    settings,
  ]);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const formatCurrency = (amount: number) => {
    const symbolMap = { USD: '$', EUR: '€', GBP: '£' };
    const symbol = symbolMap[settings.currency];
    return `${symbol}${Math.round(amount).toLocaleString('en-US')}`;
  };

  const createReservation = (input: NewReservationInput): Reservation => {
    const room = rooms.find((r) => r.id === input.roomId);
    const d1 = new Date(input.checkInDate);
    const d2 = new Date(input.checkOutDate);
    const nights = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));
    const rateFrequency = room?.rateFrequency ?? 'daily';
    const billablePeriods = getBillableRatePeriods(
      input.checkInDate,
      input.checkOutDate,
      rateFrequency
    );
    const totalAmount = (room?.nightlyRate ?? 550) * billablePeriods;
    const chargeDescription =
      rateFrequency === 'daily'
        ? `${nights} ${nights === 1 ? 'night' : 'nights'}`
        : `${billablePeriods} ${getRatePeriodUnitLabel(rateFrequency)}${billablePeriods === 1 ? '' : 's'}; ${nights} nights`;

    // Find or create guest
    let guest = guests.find(
      (g) => g.email.toLowerCase() === input.guestEmail.toLowerCase() || g.name.toLowerCase() === input.guestName.toLowerCase()
    );
    if (!guest) {
      guest = {
        id: `gst-${Date.now()}`,
        name: input.guestName,
        email: input.guestEmail,
        phone: input.guestPhone || '+1 555 019 2834',
        nationality: 'International',
        tier: 'Standard',
        totalStays: 1,
        lifetimeSpend: totalAmount,
        preferences: input.notes || 'Standard preferences',
        lastVisit: input.checkInDate,
      };
      setGuests((prev) => [guest!, ...prev]);
    }

    const todayStr = '2026-12-03';
    const isToday = input.checkInDate === todayStr;

    const newRes: Reservation = {
      id: `res-${Date.now()}`,
      reference: `VRD-${Math.floor(8500 + Math.random() * 1400)}`,
      propertyId: input.propertyId,
      roomId: input.roomId,
      guestId: guest.id,
      checkInDate: input.checkInDate,
      checkOutDate: input.checkOutDate,
      nights,
      adults: input.adults,
      children: input.children,
      source: input.source,
      status: isToday ? 'arriving_today' : 'confirmed',
      totalAmount,
      paidAmount: 0,
      isArrivalToday: isToday,
      notes: input.notes,
    };

    setReservations((prev) => [newRes, ...prev]);

    // Auto-generate pending invoice
    const newInv: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-2026-${Math.floor(500 + Math.random() * 499)}`,
      reservationId: newRes.id,
      propertyId: input.propertyId,
      guestId: guest.id,
      issuedDate: todayStr,
      dueDate: input.checkOutDate,
      amount: totalAmount,
      status: 'Pending',
      items: [
        {
          description: `${room?.name ?? 'Suite'} (${chargeDescription})`,
          qty: billablePeriods,
          unitPrice: room?.nightlyRate ?? 550,
        },
      ],
    };
    setInvoices((prev) => [newInv, ...prev]);

    showToast(`Reservation ${newRes.reference} created for ${guest.name}`);
    return newRes;
  };

  const checkInReservation = (reservationId: string) => {
    const res = reservations.find((r) => r.id === reservationId);
    if (!res) return;
    setReservations((prev) =>
      prev.map((r) =>
        r.id === reservationId ? { ...r, status: 'checked_in', isArrivalToday: false } : r
      )
    );
    setRooms((prev) =>
      prev.map((rm) => (rm.id === res.roomId ? { ...rm, status: 'occupied' } : rm))
    );
    showToast(`Checked in ${res.reference} — room status set to Occupied`);
  };

  const checkOutReservation = (reservationId: string) => {
    const res = reservations.find((r) => r.id === reservationId);
    if (!res) return;
    setReservations((prev) =>
      prev.map((r) =>
        r.id === reservationId
          ? { ...r, status: 'checked_out', isDepartureToday: false, paidAmount: r.totalAmount }
          : r
      )
    );
    const nextStatus: RoomStatus = settings.autoAssignHousekeepingOnCheckout
      ? 'cleaning'
      : 'available';
    setRooms((prev) =>
      prev.map((rm) =>
        rm.id === res.roomId
          ? {
              ...rm,
              status: nextStatus,
              housekeepingNote: settings.autoAssignHousekeepingOnCheckout
                ? 'Post-checkout turnover queued'
                : undefined,
            }
          : rm
      )
    );

    if (settings.autoAssignHousekeepingOnCheckout) {
      setHousekeepingTasks((prev) => [
        {
          id: `hk-${Date.now()}`,
          propertyId: res.propertyId,
          roomId: res.roomId,
          type: 'Full Turnover',
          priority: 'High',
          assignee: 'Sofia Morales',
          scheduledTime: 'Immediate',
          status: 'Pending',
          notes: `Turnover following ${res.reference} check-out.`,
        },
        ...prev,
      ]);
    }
    showToast(`Checked out ${res.reference} — housekeeping turnover queued`);
  };

  const cancelReservation = (reservationId: string) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === reservationId
          ? { ...r, status: 'cancelled', isArrivalToday: false, isDepartureToday: false }
          : r
      )
    );
    showToast('Reservation cancelled');
  };

  const updateRoomStatus = (roomId: string, status: RoomStatus) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              status,
              housekeepingNote: status === 'available' ? undefined : r.housekeepingNote,
            }
          : r
      )
    );
    showToast(`Room status updated to ${status}`);
  };

  const updateRoomRate = (roomId: string, nightlyRate: number) => {
    setRooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, nightlyRate } : r)));
    showToast('Unit rate updated');
  };

  const addRoom = (room: Omit<Room, 'id'>) => {
    setRooms((prev) => [...prev, { ...room, id: `rm-${Date.now()}` }]);
    showToast(`Unit ${room.number} added to inventory`);
  };

  const updateRoom = (roomId: string, updates: Partial<Omit<Room, 'id'>>) => {
    const room = rooms.find((item) => item.id === roomId);
    if (!room) return;
    if (updates.propertyId && updates.propertyId !== room.propertyId) {
      const hasLinkedRecords =
        reservations.some((item) => item.roomId === roomId) ||
        housekeepingTasks.some((item) => item.roomId === roomId) ||
        maintenanceTickets.some((item) => item.roomId === roomId);
      if (hasLinkedRecords) {
        showToast(`Cannot move unit ${room.number}: linked records exist.`);
        return;
      }
    }
    setRooms((prev) => prev.map((room) => (room.id === roomId ? { ...room, ...updates } : room)));
    showToast('Unit details updated');
  };

  const deleteRoom = (roomId: string) => {
    const room = rooms.find((item) => item.id === roomId);
    if (!room) return;

    const linkedReservations = reservations.filter((item) => item.roomId === roomId).length;
    const linkedHousekeeping = housekeepingTasks.filter((item) => item.roomId === roomId).length;
    const linkedMaintenance = maintenanceTickets.filter((item) => item.roomId === roomId).length;
    const linkedRecords = [
      linkedReservations && `${linkedReservations} reservation(s)`,
      linkedHousekeeping && `${linkedHousekeeping} housekeeping task(s)`,
      linkedMaintenance && `${linkedMaintenance} maintenance ticket(s)`,
    ].filter(Boolean);

    if (linkedRecords.length > 0) {
      showToast(`Cannot delete unit ${room.number}: linked ${linkedRecords.join(', ')} exist.`);
      return;
    }

    setRooms((prev) => prev.filter((item) => item.id !== roomId));
    showToast(`Unit ${room.number} deleted`);
  };

  const addProperty = (property: Omit<Property, 'id' | 'syncStatus' | 'lastSynced'>) => {
    const newProp: Property = {
      ...property,
      id: `prop-${Date.now()}`,
      syncStatus: 'Synced',
      lastSynced: 'Just now',
    };
    setProperties((prev) => [...prev, newProp]);
    showToast(`${newProp.name} connected to Veridian Portfolio`);
  };

  const updateProperty = (
    propertyId: string,
    updates: Partial<Omit<Property, 'id' | 'syncStatus' | 'lastSynced'>>
  ) => {
    setProperties((prev) =>
      prev.map((property) => (property.id === propertyId ? { ...property, ...updates } : property))
    );
    showToast('Property details updated');
  };

  const deleteProperty = (propertyId: string) => {
    const property = properties.find((item) => item.id === propertyId);
    if (!property) return;

    const linkedRecords = [
      rooms.filter((item) => item.propertyId === propertyId).length && 'units',
      reservations.filter((item) => item.propertyId === propertyId).length && 'reservations',
      housekeepingTasks.filter((item) => item.propertyId === propertyId).length &&
        'housekeeping tasks',
      maintenanceTickets.filter((item) => item.propertyId === propertyId).length &&
        'maintenance tickets',
      invoices.filter((item) => item.propertyId === propertyId).length && 'invoices',
      payments.filter((item) => item.propertyId === propertyId).length && 'payments',
      expenses.filter((item) => item.propertyId === propertyId).length && 'expenses',
      staff.filter((item) => item.propertyId === propertyId).length && 'staff members',
    ].filter(Boolean);

    if (linkedRecords.length > 0) {
      showToast(`Cannot delete ${property.name}: linked ${linkedRecords.join(', ')} exist.`);
      return;
    }

    setProperties((prev) => prev.filter((item) => item.id !== propertyId));
    if (selectedPropertyId === propertyId) setSelectedPropertyId('all');
    showToast(`${property.name} deleted`);
  };

  const addGuest = (guest: Omit<Guest, 'id' | 'totalStays' | 'lifetimeSpend' | 'lastVisit'>) => {
    const newGuest: Guest = {
      ...guest,
      id: `gst-${Date.now()}`,
      totalStays: 0,
      lifetimeSpend: 0,
      lastVisit: '2026-12-03',
    };
    setGuests((prev) => [newGuest, ...prev]);
    showToast(`${newGuest.name} added to Guest Directory`);
  };

  const updateHousekeepingStatus = (taskId: string, status: HousekeepingTask['status']) => {
    const task = housekeepingTasks.find((t) => t.id === taskId);
    setHousekeepingTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    if (task && status === 'Inspected') {
      setRooms((prev) =>
        prev.map((r) =>
          r.id === task.roomId ? { ...r, status: 'available', housekeepingNote: undefined } : r
        )
      );
      showToast('Room inspected and marked Ready Now');
    } else {
      showToast(`Housekeeping task marked ${status}`);
    }
  };

  const addHousekeepingTask = (task: Omit<HousekeepingTask, 'id'>) => {
    setHousekeepingTasks((prev) => [{ ...task, id: `hk-${Date.now()}` }, ...prev]);
    setRooms((prev) =>
      prev.map((r) => (r.id === task.roomId && r.status === 'available' ? { ...r, status: 'cleaning' } : r))
    );
    showToast('Housekeeping task assigned');
  };

  const updateMaintenanceStatus = (ticketId: string, status: MaintenanceTicket['status']) => {
    const ticket = maintenanceTickets.find((m) => m.id === ticketId);
    setMaintenanceTickets((prev) =>
      prev.map((m) => (m.id === ticketId ? { ...m, status } : m))
    );
    if (ticket && status === 'Resolved') {
      setRooms((prev) =>
        prev.map((r) =>
          r.id === ticket.roomId && r.status === 'maintenance'
            ? { ...r, status: 'available', housekeepingNote: undefined }
            : r
        )
      );
      showToast('Ticket resolved — unit returned to available inventory');
    } else {
      showToast(`Maintenance ticket updated to ${status}`);
    }
  };

  const addMaintenanceTicket = (ticket: Omit<MaintenanceTicket, 'id' | 'reportedAt'>) => {
    setMaintenanceTickets((prev) => [
      { ...ticket, id: `mnt-${Date.now()}`, reportedAt: '2026-12-03 10:15' },
      ...prev,
    ]);
    if (ticket.severity === 'Critical') {
      setRooms((prev) =>
        prev.map((r) => (r.id === ticket.roomId ? { ...r, status: 'maintenance' } : r))
      );
    }
    showToast('Engineering ticket logged');
  };

  const markInvoicePaid = (invoiceId: string, method: PaymentRecord['method'] = 'Corporate Wire') => {
    const inv = invoices.find((i) => i.id === invoiceId);
    if (!inv || inv.status === 'Paid') return;
    const guest = guests.find((g) => g.id === inv.guestId);
    setInvoices((prev) => prev.map((i) => (i.id === invoiceId ? { ...i, status: 'Paid' } : i)));
    setPayments((prev) => [
      {
        id: `pay-${Date.now()}`,
        transactionRef: `TXN-${Math.floor(984200 + Math.random() * 900)}`,
        invoiceId: inv.id,
        propertyId: inv.propertyId,
        guestName: guest?.name ?? 'Guest',
        method,
        amount: inv.amount,
        date: '2026-12-03',
        status: 'Settled',
      },
      ...prev,
    ]);
    showToast(`Invoice ${inv.invoiceNumber} settled`);
  };

  const createInvoice = (invoice: Omit<Invoice, 'id' | 'invoiceNumber'>) => {
    const newInv: Invoice = {
      ...invoice,
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-2026-${Math.floor(500 + Math.random() * 499)}`,
    };
    setInvoices((prev) => [newInv, ...prev]);
    showToast(`Invoice ${newInv.invoiceNumber} issued`);
  };

  const addExpense = (expense: Omit<ExpenseRecord, 'id'>) => {
    setExpenses((prev) => [{ ...expense, id: `exp-${Date.now()}` }, ...prev]);
    showToast('Operating expense recorded');
  };

  const toggleExpenseApproval = (expenseId: string) => {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === expenseId
          ? { ...e, status: e.status === 'Approved' ? 'Pending' : 'Approved' }
          : e
      )
    );
  };

  const addStaffMember = (member: Omit<StaffMember, 'id' | 'initials'>) => {
    const parts = member.name.trim().split(' ');
    const initials = (parts[0]?.[0] ?? 'V') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '');
    setStaff((prev) => [
      ...prev,
      { ...member, id: `stf-${Date.now()}`, initials: initials.toUpperCase() },
    ]);
    showToast(`${member.name} added to team`);
  };

  const toggleStaffShift = (staffId: string) => {
    setStaff((prev) =>
      prev.map((s) =>
        s.id === staffId
          ? { ...s, status: s.status === 'On Duty' ? 'Off Shift' : 'On Duty' }
          : s
      )
    );
  };

  const toggleRolePermission = (
    role: RolePermissionMatrix['role'],
    permKey: keyof RolePermissionMatrix['permissions']
  ) => {
    setRoles((prev) =>
      prev.map((r) =>
        r.role === role
          ? {
              ...r,
              permissions: { ...r.permissions, [permKey]: !r.permissions[permKey] },
            }
          : r
      )
    );
    showToast(`Updated ${role} permission matrix`);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const updateSettings = (partial: Partial<SuiteSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
    showToast('Suite preferences saved');
  };

  const syncAllProperties = () => {
    setProperties((prev) => prev.map((p) => ({ ...p, syncStatus: 'Synced', lastSynced: 'Just now' })));
    showToast('All 5 properties synchronized across channels');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProperties(INITIAL_PROPERTIES);
    setRooms(INITIAL_ROOMS);
    setGuests(INITIAL_GUESTS);
    setReservations(INITIAL_RESERVATIONS);
    setHousekeepingTasks(INITIAL_HOUSEKEEPING);
    setMaintenanceTickets(INITIAL_MAINTENANCE);
    setInvoices(INITIAL_INVOICES);
    setPayments(INITIAL_PAYMENTS);
    setExpenses(INITIAL_EXPENSES);
    setStaff(INITIAL_STAFF);
    setRoles(INITIAL_ROLES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSettings(INITIAL_SETTINGS);
    setSelectedPropertyId('all');
    showToast('Portfolio data restored to baseline state');
  };

  return (
    <PmsContext.Provider
      value={{
        activeSection,
        setActiveSection,
        currentRole,
        signIn,
        signOut,
        canAccessSection,
        selectedPropertyId,
        setSelectedPropertyId,
        searchQuery,
        setSearchQuery,
        dateRange,
        setDateRange,
        isNewReservationOpen,
        setNewReservationOpen,
        sidebarCollapsed,
        setSidebarCollapsed,
        properties,
        rooms,
        guests,
        reservations,
        housekeepingTasks,
        maintenanceTickets,
        invoices,
        payments,
        expenses,
        staff,
        roles,
        notifications,
        settings,
        createReservation,
        checkInReservation,
        checkOutReservation,
        cancelReservation,
        updateRoomStatus,
        updateRoomRate,
        addRoom,
        updateRoom,
        deleteRoom,
        addProperty,
        updateProperty,
        deleteProperty,
        addGuest,
        updateHousekeepingStatus,
        addHousekeepingTask,
        updateMaintenanceStatus,
        addMaintenanceTicket,
        markInvoicePaid,
        createInvoice,
        addExpense,
        toggleExpenseApproval,
        addStaffMember,
        toggleStaffShift,
        toggleRolePermission,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        resetDemoData,
        syncAllProperties,
        formatCurrency,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </PmsContext.Provider>
  );
};

export const usePms = (): PmsContextValue => {
  const ctx = useContext(PmsContext);
  if (!ctx) throw new Error('usePms must be used inside PmsProvider');
  return ctx;
};
