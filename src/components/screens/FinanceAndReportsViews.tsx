import React, { useMemo, useState } from 'react';
import {
  Check,
  CreditCard,
  Download,
  FileText,
  Plus,
  Receipt,
  X,
} from 'lucide-react';
import { usePms } from '../../context/PmsContext';
import { getDailyRateEquivalent, getPropertyMonthlyRevenue } from '../../utils/pricing';
import { ExpenseRecord, Invoice } from '../../types/pms';

export const InvoicesView: React.FC = () => {
  const {
    invoices,
    guests,
    properties,
    selectedPropertyId,
    markInvoicePaid,
    createInvoice,
    formatCurrency,
  } = usePms();

  const [statusTab, setStatusTab] = useState<'all' | Invoice['status']>('all');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [propId, setPropId] = useState(properties[0]?.id ?? '');
  const [guestId, setGuestId] = useState(guests[0]?.id ?? '');
  const [desc, setDesc] = useState('Private Concierge & Transfer Package');
  const [amount, setAmount] = useState(850);

  const filtered = useMemo(
    () =>
      invoices.filter((inv) => {
        if (selectedPropertyId !== 'all' && inv.propertyId !== selectedPropertyId) return false;
        if (statusTab !== 'all' && inv.status !== statusTab) return false;
        return true;
      }),
    [invoices, selectedPropertyId, statusTab]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createInvoice({
      reservationId: 'manual',
      propertyId: propId,
      guestId,
      issuedDate: '2026-12-03',
      dueDate: '2026-12-10',
      amount,
      status: 'Pending',
      items: [{ description: desc, qty: 1, unitPrice: amount }],
    });
    setCreateOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
            Invoices &amp; Guest Folios
          </h1>
          <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
            Automated stay folios, corporate billing, and immediate settlement tracking
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="h-9 px-4 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          Issue Invoice
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-[#EAECEB] dark:border-slate-800 w-fit">
        {(['all', 'Paid', 'Pending', 'Overdue'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusTab(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              statusTab === tab
                ? 'bg-[#184232] text-white'
                : 'text-[#6B7280] dark:text-slate-400 hover:bg-[#F5F7F6] dark:hover:bg-slate-800'
            }`}
          >
            {tab === 'all' ? 'All Folios' : tab}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#EFF2F0] dark:border-slate-800 text-[11px] font-semibold text-[#6B7280] dark:text-slate-400">
              <th className="py-3 px-4">Invoice #</th>
              <th className="py-3 px-4">Guest</th>
              <th className="py-3 px-4">Property</th>
              <th className="py-3 px-4">Issued / Due</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Amount</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF2F0] dark:divide-slate-800 text-[12.5px]">
            {filtered.map((inv) => {
              const guest = guests.find((g) => g.id === inv.guestId);
              const prop = properties.find((p) => p.id === inv.propertyId);
              return (
                <tr
                  key={inv.id}
                  onClick={() => setSelectedInvoice(inv)}
                  className="hover:bg-[#F8FAF9] dark:hover:bg-slate-800/60 cursor-pointer"
                >
                  <td className="py-3 px-4 font-mono-tabular font-semibold text-[#184232] dark:text-emerald-300">
                    {inv.invoiceNumber}
                  </td>
                  <td className="py-3 px-4 font-medium text-[#111827] dark:text-white">
                    {guest?.name}
                  </td>
                  <td className="py-3 px-4 text-[#6B7280] dark:text-slate-400">{prop?.name}</td>
                  <td className="py-3 px-4 font-mono-tabular text-[#6B7280]">
                    {inv.issuedDate} · Due {inv.dueDate}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        inv.status === 'Paid'
                          ? 'bg-[#E6F7F0] text-[#0E7A50]'
                          : inv.status === 'Pending'
                            ? 'bg-[#FAF3E6] text-[#9A6E24]'
                            : 'bg-[#FEE2E2] text-[#B91C1C]'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-bold">
                    {formatCurrency(inv.amount)}
                  </td>
                  <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                    {inv.status !== 'Paid' && (
                      <button
                        type="button"
                        onClick={() => markInvoicePaid(inv.id)}
                        className="px-2.5 py-1 rounded-md bg-[#184232] text-white text-[11px] font-semibold hover:bg-[#123326]"
                      >
                        Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Itemized Folio Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono-tabular text-xs font-semibold text-[#184232]">
                  {selectedInvoice.invoiceNumber}
                </div>
                <h3 className="text-base font-bold text-[#111827] dark:text-white">
                  Itemized Folio — {guests.find((g) => g.id === selectedInvoice.guestId)?.name}
                </h3>
              </div>
              <button type="button" onClick={() => setSelectedInvoice(null)}>
                <X className="w-4 h-4 text-[#6B7280]" />
              </button>
            </div>
            <div className="border-t border-b border-[#EFF2F0] dark:border-slate-800 py-3 space-y-2">
              {selectedInvoice.items.map((item, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <span className="text-[#374151] dark:text-slate-300">
                    {item.description} × {item.qty}
                  </span>
                  <span className="font-mono-tabular font-semibold">
                    {formatCurrency(item.qty * item.unitPrice)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#6B7280]">Total Due</span>
              <span className="text-lg font-bold font-mono-tabular text-[#184232] dark:text-emerald-300">
                {formatCurrency(selectedInvoice.amount)}
              </span>
            </div>
            <div className="flex justify-end gap-2">
              {selectedInvoice.status !== 'Paid' && (
                <button
                  type="button"
                  onClick={() => {
                    markInvoicePaid(selectedInvoice.id);
                    setSelectedInvoice(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#184232] text-white text-xs font-semibold"
                >
                  Record Settlement
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="px-4 py-2 rounded-lg border border-[#D1D5DB] text-xs font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold">Issue New Invoice</h3>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="w-4 h-4 text-[#6B7280]" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Property</label>
                <select
                  value={propId}
                  onChange={(e) => setPropId(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Guest</label>
                <select
                  value={guestId}
                  onChange={(e) => setGuestId(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  {guests.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Line Item</label>
                <input
                  required
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Amount</label>
                <input
                  type="number"
                  min={10}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D1D5DB] text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#184232] text-white text-xs font-semibold"
                >
                  Issue Folio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const PaymentsView: React.FC = () => {
  const { payments, properties, selectedPropertyId, formatCurrency } = usePms();

  const filtered = useMemo(
    () =>
      selectedPropertyId === 'all'
        ? payments
        : payments.filter((p) => p.propertyId === selectedPropertyId),
    [payments, selectedPropertyId]
  );

  const settledTotal = filtered
    .filter((p) => p.status === 'Settled')
    .reduce((acc, p) => acc + p.amount, 0);
  const processingTotal = filtered
    .filter((p) => p.status === 'Processing')
    .reduce((acc, p) => acc + p.amount, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
          Payments &amp; Settlements
        </h1>
        <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
          Card settlements, corporate wire transfers, and merchant payouts
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
            Settled Volume
          </div>
          <div className="text-[24px] font-bold text-[#184232] dark:text-emerald-300 tabular-nums mt-1">
            {formatCurrency(settledTotal)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
            In Clearing
          </div>
          <div className="text-[24px] font-bold text-[#B68D45] tabular-nums mt-1">
            {formatCurrency(processingTotal)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
            Transactions
          </div>
          <div className="text-[24px] font-bold text-[#111827] dark:text-white tabular-nums mt-1">
            {filtered.length}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#EFF2F0] dark:border-slate-800 text-[11px] font-semibold text-[#6B7280]">
              <th className="py-3 px-4">Transaction Ref</th>
              <th className="py-3 px-4">Guest</th>
              <th className="py-3 px-4">Property</th>
              <th className="py-3 px-4">Method</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF2F0] dark:divide-slate-800 text-[12.5px]">
            {filtered.map((pay) => {
              const prop = properties.find((p) => p.id === pay.propertyId);
              return (
                <tr key={pay.id} className="hover:bg-[#F8FAF9] dark:hover:bg-slate-800/60">
                  <td className="py-3 px-4 font-mono-tabular font-semibold text-[#184232] dark:text-emerald-300">
                    {pay.transactionRef}
                  </td>
                  <td className="py-3 px-4 font-medium text-[#111827] dark:text-white">
                    {pay.guestName}
                  </td>
                  <td className="py-3 px-4 text-[#6B7280]">{prop?.name}</td>
                  <td className="py-3 px-4 text-[#374151] dark:text-slate-300 inline-flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#6B7280]" />
                    {pay.method}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-[#6B7280]">{pay.date}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        pay.status === 'Settled'
                          ? 'bg-[#E6F7F0] text-[#0E7A50]'
                          : 'bg-[#FAF3E6] text-[#9A6E24]'
                      }`}
                    >
                      {pay.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-bold">
                    {formatCurrency(pay.amount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const ExpensesView: React.FC = () => {
  const {
    expenses,
    properties,
    selectedPropertyId,
    addExpense,
    toggleExpenseApproval,
    formatCurrency,
  } = usePms();

  const [modalOpen, setModalOpen] = useState(false);
  const [propId, setPropId] = useState(properties[0]?.id ?? '');
  const [category, setCategory] = useState<ExpenseRecord['category']>('Housekeeping');
  const [vendor, setVendor] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState(1450);

  const filtered = useMemo(
    () =>
      selectedPropertyId === 'all'
        ? expenses
        : expenses.filter((e) => e.propertyId === selectedPropertyId),
    [expenses, selectedPropertyId]
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendor.trim()) return;
    addExpense({
      propertyId: propId,
      category,
      vendor: vendor.trim(),
      description: description.trim() || 'Operational supply invoice',
      amount,
      date: '2026-12-03',
      status: 'Pending',
    });
    setVendor('');
    setDescription('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
            Operating Expenses
          </h1>
          <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
            Vendor disbursements across payroll, housekeeping, utilities, and F&amp;B supply
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="h-9 px-4 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          Record Expense
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#EFF2F0] dark:border-slate-800 text-[11px] font-semibold text-[#6B7280]">
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Vendor &amp; Description</th>
              <th className="py-3 px-4">Property</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Approval</th>
              <th className="py-3 px-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF2F0] dark:divide-slate-800 text-[12.5px]">
            {filtered.map((exp) => {
              const prop = properties.find((p) => p.id === exp.propertyId);
              return (
                <tr key={exp.id} className="hover:bg-[#F8FAF9] dark:hover:bg-slate-800/60">
                  <td className="py-3 px-4 font-semibold text-[#111827] dark:text-white">
                    {exp.category}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#111827] dark:text-white">{exp.vendor}</div>
                    <div className="text-[11px] text-[#6B7280]">{exp.description}</div>
                  </td>
                  <td className="py-3 px-4 text-[#6B7280]">{prop?.name}</td>
                  <td className="py-3 px-4 font-mono-tabular text-[#6B7280]">{exp.date}</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => toggleExpenseApproval(exp.id)}
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 ${
                        exp.status === 'Approved'
                          ? 'bg-[#E6F7F0] text-[#0E7A50]'
                          : 'bg-[#FAF3E6] text-[#9A6E24]'
                      }`}
                    >
                      {exp.status === 'Approved' && <Check className="w-3 h-3" />}
                      {exp.status}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-bold">
                    {formatCurrency(exp.amount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold">Record Operating Expense</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4 text-[#6B7280]" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Property</label>
                  <select
                    value={propId}
                    onChange={(e) => setPropId(e.target.value)}
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ExpenseRecord['category'])}
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="Staff & Payroll">Staff &amp; Payroll</option>
                    <option value="Housekeeping">Housekeeping</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="F&B Supply">F&amp;B Supply</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Vendor Name *</label>
                <input
                  required
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Description</label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Amount</label>
                <input
                  type="number"
                  min={10}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D1D5DB] text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#184232] text-white text-xs font-semibold"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const ReportsView: React.FC = () => {
  const { properties, rooms, reservations, formatCurrency, showToast } = usePms();

  const totalRevenue = properties.reduce(
    (sum, property) => sum + getPropertyMonthlyRevenue(property.id, rooms),
    0
  );
  const totalExpenses = properties.reduce((s, p) => s + p.monthlyExpenses, 0);
  const netOperating = totalRevenue - totalExpenses;
  const gopMargin = Math.round((netOperating / Math.max(1, totalRevenue)) * 1000) / 10;

  const avgAdr =
    rooms.length > 0
      ? Math.round(
          rooms.reduce(
            (sum, room) => sum + getDailyRateEquivalent(room.nightlyRate, room.rateFrequency),
            0
          ) / rooms.length
        )
      : 0;
  const revPar = Math.round(avgAdr * 0.84);

  const exportCsv = () => {
    const header = ['Property,Location,Type,Units,Estimated Monthly Revenue,Monthly Expenses,Net Operating Income,Target Occupancy %'];
    const rows = properties.map((p) => {
      const units = rooms.filter((r) => r.propertyId === p.id).length;
      const revenue = getPropertyMonthlyRevenue(p.id, rooms);
      const noi = revenue - p.monthlyExpenses;
      return `"${p.name}","${p.location}","${p.type}",${units},${revenue},${p.monthlyExpenses},${noi},${p.occupancyTarget}`;
    });
    const csv = [...header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'veridian-pms-portfolio-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported veridian-pms-portfolio-report.csv');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
            Reports &amp; Analytics
          </h1>
          <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
            Portfolio ADR, RevPAR, Gross Operating Profit, and downloadable audit ledgers
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="h-9 px-4 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap self-start"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV Report
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
            Portfolio ADR
          </div>
          <div className="text-[24px] font-bold text-[#111827] dark:text-white tabular-nums mt-1">
            {formatCurrency(avgAdr)}
          </div>
          <div className="text-[11.5px] text-[#0E7A50] mt-1">Average daily rate across {rooms.length} units</div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
            Portfolio RevPAR
          </div>
          <div className="text-[24px] font-bold text-[#111827] dark:text-white tabular-nums mt-1">
            {formatCurrency(revPar)}
          </div>
          <div className="text-[11.5px] text-[#6B7280] mt-1">84% trailing occupancy</div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
            Net Operating Income
          </div>
          <div className="text-[24px] font-bold text-[#184232] dark:text-emerald-300 tabular-nums mt-1">
            {formatCurrency(netOperating)}
          </div>
          <div className="text-[11.5px] text-[#6B7280] mt-1">Current monthly cycle</div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
            GOP Margin
          </div>
          <div className="text-[24px] font-bold text-[#B68D45] tabular-nums mt-1">
            {gopMargin}%
          </div>
          <div className="text-[11.5px] text-[#6B7280] mt-1">{reservations.length} reservations recorded</div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 overflow-x-auto">
        <div className="px-5 py-4 border-b border-[#EFF2F0] dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-[#111827] dark:text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#184232]" />
            Property P&amp;L Comparison Matrix
          </h2>
          <span className="text-xs text-[#6B7280]">Occupied-Unit Estimate</span>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#EFF2F0] dark:border-slate-800 text-[11px] font-semibold text-[#6B7280]">
              <th className="py-3 px-4">Property</th>
              <th className="py-3 px-4">Units</th>
              <th className="py-3 px-4 text-right">Est. Monthly Revenue</th>
              <th className="py-3 px-4 text-right">Operating Expenses</th>
              <th className="py-3 px-4 text-right">Net Income</th>
              <th className="py-3 px-4 text-right">Margin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF2F0] dark:divide-slate-800 text-[12.5px]">
            {properties.map((p) => {
              const unitCount = rooms.filter((r) => r.propertyId === p.id).length;
              const revenue = getPropertyMonthlyRevenue(p.id, rooms);
              const net = revenue - p.monthlyExpenses;
              const margin = Math.round((net / Math.max(1, revenue)) * 100);
              return (
                <tr key={p.id} className="hover:bg-[#F8FAF9] dark:hover:bg-slate-800/60">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#111827] dark:text-white">{p.name}</div>
                    <div className="text-[11px] text-[#6B7280]">{p.location}</div>
                  </td>
                  <td className="py-3 px-4 font-mono-tabular">{unitCount}</td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                    {formatCurrency(revenue)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular text-[#6B7280]">
                    {formatCurrency(p.monthlyExpenses)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-bold text-[#184232] dark:text-emerald-300">
                    {formatCurrency(net)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                    {margin}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
