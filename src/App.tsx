import React, { useState } from 'react';
import { PmsProvider, usePms } from './context/PmsContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { NewReservationModal } from './components/modals/NewReservationModal';
import { DashboardView } from './components/screens/DashboardView';
import { PropertiesView, RoomsView } from './components/screens/PropertiesAndRoomsViews';
import {
  CheckInOutView,
  GuestsView,
  ReservationsView,
} from './components/screens/ReservationsAndGuestsViews';
import {
  HousekeepingView,
  MaintenanceView,
} from './components/screens/HousekeepingAndMaintenanceViews';
import {
  ExpensesView,
  InvoicesView,
  PaymentsView,
  ReportsView,
} from './components/screens/FinanceAndReportsViews';
import {
  RolesView,
  SettingsView,
  StaffView,
} from './components/screens/AdminAndSettingsViews';
import { LoginView } from './components/screens/LoginView';
const WorkspaceContent: React.FC = () => {
  const { activeSection, toastMessage, setActiveSection, signIn, canAccessSection } = usePms();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (activeSection === 'login') {
    return (
      <LoginView
        onLogin={async ({ username, password }) => {
          const accounts: Record<string, { password: string; role: 'Owner' | 'General Manager' | 'Cashier' }> = {
            'owner@demo.com': { password: 'owner123', role: 'Owner' },
            'manager@demo.com': { password: 'manager123', role: 'General Manager' },
            'cashier@demo.com': { password: 'cashier123', role: 'Cashier' },
          };
          const account = accounts[username.toLowerCase()];
          if (!account || account.password !== password) {
            throw new Error('Invalid demo username or password. Choose a demo role or check your credentials.');
          }
          signIn(account.role);
        }}
      />
    );
  }

  const renderScreen = () => {
    if (!canAccessSection(activeSection)) return <DashboardView />;
    switch (activeSection) {
      case 'dashboard':
        return <DashboardView />;
      case 'properties':
        return <PropertiesView />;
      case 'rooms':
        return <RoomsView />;
      case 'reservations':
        return <ReservationsView />;
      case 'guests':
        return <GuestsView />;
      case 'checkin':
        return <CheckInOutView />;
      case 'housekeeping':
        return <HousekeepingView />;
      case 'maintenance':
        return <MaintenanceView />;
      case 'invoices':
        return <InvoicesView />;
      case 'payments':
        return <PaymentsView />;
      case 'expenses':
        return <ExpensesView />;
      case 'reports':
        return <ReportsView />;
      case 'staff':
        return <StaffView />;
      case 'roles':
        return <RolesView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <LoginView onLogin={async () => setActiveSection('dashboard')} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F6F7F6] dark:bg-slate-950 text-[#111827] dark:text-slate-100">

      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 px-4 sm:px-6 lg:px-7 py-6 max-w-[1600px] w-full mx-auto">
          {renderScreen()}
        </main>
      </div>

      {canAccessSection('reservations') && <NewReservationModal />}

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#184232] text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2 border border-white/10"
        >
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <PmsProvider>
      <WorkspaceContent />
    </PmsProvider>
  );
}
