import React, { useState } from 'react';

export interface RevenuePoint {
  label: string;
  revenue: number;
  expenses: number;
}

export interface OccupancyPoint {
  label: string;
  rate: number;
}

// Smooth Catmull-Rom to Cubic Bezier SVG path generator
function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const tension = 0.22;
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

export const RevenueOverviewChart: React.FC<{
  data: RevenuePoint[];
  formatCurrency: (val: number) => string;
}> = ({ data, formatCurrency }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 680;
  const height = 240;
  const padLeft = 46;
  const padRight = 18;
  const padTop = 14;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const rawMax = Math.max(...data.map((d) => d.revenue), 10000);
  // Nice rounded ceiling matching $600k look for Monthly baseline
  const maxY = rawMax <= 600000 && rawMax > 300000 ? 600000 : Math.ceil((rawMax * 1.25) / 1000) * 1000;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxY * t));

  const xFor = (i: number) =>
    data.length <= 1 ? padLeft + plotW / 2 : padLeft + (i / (data.length - 1)) * plotW;
  const yFor = (val: number) => padTop + plotH - (val / maxY) * plotH;

  const revPts = data.map((d, i) => ({ x: xFor(i), y: yFor(d.revenue) }));
  const expPts = data.map((d, i) => ({ x: xFor(i), y: yFor(d.expenses) }));

  const revLine = buildSmoothPath(revPts);
  const expLine = buildSmoothPath(expPts);
  const revArea = `${revLine} L ${revPts[revPts.length - 1].x.toFixed(2)} ${(padTop + plotH).toFixed(2)} L ${revPts[0].x.toFixed(2)} ${(padTop + plotH).toFixed(2)} Z`;

  const formatYLabel = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    return `$${Math.round(val / 1000)}k`;
  };

  const hovered = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div className="relative select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[230px] overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="veridianRevGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#184232" stopOpacity="0.16" />
            <stop offset="85%" stopColor="#184232" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#184232" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Horizontal Grid & Y Labels */}
        {ticks.map((tick, idx) => {
          const y = yFor(tick);
          return (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="currentColor"
                className="text-[#EFF2F0] dark:text-slate-800"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 3.5}
                textAnchor="end"
                className="fill-[#8B939E] dark:fill-slate-400 text-[10px] font-mono-tabular"
              >
                {formatYLabel(tick)}
              </text>
            </g>
          );
        })}

        {/* Area & Curves */}
        <path d={revArea} fill="url(#veridianRevGrad)" />
        <path d={revLine} fill="none" stroke="#184232" strokeWidth="2" strokeLinecap="round" />
        <path d={expLine} fill="none" stroke="#C49B56" strokeWidth="1.65" strokeLinecap="round" />

        {/* X Axis Labels */}
        {data.map((d, i) => (
          <text
            key={d.label}
            x={xFor(i)}
            y={height - 6}
            textAnchor="middle"
            className={`text-[10px] ${
              hoverIdx === i
                ? 'fill-[#184232] dark:fill-emerald-300 font-semibold'
                : 'fill-[#8B939E] dark:fill-slate-400'
            }`}
          >
            {d.label}
          </text>
        ))}

        {/* Hover Guide + Points */}
        {hoverIdx !== null && (
          <g>
            <line
              x1={revPts[hoverIdx].x}
              y1={padTop}
              x2={revPts[hoverIdx].x}
              y2={padTop + plotH}
              stroke="#184232"
              strokeOpacity="0.22"
              strokeDasharray="3 3"
            />
            <circle
              cx={revPts[hoverIdx].x}
              cy={revPts[hoverIdx].y}
              r="4.5"
              fill="#FFFFFF"
              stroke="#184232"
              strokeWidth="2.5"
            />
            <circle
              cx={expPts[hoverIdx].x}
              cy={expPts[hoverIdx].y}
              r="4"
              fill="#FFFFFF"
              stroke="#C49B56"
              strokeWidth="2"
            />
          </g>
        )}

        {/* Invisible Hover Columns */}
        {data.map((d, i) => {
          const colW = plotW / data.length;
          return (
            <rect
              key={d.label}
              x={xFor(i) - colW / 2}
              y={padTop}
              width={colW}
              height={plotH}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoverIdx(i)}
            />
          );
        })}
      </svg>

      {/* Floating Tooltip */}
      {hovered && hoverIdx !== null && (
        <div
          className="pointer-events-none absolute top-2 z-20 bg-white/95 dark:bg-slate-800/95 border border-[#E5E7EB] dark:border-slate-700 rounded-lg px-3 py-2 shadow-md text-[11px] min-w-[148px]"
          style={{
            left: `${Math.min(72, Math.max(8, (hoverIdx / Math.max(1, data.length - 1)) * 75))}%`,
          }}
        >
          <div className="font-semibold text-[#111827] dark:text-white mb-1">{hovered.label}</div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[#184232] dark:text-emerald-400 font-medium">Revenue</span>
            <span className="font-mono-tabular font-semibold text-[#111827] dark:text-white">
              {formatCurrency(hovered.revenue)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 mt-0.5">
            <span className="text-[#B48D48] font-medium">Expenses</span>
            <span className="font-mono-tabular font-semibold text-[#111827] dark:text-white">
              {formatCurrency(hovered.expenses)}
            </span>
          </div>
          <div className="mt-1 pt-1 border-t border-[#EFF2F0] dark:border-slate-700 flex items-center justify-between gap-3">
            <span className="text-[#6B7280] dark:text-slate-400">Net</span>
            <span className="font-mono-tabular font-semibold text-[#107E54] dark:text-emerald-300">
              {formatCurrency(hovered.revenue - hovered.expenses)}
            </span>
          </div>
        </div>
      )}

      {/* Centered Legend */}
      <div className="flex items-center justify-center gap-6 mt-1 text-[11.5px]">
        <div className="flex items-center gap-1.5 text-[#184232] dark:text-emerald-300 font-medium">
          <span className="inline-flex items-center">
            <span className="w-2 h-[1.5px] bg-[#184232] dark:bg-emerald-300" />
            <span className="w-2 h-2 rounded-full border-[1.5px] border-[#184232] dark:border-emerald-300 bg-white dark:bg-slate-900" />
            <span className="w-2 h-[1.5px] bg-[#184232] dark:bg-emerald-300" />
          </span>
          Revenue
        </div>
        <div className="flex items-center gap-1.5 text-[#B48D48] font-medium">
          <span className="inline-flex items-center">
            <span className="w-2 h-[1.5px] bg-[#C49B56]" />
            <span className="w-2 h-2 rounded-full border-[1.5px] border-[#C49B56] bg-white dark:bg-slate-900" />
            <span className="w-2 h-[1.5px] bg-[#C49B56]" />
          </span>
          Expenses
        </div>
      </div>
    </div>
  );
};

