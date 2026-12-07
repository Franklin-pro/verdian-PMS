import { Property, RateFrequency, Room } from '../types/pms';

const FREQUENCY_LABELS: Record<RateFrequency, string> = {
  daily: 'Daily',
  monthly: 'Monthly',
  '3-months': '3 Months',
  '6-months': '6 Months',
  yearly: 'Yearly',
};

const PERIOD_UNIT_LABELS: Record<RateFrequency, string> = {
  daily: 'night',
  monthly: 'month',
  '3-months': '3-month period',
  '6-months': '6-month period',
  yearly: 'year',
};

const FREQUENCY_MONTHS: Partial<Record<RateFrequency, number>> = {
  monthly: 1,
  '3-months': 3,
  '6-months': 6,
  yearly: 12,
};

export const getRateFrequencyLabel = (frequency: RateFrequency = 'daily'): string =>
  FREQUENCY_LABELS[frequency];

export const getRatePeriodUnitLabel = (frequency: RateFrequency = 'daily'): string =>
  PERIOD_UNIT_LABELS[frequency];

export const getBillableRatePeriods = (
  checkInDate: string,
  checkOutDate: string,
  frequency: RateFrequency = 'daily'
): number => {
  const startTime = Date.parse(`${checkInDate}T00:00:00.000Z`);
  const endTime = Date.parse(`${checkOutDate}T00:00:00.000Z`);
  if (!Number.isFinite(startTime) || !Number.isFinite(endTime)) return 0;

  const nights = Math.max(1, Math.round((endTime - startTime) / 86_400_000));
  if (frequency === 'daily') return nights;
  if (endTime <= startTime) return 1;

  const monthsPerPeriod = FREQUENCY_MONTHS[frequency];
  if (!monthsPerPeriod) return nights;

  const start = new Date(startTime);
  const startDay = start.getUTCDate();
  const periodEndTime = (periodCount: number): number => {
    const monthOffset = monthsPerPeriod * periodCount;
    const targetMonth = start.getUTCMonth() + monthOffset;
    const targetYear = start.getUTCFullYear() + Math.floor(targetMonth / 12);
    const normalizedMonth = targetMonth % 12;
    const finalDayOfMonth = new Date(Date.UTC(targetYear, normalizedMonth + 1, 0)).getUTCDate();
    return Date.UTC(targetYear, normalizedMonth, Math.min(startDay, finalDayOfMonth));
  };

  let periods = 1;
  while (periodEndTime(periods) < endTime) periods += 1;
  return periods;
};

export const getDailyRateEquivalent = (
  rate: number,
  frequency: RateFrequency = 'daily'
): number => {
  const averageYearDays = 365.2425;
  const periodDays: Record<RateFrequency, number> = {
    daily: 1,
    monthly: averageYearDays / 12,
    '3-months': averageYearDays / 4,
    '6-months': averageYearDays / 2,
    yearly: averageYearDays,
  };
  return rate / periodDays[frequency];
};

export const getMonthlyRateEquivalent = (
  rate: number,
  frequency: RateFrequency = 'daily'
): number => getDailyRateEquivalent(rate, frequency) * (365.2425 / 12);

export const getPropertyMonthlyRevenue = (
  propertyId: Property['id'],
  rooms: Room[]
): number =>
  Math.round(
    rooms
    .filter((room) => room.propertyId === propertyId && room.status === 'occupied')
    .reduce(
      (revenue, room) =>
        revenue + getMonthlyRateEquivalent(room.nightlyRate, room.rateFrequency),
      0
    )
  );
