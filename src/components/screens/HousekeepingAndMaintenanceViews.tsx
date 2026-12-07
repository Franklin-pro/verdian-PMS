import React, { useMemo, useState } from 'react';
import { CheckCircle2, Plus, Sparkles, Wrench, X } from 'lucide-react';
import { usePms } from '../../context/PmsContext';
import { HousekeepingTask, MaintenanceTicket } from '../../types/pms';

export const HousekeepingView: React.FC = () => {
  const {
    housekeepingTasks,
    properties,
    rooms,
    selectedPropertyId,
    updateHousekeepingStatus,
    addHousekeepingTask,
  } = usePms();

  const [statusFilter, setStatusFilter] = useState<'all' | HousekeepingTask['status']>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [roomId, setRoomId] = useState(rooms[0]?.id ?? '');
  const [type, setType] = useState<HousekeepingTask['type']>('Full Turnover');
  const [priority, setPriority] = useState<HousekeepingTask['priority']>('High');
  const [assignee, setAssignee] = useState('Sofia Morales');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(
    () =>
      housekeepingTasks.filter((t) => {
        if (selectedPropertyId !== 'all' && t.propertyId !== selectedPropertyId) return false;
        if (statusFilter !== 'all' && t.status !== statusFilter) return false;
        return true;
      }),
    [housekeepingTasks, selectedPropertyId, statusFilter]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const room = rooms.find((r) => r.id === roomId) ?? rooms[0];
    if (!room) return;
    addHousekeepingTask({
      propertyId: room.propertyId,
      roomId: room.id,
      type,
      priority,
      assignee,
      scheduledTime: '1:30 PM',
      status: 'Pending',
      notes: notes.trim() || 'Standard turnover inspection',
    });
    setNotes('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
            Housekeeping &amp; Readiness
          </h1>
          <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
            Marking a turnover task Inspected automatically releases the unit to Available inventory
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="h-9 px-4 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          Assign Turnover
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-[#EAECEB] dark:border-slate-800 w-fit">
        {(['all', 'Pending', 'In Progress', 'Inspected'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              statusFilter === st
                ? 'bg-[#184232] text-white'
                : 'text-[#6B7280] dark:text-slate-400 hover:bg-[#F5F7F6] dark:hover:bg-slate-800'
            }`}
          >
            {st === 'all' ? 'All Tasks' : st}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 divide-y divide-[#EFF2F0] dark:divide-slate-800">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <Sparkles className="w-8 h-8 text-[#9CA3AF] mx-auto mb-2" />
            <div className="text-sm font-semibold">No housekeeping tasks in this queue</div>
          </div>
        ) : (
          filtered.map((task) => {
            const prop = properties.find((p) => p.id === task.propertyId);
            const room = rooms.find((r) => r.id === task.roomId);
            return (
              <div
                key={task.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-tabular text-xs font-bold text-[#184232] dark:text-emerald-300">
                      Unit {room?.number}
                    </span>
                    <span className="text-[14px] font-bold text-[#111827] dark:text-white">
                      {room?.name}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        task.priority === 'Urgent'
                          ? 'bg-[#FEE2E2] text-[#B91C1C]'
                          : task.priority === 'High'
                            ? 'bg-[#FAF3E6] text-[#9A6E24]'
                            : 'bg-[#F1F3F2] text-[#4B5563]'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                  <div className="text-[12px] text-[#6B7280] dark:text-slate-400">
                    {prop?.name} · {task.type} · Assigned to {task.assignee} · Scheduled {task.scheduledTime}
                  </div>
                  <div className="text-[12px] text-[#4B5563] dark:text-slate-300">{task.notes}</div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {task.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => updateHousekeepingStatus(task.id, 'In Progress')}
                      className="px-3 py-1.5 rounded-lg border border-[#D1D5DB] dark:border-slate-700 text-xs font-semibold hover:bg-[#F9FAFB] dark:hover:bg-slate-800"
                    >
                      Start Cleaning
                    </button>
                  )}
                  {task.status !== 'Inspected' ? (
                    <button
                      type="button"
                      onClick={() => updateHousekeepingStatus(task.id, 'Inspected')}
                      className="px-3.5 py-1.5 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Inspected
                    </button>
                  ) : (
                    <span className="px-2.5 py-1 rounded-md bg-[#E6F7F0] text-[#0E7A50] text-xs font-semibold">
                      Inspected · Ready
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold">Assign Housekeeping Task</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4 text-[#6B7280]" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Unit</label>
                <select
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      Unit {r.number} — {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Task Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as HousekeepingTask['type'])}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="Full Turnover">Full Turnover</option>
                    <option value="Stayover Refresh">Stayover Refresh</option>
                    <option value="Deep Inspection">Deep Inspection</option>
                    <option value="VIP Turndown">VIP Turndown</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as HousekeepingTask['priority'])}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="Urgent">Urgent</option>
                    <option value="High">High</option>
                    <option value="Normal">Normal</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Attendant</label>
                <input
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Instructions</label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Linen change, restock amenities..."
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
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
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const MaintenanceView: React.FC = () => {
  const {
    maintenanceTickets,
    properties,
    rooms,
    selectedPropertyId,
    updateMaintenanceStatus,
    addMaintenanceTicket,
    formatCurrency,
  } = usePms();

  const [sevFilter, setSevFilter] = useState<'all' | MaintenanceTicket['severity']>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [roomId, setRoomId] = useState(rooms[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MaintenanceTicket['category']>('HVAC');
  const [severity, setSeverity] = useState<MaintenanceTicket['severity']>('Moderate');
  const [assignee, setAssignee] = useState('Devon Brooks');
  const [estimatedCost, setEstimatedCost] = useState(250);

  const filtered = useMemo(
    () =>
      maintenanceTickets.filter((t) => {
        if (selectedPropertyId !== 'all' && t.propertyId !== selectedPropertyId) return false;
        if (sevFilter !== 'all' && t.severity !== sevFilter) return false;
        return true;
      }),
    [maintenanceTickets, selectedPropertyId, sevFilter]
  );

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    const room = rooms.find((r) => r.id === roomId) ?? rooms[0];
    if (!room || !title.trim()) return;
    addMaintenanceTicket({
      propertyId: room.propertyId,
      roomId: room.id,
      title: title.trim(),
      category,
      severity,
      assignee,
      estimatedCost,
      status: 'Open',
    });
    setTitle('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
            Maintenance &amp; Engineering
          </h1>
          <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
            Track asset repairs, technician dispatch, and unit return-to-service
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="h-9 px-4 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          Log Work Order
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-[#EAECEB] dark:border-slate-800 w-fit">
        {(['all', 'Critical', 'Moderate', 'Low'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSevFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              sevFilter === s
                ? 'bg-[#184232] text-white'
                : 'text-[#6B7280] dark:text-slate-400 hover:bg-[#F5F7F6] dark:hover:bg-slate-800'
            }`}
          >
            {s === 'all' ? 'All Severities' : s}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 divide-y divide-[#EFF2F0] dark:divide-slate-800">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <Wrench className="w-8 h-8 text-[#9CA3AF] mx-auto mb-2" />
            <div className="text-sm font-semibold">No active engineering tickets</div>
          </div>
        ) : (
          filtered.map((ticket) => {
            const prop = properties.find((p) => p.id === ticket.propertyId);
            const room = rooms.find((r) => r.id === ticket.roomId);
            return (
              <div
                key={ticket.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[14px] font-bold text-[#111827] dark:text-white">
                      {ticket.title}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        ticket.severity === 'Critical'
                          ? 'bg-[#FEE2E2] text-[#B91C1C]'
                          : ticket.severity === 'Moderate'
                            ? 'bg-[#FAF3E6] text-[#9A6E24]'
                            : 'bg-[#F1F3F2] text-[#4B5563]'
                      }`}
                    >
                      {ticket.severity}
                    </span>
                  </div>
                  <div className="text-[12px] text-[#6B7280] dark:text-slate-400">
                    {prop?.name} · Unit {room?.number} · {ticket.category} · Lead: {ticket.assignee} · Est.{' '}
                    <span className="font-mono-tabular">{formatCurrency(ticket.estimatedCost)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {ticket.status === 'Open' && (
                    <button
                      type="button"
                      onClick={() => updateMaintenanceStatus(ticket.id, 'In Progress')}
                      className="px-3 py-1.5 rounded-lg border border-[#D1D5DB] dark:border-slate-700 text-xs font-semibold hover:bg-[#F9FAFB] dark:hover:bg-slate-800"
                    >
                      Dispatch Tech
                    </button>
                  )}
                  {ticket.status !== 'Resolved' ? (
                    <button
                      type="button"
                      onClick={() => updateMaintenanceStatus(ticket.id, 'Resolved')}
                      className="px-3.5 py-1.5 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-xs font-semibold"
                    >
                      Resolve Ticket
                    </button>
                  ) : (
                    <span className="px-2.5 py-1 rounded-md bg-[#E6F7F0] text-[#0E7A50] text-xs font-semibold">
                      Resolved
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold">Log Engineering Work Order</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4 text-[#6B7280]" />
              </button>
            </div>
            <form onSubmit={handleLog} className="space-y-3">
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Unit</label>
                <select
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      Unit {r.number} — {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Issue Summary *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Balcony sliding seal replacement"
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as MaintenanceTicket['category'])}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="HVAC">HVAC</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Joinery">Joinery</option>
                    <option value="Smart Lock">Smart Lock</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as MaintenanceTicket['severity'])}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="Critical">Critical</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Technician</label>
                  <input
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Est. Cost</label>
                  <input
                    type="number"
                    min={0}
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(Number(e.target.value))}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums"
                  />
                </div>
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
                  Log Work Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