export const OccupancyRateChart: React.FC<{ data: OccupancyPoint[] }> = ({ data }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const width = 340;
  const height = 240;
  const padLeft = 38;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minY = 50;
  const maxY = 100;
  const ticks = [50, 65, 80, 100];

  const xFor = (i: number) => padLeft + (i / (data.length - 1)) * plotW;
  const yFor = (val: number) =>
    padTop + plotH - ((Math.min(maxY, Math.max(minY, val)) - minY) / (maxY - minY)) * plotH;

  const pts = data.map((d, i) => ({ x: xFor(i), y: yFor(d.rate) }));
  const linePath = buildSmoothPath(pts);

  return (
    <div className="relative select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[230px] overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
      >
        {ticks.map((tick) => {
          const y = yFor(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="currentColor"
                className="text-[#EFF2F0] dark:text-slate-800"
                strokeWidth="1"
              />
              <text
                x={padLeft - 7}
                y={y + 3.5}
                textAnchor="end"
                className="fill-[#8B939E] dark:fill-slate-400 text-[10px] font-mono-tabular"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        <path d={linePath} fill="none" stroke="#107E54" strokeWidth="1.9" strokeLinecap="round" />

        {pts.map((pt, i) => (
          <g key={data[i].label}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoverIdx === i ? 4.8 : 3.2}
              fill="#FFFFFF"
              stroke="#107E54"
              strokeWidth="2"
              className="transition-all duration-150 cursor-pointer"
              onMouseEnter={() => setHoverIdx(i)}
            />
          </g>
        ))}

        {data.map((d, i) => (
          <text
            key={d.label}
            x={xFor(i)}
            y={height - 6}
            textAnchor="middle"
            className={`text-[9.5px] ${
              i === 10
                ? 'opacity-0 sm:opacity-100'
                : ''
            } ${
              hoverIdx === i
                ? 'fill-[#107E54] dark:fill-emerald-300 font-semibold'
                : 'fill-[#8B939E] dark:fill-slate-400'
            }`}
          >
            {d.label}
          </text>
        ))}

        {data.map((d, i) => {
          const colW = plotW / data.length;
          return (
            <rect
              key={`hit-${d.label}`}
              x={xFor(i) - colW / 2}
              y={padTop}
              width={colW}
              height={plotH}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoverIdx(i)}
            />
          );
        })}
      </svg>

      {hoverIdx !== null && (
        <div
          className="pointer-events-none absolute top-2 z-20 bg-white/95 dark:bg-slate-800/95 border border-[#E5E7EB] dark:border-slate-700 rounded-lg px-2.5 py-1.5 shadow-md text-[11px]"
          style={{
            left: `${Math.min(68, Math.max(8, (hoverIdx / (data.length - 1)) * 72))}%`,
          }}
        >
          <span className="font-semibold text-[#111827] dark:text-white mr-2">
            {data[hoverIdx].label}:
          </span>
          <span className="font-mono-tabular font-bold text-[#107E54] dark:text-emerald-300">
            {data[hoverIdx].rate}%
          </span>
        </div>
      )}
    </div>
  );
};

export const RevenueByPropertyChart: React.FC<{
  items: { id: string; name: string; shortName: string; revenue: number }[];
  formatCurrency: (v: number) => string;
  onSelectProperty: (id: string) => void;
}> = ({ items, formatCurrency, onSelectProperty }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const maxVal = Math.max(...items.map((i) => i.revenue), 1);

  return (
    <div className="space-y-3 pt-1">
      {items.map((item) => {
        const pct = Math.max(12, Math.round((item.revenue / maxVal) * 100));
        const isHovered = hoveredId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectProperty(item.id)}
            onMouseEnter={() => setHoveredId(item.id)}
            onMouseLeave={() => setHoveredId(null)}
            className="w-full flex items-center gap-3 group text-left focus-visible:outline-none"
          >
            <div className="w-[100px] shrink-0 text-right text-[11px] text-[#374151] dark:text-slate-300 leading-tight truncate">
              {item.name}
            </div>
            <div className="flex-1 h-7 bg-[#F5F7F6] dark:bg-slate-800 rounded-r-md overflow-hidden relative flex items-center">
              <div
                className="h-full bg-[#184232] group-hover:bg-[#107E54] transition-all duration-200 rounded-r-md"
                style={{ width: `${pct}%` }}
              />
              {isHovered && (
                <span className="ml-2 text-[11px] font-mono-tabular font-semibold text-[#111827] dark:text-white whitespace-nowrap">
                  {formatCurrency(item.revenue)}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};

export const BookingSourcesDonut: React.FC<{
  slices: { label: string; count: number; color: string }[];
}> = ({ slices }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const total = Math.max(
    1,
    slices.reduce((acc, s) => acc + s.count, 0)
  );
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5 pt-2">
      <div className="relative w-[156px] h-[156px] shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 156 156" className="w-full h-full -rotate-90">
          {slices.map((slice, idx) => {
            const frac = slice.count / total;
            const dash = Math.max(0, frac * circumference - 3);
            const dashArray = `${dash} ${circumference}`;
            const dashOffset = -cumulativeOffset;
            cumulativeOffset += frac * circumference;
            return (
              <circle
                key={slice.label}
                cx="78"
                cy="78"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={hoverIdx === idx ? 26 : 22}
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                className="transition-all duration-150 cursor-pointer"
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[20px] font-bold text-[#111827] dark:text-white tabular-nums leading-none">
            {hoverIdx !== null ? slices[hoverIdx].count : total}
          </span>
          <span className="text-[10.5px] text-[#6B7280] dark:text-slate-400 mt-1">
            {hoverIdx !== null ? slices[hoverIdx].label.split(' ')[0] : 'Bookings'}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {slices.map((slice, idx) => {
          const pct = Math.round((slice.count / total) * 100);
          return (
            <div
              key={slice.label}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className={`flex items-center justify-between text-[11.5px] px-2 py-1 rounded-md transition-colors cursor-default ${
                hoverIdx === idx ? 'bg-[#F3F5F4] dark:bg-slate-800' : ''
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="text-[#374151] dark:text-slate-300 truncate">{slice.label}</span>
              </div>
              <span className="font-mono-tabular font-semibold text-[#111827] dark:text-white ml-2">
                {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ExpensesOverviewChart: React.FC<{
  categories: { category: string; amount: number }[];
  formatCurrency: (v: number) => string;
}> = ({ categories, formatCurrency }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const maxVal = Math.max(...categories.map((c) => c.amount), 20000);
  const ceiling = maxVal <= 20000 ? 20000 : Math.ceil(maxVal / 5000) * 5000;
  const ticks = [ceiling, Math.round(ceiling * 0.75), Math.round(ceiling * 0.5), Math.round(ceiling * 0.25), 0];

  return (
    <div className="pt-2 select-none">
      <div className="relative h-[165px] flex">
        {/* Y-Axis */}
        <div className="w-10 flex flex-col justify-between text-right pr-2 text-[10px] font-mono-tabular text-[#8B939E] dark:text-slate-400 pb-5">
          {ticks.map((t) => (
            <span key={t}>${Math.round(t / 1000)}k</span>
          ))}
        </div>

        {/* Bars Area */}
        <div className="flex-1 relative flex items-end justify-around gap-3 border-l border-b border-[#EFF2F0] dark:border-slate-800 pb-0 px-2 mb-5">
          {categories.map((cat, idx) => {
            const heightPct = Math.max(10, Math.round((cat.amount / ceiling) * 100));
            const barColor =
              idx === 0 ? '#C49B56' : idx === 1 ? '#184232' : idx === 2 ? '#4E9F7D' : '#D5B884';
            return (
              <div
                key={cat.category}
                className="relative flex-1 h-full flex flex-col justify-end items-center group"
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
              >
                {hoverIdx === idx && (
                  <div className="absolute -top-6 bg-[#111827] text-white text-[10px] font-mono-tabular px-1.5 py-0.5 rounded whitespace-nowrap z-10">
                    {formatCurrency(cat.amount)}
                  </div>
                )}
                <div
                  className="w-full max-w-[36px] rounded-t-md transition-all duration-200"
                  style={{ height: `${heightPct}%`, backgroundColor: barColor }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* X Labels */}
      <div className="pl-10 flex justify-around gap-2 text-[10.5px] text-[#6B7280] dark:text-slate-400">
        {categories.map((c) => (
          <span key={c.category} className="truncate text-center flex-1">
            {c.category.split(' ')[0]}
          </span>
        ))}
      </div>
    </div>
  );
};
