import React, { useMemo, useState } from 'react';
import {
  BedDouble,
  Building2,
  CheckCircle2,
  Eye,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { usePms } from '../../context/PmsContext';
import { Property, RateFrequency, RoomStatus } from '../../types/pms';
import {
  getDailyRateEquivalent,
  getPropertyMonthlyRevenue,
  getRateFrequencyLabel,
  getRatePeriodUnitLabel,
} from '../../utils/pricing';

const UNIT_AMENITIES = ['Kitchen', 'Air conditioning', 'Toilet', 'Desk', 'Table', 'TV'];

const PropertyImage: React.FC<{ src: string; alt: string; name: string }> = ({ src, alt, name }) => {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className="w-full h-44 bg-gradient-to-br from-[#184232] to-[#2B5E4A] flex flex-col items-center justify-center text-white p-4">
        <Building2 className="w-7 h-7 opacity-80 mb-1.5" />
        <span className="text-xs font-medium opacity-90">{name}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-44 object-cover"
    />
  );
};

export const PropertiesView: React.FC = () => {
  const {
    properties,
    rooms,
    selectedPropertyId,
    setSelectedPropertyId,
    setActiveSection,
    addProperty,
    updateProperty,
    deleteProperty,
    syncAllProperties,
    formatCurrency,
  } = usePms();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [detailsPropertyId, setDetailsPropertyId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState<Property['type']>('Boutique Hotel');
  const [managerName, setManagerName] = useState('');

  const openAddProperty = () => {
    setEditingPropertyId(null);
    setName('');
    setLocation('');
    setType('Boutique Hotel');
    setManagerName('');
    setModalOpen(true);
  };

  const openEditProperty = (property: Property) => {
    setEditingPropertyId(property.id);
    setName(property.name);
    setLocation(property.location);
    setType(property.type);
    setManagerName(property.managerName);
    setModalOpen(true);
  };

  const handleSaveProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim()) return;
    const updates = {
      name: name.trim(),
      shortName: name.trim().slice(0, 14) + (name.trim().length > 14 ? '...' : ''),
      location: location.trim(),
      type,
      managerName: managerName.trim() || 'Evelyn Kamau',
    };
    if (editingPropertyId) {
      updateProperty(editingPropertyId, updates);
    } else {
      addProperty({
        ...updates,
        imageUrl: properties[0]?.imageUrl ?? '',
        monthlyRevenue: 0,
        monthlyExpenses: 0,
        occupancyTarget: 82,
      });
    }
    setName('');
    setLocation('');
    setManagerName('');
    setEditingPropertyId(null);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
            Portfolio Properties
          </h1>
          <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
            {properties.length} connected estates · Real-time channel sync &amp; unit inventory
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={syncAllProperties}
            className="h-9 px-3.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 text-[12.5px] font-medium text-[#374151] dark:text-slate-200 hover:bg-[#F9FAFB] dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync All
          </button>
          <button
            type="button"
            onClick={openAddProperty}
            className="h-9 px-4 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Property
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {properties.map((prop) => {
          const propRooms = rooms.filter((r) => r.propertyId === prop.id);
          const occupiedCount = propRooms.filter((r) => r.status === 'occupied').length;
          const availCount = propRooms.filter((r) => r.status === 'available').length;
          const isSelected = selectedPropertyId === prop.id;
          const avgRate =
            propRooms.length > 0
              ? Math.round(
                  propRooms.reduce(
                    (sum, room) =>
                      sum + getDailyRateEquivalent(room.nightlyRate, room.rateFrequency),
                    0
                  ) / propRooms.length
                )
              : 550;

          return (
            <article
              key={prop.id}
              className={`bg-white dark:bg-slate-900 rounded-xl border overflow-hidden transition-colors ${
                isSelected
                  ? 'border-[#184232] ring-1 ring-[#184232]/20'
                  : 'border-[#EAECEB] dark:border-slate-800'
              }`}
            >
              <PropertyImage src={prop.imageUrl} alt={prop.name} name={prop.name} />
              <div className="p-5 space-y-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-[16px] font-bold text-[#111827] dark:text-white leading-snug">
                      {prop.name}
                    </h2>
                    <span className="text-[11px] font-semibold text-[#0E7A50] dark:text-emerald-300 shrink-0">
                      {prop.syncStatus}
                    </span>
                  </div>
                  <div className="text-[12px] text-[#6B7280] dark:text-slate-400 mt-1">
                    {prop.location} · {prop.type} · GM {prop.managerName}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#EFF2F0] dark:border-slate-800">
                  <div>
                    <div className="text-[11px] text-[#6B7280] dark:text-slate-400">Units</div>
                    <div className="text-[15px] font-bold text-[#111827] dark:text-white tabular-nums mt-0.5">
                      {propRooms.length}
                      <span className="text-[11px] font-normal text-[#6B7280] ml-1">
                        ({availCount} ready)
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#6B7280] dark:text-slate-400">Avg ADR</div>
                    <div className="text-[15px] font-bold text-[#111827] dark:text-white tabular-nums mt-0.5">
                      {formatCurrency(avgRate)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#6B7280] dark:text-slate-400">Est. Monthly Rev</div>
                    <div className="text-[15px] font-bold text-[#184232] dark:text-emerald-300 tabular-nums mt-0.5">
                      {formatCurrency(getPropertyMonthlyRevenue(prop.id, rooms))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-[#6B7280] dark:text-slate-400">
                      Live Occupancy ({occupiedCount}/{propRooms.length} units)
                    </span>
                    <span className="font-mono-tabular font-semibold text-[#111827] dark:text-white">
                      Target {prop.occupancyTarget}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#EFF2F0] dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#184232] dark:bg-emerald-500 rounded-full"
                      style={{ width: `${prop.occupancyTarget}%` }}
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPropertyId(prop.id);
                      setActiveSection('rooms');
                    }}
                    className="flex-1 h-8 px-3 rounded-lg bg-[#ECF5F1] hover:bg-[#DCECE5] text-[#184232] dark:bg-emerald-950/50 dark:text-emerald-300 text-xs font-semibold transition-colors"
                  >
                    Manage Units
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPropertyId(prop.id);
                      setActiveSection('dashboard');
                    }}
                    className="h-8 px-3 rounded-lg border border-[#E5E7EB] dark:border-slate-700 text-xs font-medium text-[#374151] dark:text-slate-300 hover:bg-[#F9FAFB] dark:hover:bg-slate-800 transition-colors"
                  >
                    Filter Analytics
                  </button>
                </div>
                <div className="flex items-center gap-2 border-t border-[#EFF2F0] dark:border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() => setDetailsPropertyId(prop.id)}
                    className="flex-1 h-8 rounded-lg border border-[#E5E7EB] dark:border-slate-700 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#F9FAFB] dark:hover:bg-slate-800"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditProperty(prop)}
                    className="flex-1 h-8 rounded-lg border border-[#E5E7EB] dark:border-slate-700 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#F9FAFB] dark:hover:bg-slate-800"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      window.confirm(
                        `Delete ${prop.name}? Deletion is blocked while it has linked records.`
                      ) && deleteProperty(prop.id)
                    }
                    className="flex-1 h-8 rounded-lg border border-red-200 dark:border-red-900 text-xs font-medium text-red-700 dark:text-red-300 inline-flex items-center justify-center gap-1.5 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#111827] dark:text-white">
              {editingPropertyId ? 'Edit Property' : 'Add Portfolio Property'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveProperty} className="space-y-3.5">
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Property Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kyoto Cedar Ryokan"
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Location *</label>
                <input
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Higashiyama, Kyoto"
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Estate Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as Property['type'])}
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="Boutique Hotel">Boutique Hotel</option>
                    <option value="Serviced Apartments">Serviced Apartments</option>
                    <option value="Eco-Lodge">Eco-Lodge</option>
                    <option value="Coastal Villas">Coastal Villas</option>
                    <option value="Mountain Suites">Mountain Suites</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">General Manager</label>
                  <input
                    value={managerName}
                    onChange={(e) => setManagerName(e.target.value)}
                    placeholder="Manager name"
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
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
                  className="px-4 py-2 rounded-lg bg-[#184232] text-white text-xs font-semibold hover:bg-[#123326]"
                >
                  {editingPropertyId ? 'Save Changes' : 'Connect Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {detailsPropertyId &&
        (() => {
          const property = properties.find((item) => item.id === detailsPropertyId);
          if (!property) return null;
          const propertyRooms = rooms.filter((room) => room.propertyId === property.id);
          return (
            <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-base font-bold text-[#111827] dark:text-white">
                    Property Details
                  </h3>
                  <button
                    type="button"
                    onClick={() => setDetailsPropertyId(null)}
                    aria-label="Close property details"
                  >
                    <X className="w-4 h-4 text-[#6B7280]" />
                  </button>
                </div>
                <dl className="grid grid-cols-2 gap-4 text-sm">
                  <div><dt className="text-xs text-[#6B7280]">Name</dt><dd className="font-medium">{property.name}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Type</dt><dd className="font-medium">{property.type}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Location</dt><dd className="font-medium">{property.location}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">General Manager</dt><dd className="font-medium">{property.managerName}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Units</dt><dd className="font-medium">{propertyRooms.length}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Occupancy Target</dt><dd className="font-medium">{property.occupancyTarget}%</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Estimated Monthly Revenue</dt><dd className="font-medium">{formatCurrency(getPropertyMonthlyRevenue(property.id, rooms))}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Monthly Expenses</dt><dd className="font-medium">{formatCurrency(property.monthlyExpenses)}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Sync Status</dt><dd className="font-medium">{property.syncStatus}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Last Synced</dt><dd className="font-medium">{property.lastSynced}</dd></div>
                </dl>
                {propertyRooms.length > 0 && (
                  <div className="mt-5 border-t border-[#EFF2F0] dark:border-slate-800 pt-4">
                    <h4 className="text-xs font-semibold mb-2">Units</h4>
                    <ul className="space-y-1.5 text-xs text-[#4B5563] dark:text-slate-300">
                      {propertyRooms.map((room) => (
                        <li key={room.id}>Unit {room.number} · {room.name} · {room.status}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          );
        })()}
    </div>
  );
};

export const RoomsView: React.FC = () => {
  const {
    rooms,
    properties,
    selectedPropertyId,
    searchQuery,
    updateRoomStatus,
    updateRoomRate,
    addRoom,
    updateRoom,
    deleteRoom,
    formatCurrency,
    showToast,
  } = usePms();

  const [statusFilter, setStatusFilter] = useState<'all' | RoomStatus>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [viewingRoomId, setViewingRoomId] = useState<string | null>(null);

  const [newPropId, setNewPropId] = useState(properties[0]?.id ?? '');
  const [newNum, setNewNum] = useState('');
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState('Deluxe Suite');
  const [newFloor, setNewFloor] = useState('2nd Floor');
  const [newMaxGuests, setNewMaxGuests] = useState(2);
  const [newStatus, setNewStatus] = useState<RoomStatus>('available');
  const [newRate, setNewRate] = useState(620);
  const [newRateFrequency, setNewRateFrequency] = useState<RateFrequency>('daily');
  const [newBedrooms, setNewBedrooms] = useState(1);
  const [newBathrooms, setNewBathrooms] = useState(1);
  const [newAmenities, setNewAmenities] = useState<string[]>([]);
  const [otherAmenities, setOtherAmenities] = useState('');

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rooms.filter((r) => {
      if (selectedPropertyId !== 'all' && r.propertyId !== selectedPropertyId) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (q && !r.name.toLowerCase().includes(q) && !r.number.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rooms, selectedPropertyId, statusFilter, searchQuery]);

  const statusMeta: Record<RoomStatus, { label: string; cls: string }> = {
    available: {
      label: 'Ready now',
      cls: 'bg-[#E6F7F0] text-[#0E7A50] dark:bg-emerald-950/60 dark:text-emerald-300',
    },
    occupied: {
      label: 'Occupied',
      cls: 'bg-[#ECF5F1] text-[#184232] dark:bg-slate-800 dark:text-emerald-200',
    },
    cleaning: {
      label: 'Turnover',
      cls: 'bg-[#FAF3E6] text-[#9A6E24] dark:bg-amber-950/50 dark:text-amber-300',
    },
    maintenance: {
      label: 'Maintenance',
      cls: 'bg-[#FEE2E2] text-[#B91C1C] dark:bg-red-950/50 dark:text-red-300',
    },
  };

  const handleAddUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNum.trim() || !newName.trim()) return;
    if (!properties.some((property) => property.id === newPropId)) {
      showToast('Add a property before creating a unit.');
      return;
    }
    const additionalAmenities = otherAmenities
      .split(',')
      .map((amenity) => amenity.trim())
      .filter(Boolean);
    const unitDetails = {
      propertyId: newPropId || properties[0].id,
      number: newNum.trim(),
      name: newName.trim(),
      category: newCat,
      floor: newFloor.trim(),
      nightlyRate: newRate,
      rateFrequency: newRateFrequency,
      maxGuests: newMaxGuests,
      status: newStatus,
      bedrooms: newBedrooms,
      bathrooms: newBathrooms,
      amenities: [...new Set([...newAmenities, ...additionalAmenities])],
    };
    if (editingRoomId) {
      updateRoom(editingRoomId, unitDetails);
    } else {
      addRoom(unitDetails);
    }
    setNewNum('');
    setNewName('');
    setNewCat('Deluxe Suite');
    setNewFloor('2nd Floor');
    setNewMaxGuests(2);
    setNewStatus('available');
    setNewRate(620);
    setNewRateFrequency('daily');
    setNewBedrooms(1);
    setNewBathrooms(1);
    setNewAmenities([]);
    setOtherAmenities('');
    setEditingRoomId(null);
    setAddModalOpen(false);
  };

  const openAddUnit = () => {
    setEditingRoomId(null);
    setNewPropId(
      selectedPropertyId !== 'all'
        ? selectedPropertyId
        : properties[0]?.id ?? ''
    );
    setNewNum('');
    setNewName('');
    setNewCat('Deluxe Suite');
    setNewFloor('2nd Floor');
    setNewMaxGuests(2);
    setNewStatus('available');
    setNewRate(620);
    setNewRateFrequency('daily');
    setNewBedrooms(1);
    setNewBathrooms(1);
    setNewAmenities([]);
    setOtherAmenities('');
    setAddModalOpen(true);
  };

  const openEditUnit = (room: (typeof rooms)[number]) => {
    setEditingRoomId(room.id);
    setNewPropId(room.propertyId);
    setNewNum(room.number);
    setNewName(room.name);
    setNewCat(room.category);
    setNewFloor(room.floor);
    setNewMaxGuests(room.maxGuests);
    setNewStatus(room.status);
    setNewRate(room.nightlyRate);
    setNewRateFrequency(room.rateFrequency ?? 'daily');
    setNewBedrooms(room.bedrooms ?? 0);
    setNewBathrooms(room.bathrooms ?? 0);
    setNewAmenities((room.amenities ?? []).filter((amenity) => UNIT_AMENITIES.includes(amenity)));
    setOtherAmenities(
      (room.amenities ?? []).filter((amenity) => !UNIT_AMENITIES.includes(amenity)).join(', ')
    );
    setAddModalOpen(true);
  };

  const removeUnit = (room: (typeof rooms)[number]) => {
    if (window.confirm(`Delete unit ${room.number}? Units with linked records cannot be deleted.`)) {
      deleteRoom(room.id);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
            Rooms &amp; Apartments
          </h1>
          <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
            Live unit readiness, rates, and occupancy status across {filteredRooms.length} units
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="inline-flex bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md ${
                viewMode === 'grid'
                  ? 'bg-[#ECF5F1] text-[#184232]'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md ${
                viewMode === 'table'
                  ? 'bg-[#ECF5F1] text-[#184232]'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
              aria-label="Table view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={openAddUnit}
            className="h-9 px-4 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Unit
          </button>
        </div>
      </div>

      {/* Interactive Filter Segmented Bar */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-[#EAECEB] dark:border-slate-800 w-fit">
        {(['all', 'available', 'occupied', 'cleaning', 'maintenance'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap ${
              statusFilter === st
                ? 'bg-[#184232] text-white'
                : 'text-[#6B7280] dark:text-slate-400 hover:bg-[#F5F7F6] dark:hover:bg-slate-800'
            }`}
          >
            {st === 'all' ? 'All Units' : statusMeta[st].label}
          </button>
        ))}
      </div>

      {filteredRooms.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-10 text-center">
          <BedDouble className="w-8 h-8 text-[#9CA3AF] mx-auto mb-2" />
          <div className="text-sm font-semibold text-[#111827] dark:text-white">
            No units match the current filters
          </div>
          <p className="text-xs text-[#6B7280] mt-1">
            Adjust your property selection or unit status filter.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRooms.map((room) => {
            const prop = properties.find((p) => p.id === room.propertyId);
            const meta = statusMeta[room.status];
            return (
              <div
                key={room.id}
                className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono-tabular text-[11px] font-semibold text-[#6B7280] dark:text-slate-400">
                        UNIT {room.number} · {room.floor}
                      </span>
                      <h3 className="text-[15px] font-bold text-[#111827] dark:text-white mt-0.5">
                        {room.name}
                      </h3>
                    </div>
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold whitespace-nowrap ${meta.cls}`}>
                      {meta.label}
                    </span>
                  </div>

                  <div className="text-[12px] text-[#6B7280] dark:text-slate-400 mt-1">
                    {prop?.name} · {room.category} · Up to {room.maxGuests} guests
                  </div>

                  {(room.bedrooms !== undefined ||
                    room.bathrooms !== undefined ||
                    (room.amenities?.length ?? 0) > 0) && (
                    <div className="mt-2 text-[11.5px] text-[#6B7280] dark:text-slate-400">
                      {(room.bedrooms !== undefined || room.bathrooms !== undefined) && (
                        <div>
                          {room.bedrooms ?? 0} {room.bedrooms === 1 ? 'bedroom' : 'bedrooms'} ·{' '}
                          {room.bathrooms ?? 0} {room.bathrooms === 1 ? 'bathroom' : 'bathrooms'}
                        </div>
                      )}
                      {(room.amenities?.length ?? 0) > 0 && (
                        <div className="mt-0.5">Includes: {room.amenities?.join(', ')}</div>
                      )}
                    </div>
                  )}

                  {room.housekeepingNote && (
                    <div className="mt-2.5 text-[11.5px] text-[#9A6E24] dark:text-amber-300 flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 shrink-0" />
                      {room.housekeepingNote}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#EFF2F0] dark:border-slate-800 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10.5px] text-[#6B7280]">
                      Rate per {getRatePeriodUnitLabel(room.rateFrequency)}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[15px] font-bold text-[#111827] dark:text-white tabular-nums">
                        {formatCurrency(room.nightlyRate)}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateRoomRate(room.id, room.nightlyRate + 25)}
                        className="text-[10.5px] text-[#184232] dark:text-emerald-300 hover:underline font-medium"
                      >
                        +$25
                      </button>
                    </div>
                  </div>

                  <select
                    aria-label={`Change status for unit ${room.number}`}
                    value={room.status}
                    onChange={(e) => updateRoomStatus(room.id, e.target.value as RoomStatus)}
                    className="h-8 px-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F8F9F8] dark:bg-slate-800 text-[11.5px] font-medium text-[#111827] dark:text-white"
                  >
                    <option value="available">Ready now</option>
                    <option value="occupied">Occupied</option>
                    <option value="cleaning">Turnover</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 border-t border-[#EFF2F0] dark:border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() => setViewingRoomId(room.id)}
                    className="flex-1 h-8 rounded-lg border border-[#E5E7EB] dark:border-slate-700 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#F9FAFB] dark:hover:bg-slate-800"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditUnit(room)}
                    className="flex-1 h-8 rounded-lg border border-[#E5E7EB] dark:border-slate-700 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#F9FAFB] dark:hover:bg-slate-800"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => removeUnit(room)}
                    className="flex-1 h-8 rounded-lg border border-red-200 dark:border-red-900 text-xs font-medium text-red-700 dark:text-red-300 inline-flex items-center justify-center gap-1.5 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFF2F0] dark:border-slate-800 text-[11px] font-semibold text-[#6B7280] dark:text-slate-400">
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4">Suite Name</th>
                <th className="py-3 px-4">Property</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Unit Details</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Rate</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F0] dark:divide-slate-800 text-[12.5px]">
              {filteredRooms.map((room) => {
                const prop = properties.find((p) => p.id === room.propertyId);
                return (
                  <tr key={room.id} className="hover:bg-[#F8FAF9] dark:hover:bg-slate-800/60">
                    <td className="py-3 px-4 font-mono-tabular font-semibold">{room.number}</td>
                    <td className="py-3 px-4 font-medium text-[#111827] dark:text-white">
                      {room.name}
                    </td>
                    <td className="py-3 px-4 text-[#6B7280] dark:text-slate-400">{prop?.name}</td>
                    <td className="py-3 px-4 text-[#6B7280] dark:text-slate-400">{room.category}</td>
                    <td className="py-3 px-4 text-[#6B7280] dark:text-slate-400">
                      {room.bedrooms ?? '—'} bd · {room.bathrooms ?? '—'} ba
                      {(room.amenities?.length ?? 0) > 0 && ` · ${room.amenities?.join(', ')}`}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={room.status}
                        onChange={(e) => updateRoomStatus(room.id, e.target.value as RoomStatus)}
                        className="h-7 px-2 rounded border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      >
                        <option value="available">Ready now</option>
                        <option value="occupied">Occupied</option>
                        <option value="cleaning">Turnover</option>
                        <option value="maintenance">Maintenance</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                      {formatCurrency(room.nightlyRate)} / {getRatePeriodUnitLabel(room.rateFrequency)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setViewingRoomId(room.id)}
                          className="text-[#184232] dark:text-emerald-300 hover:underline"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditUnit(room)}
                          className="text-[#184232] dark:text-emerald-300 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => removeUnit(room)}
                          className="text-red-700 dark:text-red-300 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold">{editingRoomId ? 'Edit Unit' : 'Add Unit'}</h3>
              <button type="button" onClick={() => setAddModalOpen(false)}>
                <X className="w-4 h-4 text-[#6B7280]" />
              </button>
            </div>
            <form onSubmit={handleAddUnit} className="space-y-3.5">
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Property</label>
                <select
                  required
                  value={newPropId}
                  onChange={(e) => setNewPropId(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Unit Number *</label>
                  <input
                    required
                    value={newNum}
                    onChange={(e) => setNewNum(e.target.value)}
                    placeholder="e.g. 504"
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Rate Amount</label>
                  <input
                    type="number"
                    min={100}
                    value={newRate}
                    onChange={(e) => setNewRate(Number(e.target.value))}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Billing Frequency</label>
                <select
                  value={newRateFrequency}
                  onChange={(e) => setNewRateFrequency(e.target.value as RateFrequency)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  {(['daily', 'monthly', '3-months', '6-months', 'yearly'] as const).map(
                    (frequency) => (
                      <option key={frequency} value={frequency}>
                        {getRateFrequencyLabel(frequency)}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Suite Name *</label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Conservatory Garden Suite"
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Category</label>
                <input
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Bedrooms</label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={newBedrooms}
                    onChange={(e) => setNewBedrooms(Number(e.target.value))}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Bathrooms</label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={newBathrooms}
                    onChange={(e) => setNewBathrooms(Number(e.target.value))}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Floor / Location</label>
                  <input
                    value={newFloor}
                    onChange={(e) => setNewFloor(e.target.value)}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Maximum Guests</label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={newMaxGuests}
                    onChange={(e) => setNewMaxGuests(Number(e.target.value))}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as RoomStatus)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  {(['available', 'occupied', 'cleaning', 'maintenance'] as const).map((status) => (
                    <option key={status} value={status}>
                      {statusMeta[status].label}
                    </option>
                  ))}
                </select>
              </div>
              <fieldset>
                <legend className="block text-[11.5px] font-medium mb-2">Included amenities</legend>
                <div className="grid grid-cols-2 gap-2">
                  {UNIT_AMENITIES.map((amenity) => (
                    <label key={amenity} className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={newAmenities.includes(amenity)}
                        onChange={(e) =>
                          setNewAmenities((current) =>
                            e.target.checked
                              ? [...current, amenity]
                              : current.filter((item) => item !== amenity)
                          )
                        }
                        className="accent-[#184232]"
                      />
                      {amenity}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Other amenities</label>
                <input
                  value={otherAmenities}
                  onChange={(e) => setOtherAmenities(e.target.value)}
                  placeholder="e.g. Wi-Fi, balcony, dining table"
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
                <p className="text-[10.5px] text-[#6B7280] mt-1">Separate items with commas.</p>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D1D5DB] text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#184232] text-white text-xs font-semibold"
                >
                  {editingRoomId ? 'Save Changes' : 'Save Unit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {viewingRoomId &&
        (() => {
          const room = rooms.find((item) => item.id === viewingRoomId);
          if (!room) return null;
          const property = properties.find((item) => item.id === room.propertyId);
          return (
            <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-base font-bold text-[#111827] dark:text-white">
                    Unit {room.number} Details
                  </h3>
                  <button
                    type="button"
                    onClick={() => setViewingRoomId(null)}
                    aria-label="Close unit details"
                  >
                    <X className="w-4 h-4 text-[#6B7280]" />
                  </button>
                </div>
                <dl className="grid grid-cols-2 gap-4 text-sm">
                  <div><dt className="text-xs text-[#6B7280]">Name</dt><dd className="font-medium">{room.name}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Property</dt><dd className="font-medium">{property?.name ?? 'Unknown property'}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Category</dt><dd className="font-medium">{room.category}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Floor / Location</dt><dd className="font-medium">{room.floor}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Status</dt><dd className="font-medium">{statusMeta[room.status].label}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Maximum Guests</dt><dd className="font-medium">{room.maxGuests}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Rate</dt><dd className="font-medium">{formatCurrency(room.nightlyRate)} / {getRatePeriodUnitLabel(room.rateFrequency)}</dd></div>
                  <div><dt className="text-xs text-[#6B7280]">Bedrooms / Bathrooms</dt><dd className="font-medium">{room.bedrooms ?? 0} / {room.bathrooms ?? 0}</dd></div>
                </dl>
                <div className="mt-5 border-t border-[#EFF2F0] dark:border-slate-800 pt-4">
                  <h4 className="text-xs font-semibold mb-2">Included Amenities</h4>
                  {room.amenities?.length ? (
                    <p className="text-sm text-[#4B5563] dark:text-slate-300">{room.amenities.join(', ')}</p>
                  ) : (
                    <p className="text-sm text-[#6B7280] dark:text-slate-400">No amenities recorded.</p>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
};
