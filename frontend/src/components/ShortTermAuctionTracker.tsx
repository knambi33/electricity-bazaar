import React, { useMemo, useState } from 'react';
import {
  Zap,
  TrendingUp,
  Clock,
  ExternalLink,
  Search,
  BarChart3,
  Info,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import {
  ALL_STATE_PROFILES,
  SHORT_TERM_AUCTION_RECORDS,
  UPCOMING_DEEP_AUCTIONS,
  AuctionSlot,
  GridRegion,
  SLOT_LABELS,
  AuctionRequestRecord,
} from '../data/shortTermAuctionsData';

type SlotFilter = 'ALL' | AuctionSlot;
type RegionFilter = 'ALL' | GridRegion;

const REGIONS: RegionFilter[] = ['ALL', 'South', 'West', 'North', 'East', 'North-East', 'UT'];

const SLOT_BUTTONS: { id: SlotFilter; label: string }[] = [
  { id: 'EVENING_PEAK', label: 'Evening Peak (17:00+)' },
  { id: 'ROUND_THE_CLOCK', label: 'Round the Clock (RTC)' },
  { id: 'OTHER_HOURS', label: 'Other Hours' },
  { id: 'ALL', label: 'All Slots' },
];

export const ShortTermAuctionTracker: React.FC = () => {
  const [selectedState, setSelectedState] = useState<string>('Tamil Nadu');
  const [selectedRegion, setSelectedRegion] = useState<RegionFilter>('ALL');
  const [slotFilter, setSlotFilter] = useState<SlotFilter>('EVENING_PEAK');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAllRows, setShowAllRows] = useState<boolean>(false);

  const statesInRegion = useMemo(() => {
    if (selectedRegion === 'ALL') return ALL_STATE_PROFILES;
    return ALL_STATE_PROFILES.filter(s => s.region === selectedRegion);
  }, [selectedRegion]);

  const activeProfile = useMemo(() => {
    if (selectedState === 'ALL') return null;
    return ALL_STATE_PROFILES.find(s => s.state === selectedState) || null;
  }, [selectedState]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SHORT_TERM_AUCTION_RECORDS.filter(r => {
      if (selectedState !== 'ALL' && r.state !== selectedState) return false;
      if (selectedState === 'ALL' && selectedRegion !== 'ALL' && r.region !== selectedRegion) return false;
      if (slotFilter !== 'ALL' && r.slot !== slotFilter) return false;
      if (q) {
        return (
          r.state.toLowerCase().includes(q) ||
          r.utilityName.toLowerCase().includes(q) ||
          r.tenderId.toLowerCase().includes(q) ||
          r.deliveryPeriod.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedState, selectedRegion, slotFilter, searchQuery]);

  // KPI calculations based on filtered records
  const kpis = useMemo(() => {
    const latest = filteredRecords[0] || null;
    const withPrice = filteredRecords.filter(r => r.avgPriceInr !== null && r.allottedMw > 0);
    const totalAsked = filteredRecords.reduce((acc, r) => acc + r.askedMw, 0);
    const totalAllotted = filteredRecords.reduce((acc, r) => acc + r.allottedMw, 0);
    const fulfillmentPct = latest && latest.askedMw > 0
      ? Math.round((latest.allottedMw / latest.askedMw) * 100)
      : totalAsked > 0
      ? Math.round((totalAllotted / totalAsked) * 100)
      : 0;

    const weightedAvg = withPrice.length > 0
      ? withPrice.reduce((acc, r) => acc + (r.avgPriceInr || 0) * r.allottedMw, 0) /
        withPrice.reduce((acc, r) => acc + r.allottedMw, 0)
      : null;

    const dearest = withPrice.reduce<AuctionRequestRecord | null>((max, r) => {
      if (!max || (r.avgPriceInr || 0) > (max.avgPriceInr || 0)) return r;
      return max;
    }, null);

    return { latest, withPrice, totalAsked, totalAllotted, fulfillmentPct, weightedAvg, dearest };
  }, [filteredRecords]);

  // Records for charts (chronological, max 16 points for readability)
  const chartRecords = useMemo(() => {
    return [...filteredRecords].slice(0, 16).reverse();
  }, [filteredRecords]);

  const displayedRecords = showAllRows ? filteredRecords : filteredRecords.slice(0, 24);

  const maxChartPrice = useMemo(() => {
    const vals = chartRecords.flatMap(r => [r.maxPriceInr || 0, r.avgPriceInr || 0]);
    const highest = Math.max(10, ...vals);
    return Math.ceil(highest / 5) * 5;
  }, [chartRecords]);

  const maxChartMw = useMemo(() => {
    const vals = chartRecords.flatMap(r => [r.askedMw, r.allottedMw]);
    return Math.max(100, ...vals);
  }, [chartRecords]);

  const slotLabelText =
    slotFilter === 'EVENING_PEAK'
      ? 'evening peak'
      : slotFilter === 'ROUND_THE_CLOCK'
      ? 'round-the-clock (RTC)'
      : slotFilter === 'OTHER_HOURS'
      ? 'off-peak / solar-hour'
      : 'short-term';

  const headingTarget = selectedState === 'ALL'
    ? selectedRegion === 'ALL'
      ? 'All India (36 States & UTs)'
      : `${selectedRegion} Region`
    : selectedState;

  const isObservedOnly = activeProfile?.dataTag === 'MSTC_OBSERVED';

  return (
    <div className="space-y-6">
      {/* Dynamic Narrative Header */}
      <div className="bg-gradient-to-br from-navy-900 via-slate-900 to-teal-950 rounded-2xl p-6 text-white border border-slate-800 shadow-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center space-x-2 text-[11px] font-bold uppercase tracking-wider text-teal-300">
            <Zap className="w-3.5 h-3.5" />
            <span>MSTC DEEP Short-Term Reverse Auction Tracker</span>
          </div>
          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
            isObservedOnly
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              : 'bg-amber-500/20 text-amber-200 border-amber-500/40'
          }`}>
            {isObservedOnly
              ? '✓ Verified MSTC DEEP Auction Records'
              : 'Mix: Observed TN + Indicative State Benchmarks (36 States/UTs)'}
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold brand-font leading-tight">
          What does {headingTarget} pay for {slotLabelText} power?
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 max-w-4xl leading-relaxed">
          {kpis.latest && kpis.latest.avgPriceInr !== null ? (
            <>
              Latest tracked {slotLabelText} request ({kpis.latest.state} — {kpis.latest.tenderId},{' '}
              <strong className="text-white">{kpis.latest.auctionDate}</strong>):{' '}
              <strong className="text-white">{kpis.latest.askedMw.toLocaleString('en-IN')} MW</strong> asked,{' '}
              <strong className="text-teal-300">{kpis.latest.allottedMw.toLocaleString('en-IN')} MW</strong> allotted at{' '}
              <strong className="text-amber-300">₹{kpis.latest.avgPriceInr.toFixed(2)}/kWh</strong> avg
              {kpis.latest.minPriceInr !== null && kpis.latest.maxPriceInr !== null
                ? ` (accepted range ₹${kpis.latest.minPriceInr.toFixed(2)}–₹${kpis.latest.maxPriceInr.toFixed(2)})`
                : ''}{' '}
              for {kpis.latest.deliveryPeriod}.
            </>
          ) : (
            <>
              Explore short-term reverse auction clearing tariffs, peak-hour spikes, and fulfillment ratios across all 28 Indian States and 8 Union Territories.
            </>
          )}
        </p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          {/* State Dropdown */}
          <div className="md:col-span-4">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              State / Union Territory ({ALL_STATE_PROFILES.length} Covered)
            </label>
            <select
              value={selectedState}
              onChange={(e) => {
                setSelectedState(e.target.value);
                setShowAllRows(false);
              }}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-navy-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="ALL">All India Overview (28 States + 8 UTs)</option>
              {(['South', 'West', 'North', 'East', 'North-East', 'UT'] as GridRegion[]).map(region => {
                const group = statesInRegion.filter(s => s.region === region);
                if (group.length === 0) return null;
                return (
                  <optgroup key={region} label={region === 'UT' ? 'Union Territories' : `${region} Region`}>
                    {group.map(s => (
                      <option key={s.code} value={s.state}>
                        {s.state} — {s.utilityName}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </div>

          {/* Search */}
          <div className="md:col-span-4">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              Search State, Utility, or Tender ID
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. TANGEDCO, TGSPDCL, 26-27/RA/122..."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>
          </div>

          {/* Quick Region Filter */}
          <div className="md:col-span-4">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              Region Filter
            </label>
            <div className="flex flex-wrap gap-1">
              {REGIONS.map(r => (
                <button
                  key={r}
                  onClick={() => {
                    setSelectedRegion(r);
                    setSelectedState('ALL');
                    setShowAllRows(false);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                    selectedRegion === r && selectedState === 'ALL'
                      ? 'bg-navy-900 text-white border-navy-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {r === 'ALL' ? 'All India' : r}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Time-of-Day Slot Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">
              Hours of Day:
            </span>
            {SLOT_BUTTONS.map(btn => (
              <button
                key={btn.id}
                onClick={() => {
                  setSlotFilter(btn.id);
                  setShowAllRows(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                  slotFilter === btn.id
                    ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <div className="text-[11px] text-slate-500 font-medium">
            Showing <strong className="text-navy-900">{filteredRecords.length}</strong> auction records
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {selectedState === 'ALL' ? 'Total Asked (Filtered)' : 'Asked For (Latest)'}
          </div>
          <div className="text-2xl font-extrabold text-navy-900 mt-1 brand-font">
            {selectedState === 'ALL'
              ? `${kpis.totalAsked.toLocaleString('en-IN')} MW`
              : kpis.latest
              ? `${kpis.latest.askedMw.toLocaleString('en-IN')} MW`
              : '—'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {selectedState === 'ALL'
              ? `${filteredRecords.length} tracked requests`
              : kpis.latest
              ? `${kpis.latest.auctionDate} • ${kpis.latest.tenderId}`
              : 'No data'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {selectedState === 'ALL' ? 'Total Allotted (Filtered)' : 'Allotted (Latest)'}
          </div>
          <div className="text-2xl font-extrabold text-teal-700 mt-1 brand-font">
            {selectedState === 'ALL'
              ? `${kpis.totalAllotted.toLocaleString('en-IN')} MW`
              : kpis.latest
              ? `${kpis.latest.allottedMw.toLocaleString('en-IN')} MW`
              : '—'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            <strong className="text-teal-700">{kpis.fulfillmentPct}%</strong> of asked quantum fulfilled
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Avg Clearing Price
          </div>
          <div className="text-2xl font-extrabold text-navy-900 mt-1 brand-font">
            {kpis.weightedAvg !== null ? `₹${kpis.weightedAvg.toFixed(2)}` : '—'}
            <span className="text-xs font-semibold text-slate-500"> /kWh</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {kpis.latest && kpis.latest.minPriceInr !== null && kpis.latest.maxPriceInr !== null
              ? `Latest range ₹${kpis.latest.minPriceInr.toFixed(2)}–₹${kpis.latest.maxPriceInr.toFixed(2)}`
              : 'Energy-weighted average'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-sm bg-gradient-to-br from-white to-amber-50/60">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
            Dearest / Peak Auction
          </div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1 brand-font">
            {kpis.dearest && kpis.dearest.avgPriceInr !== null
              ? `₹${kpis.dearest.avgPriceInr.toFixed(2)}`
              : '—'}
            <span className="text-xs font-semibold text-amber-600"> /kWh</span>
          </div>
          <div className="text-[11px] text-amber-800/80 mt-1">
            {kpis.dearest
              ? `${kpis.dearest.state} • ${kpis.dearest.auctionDate}`
              : 'No allotted auctions'}
          </div>
        </div>
      </div>

      {/* Commercial Arbitrage Callout */}
      <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-xs font-bold text-teal-800 uppercase tracking-wider">
            <TrendingUp className="w-4 h-4 text-teal-600" />
            <span>Why C&amp;I Buyers &amp; BESS Developers Track Peak Auctions</span>
          </div>
          <p className="text-xs text-slate-700 max-w-3xl leading-relaxed">
            When state utilities clear <strong>Evening Peak (18:00–22:00)</strong> short-term tenders at{' '}
            <strong className="text-amber-700">
              ₹{(activeProfile?.eveningPeakBenchmarkInr || 18.5).toFixed(2)}/kWh
            </strong>
            , long-term <strong>Solar + Wind + BESS Open Access PPAs (₹3.80–₹5.50/kWh)</strong> on Electricity Bazaar unlock massive tariff stability and peak-shaving arbitrage.
          </p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0 text-xs">
          <div className="bg-white border border-teal-200 rounded-xl px-3 py-2 text-center">
            <div className="text-[10px] text-slate-400 uppercase font-bold">EB RE + OA</div>
            <div className="font-extrabold text-teal-700">₹3.80–5.50</div>
          </div>
          <div className="bg-white border border-amber-200 rounded-xl px-3 py-2 text-center">
            <div className="text-[10px] text-slate-400 uppercase font-bold">Evening Peak</div>
            <div className="font-extrabold text-amber-700">
              ₹{(activeProfile?.eveningPeakBenchmarkInr || 18.5).toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* 2 SVG Trend Charts */}
      {chartRecords.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Chart 1: Clearing Price & Min-Max Range */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-navy-900 brand-font flex items-center space-x-1.5">
                  <BarChart3 className="w-4 h-4 text-teal-600" />
                  <span>Clearing Price &amp; Accepted Offer Range (₹/kWh)</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  Dots show weighted average; vertical bars show min–max accepted offers. × = zero allotment.
                </p>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 560 220" className="w-full h-52">
                {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
                  const y = 180 - frac * 150;
                  const val = Math.round(maxChartPrice * frac);
                  return (
                    <g key={idx}>
                      <line x1="42" y1={y} x2="545" y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                      <text x="36" y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                        ₹{val}
                      </text>
                    </g>
                  );
                })}

                {chartRecords.map((r, i) => {
                  const step = chartRecords.length > 1 ? 470 / (chartRecords.length - 1) : 0;
                  const x = chartRecords.length === 1 ? 290 : 60 + i * step;
                  const toY = (v: number) => 180 - (v / maxChartPrice) * 150;

                  return (
                    <g key={r.id}>
                      {r.avgPriceInr === null ? (
                        <text x={x} y="176" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#ef4444">
                          ×
                        </text>
                      ) : (
                        <>
                          {r.minPriceInr !== null && r.maxPriceInr !== null && (
                            <line
                              x1={x}
                              y1={toY(r.maxPriceInr)}
                              x2={x}
                              y2={toY(r.minPriceInr)}
                              stroke="#0f766e"
                              strokeWidth="3"
                              strokeLinecap="round"
                              opacity="0.45"
                            />
                          )}
                          <circle cx={x} cy={toY(r.avgPriceInr)} r="4.5" fill="#0d9488" stroke="#ffffff" strokeWidth="1.5" />
                          <text x={x} y={toY(r.avgPriceInr) - 8} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0f172a">
                            {r.avgPriceInr.toFixed(1)}
                          </text>
                        </>
                      )}
                      <text x={x} y="198" textAnchor="middle" fontSize="8.5" fill="#64748b">
                        {r.state === selectedState ? r.auctionDate.slice(2, 7) : r.state.slice(0, 6)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Chart 2: Asked vs Allotted MW */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-navy-900 brand-font flex items-center space-x-1.5">
                  <Zap className="w-4 h-4 text-navy-900" />
                  <span>Asked vs. Allotted Quantum (MW)</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  Slate = MW asked; Teal = MW allotted in each reverse-auction request.
                </p>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-bold text-slate-600">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 inline-block"></span> Asked
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-teal-600 inline-block"></span> Allotted
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 560 220" className="w-full h-52">
                {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
                  const y = 180 - frac * 150;
                  const val = Math.round(maxChartMw * frac);
                  return (
                    <g key={idx}>
                      <line x1="48" y1={y} x2="545" y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                      <text x="42" y={y + 4} textAnchor="end" fontSize="9.5" fill="#64748b">
                        {val}
                      </text>
                    </g>
                  );
                })}

                {chartRecords.map((r, i) => {
                  const slotWidth = 475 / Math.max(1, chartRecords.length);
                  const barW = Math.min(18, Math.max(6, slotWidth * 0.36));
                  const cx = 62 + i * slotWidth + slotWidth / 2;
                  const askedH = (r.askedMw / maxChartMw) * 150;
                  const allotH = (r.allottedMw / maxChartMw) * 150;

                  return (
                    <g key={r.id}>
                      <rect x={cx - barW - 1} y={180 - askedH} width={barW} height={askedH} rx="2" fill="#cbd5e1" />
                      <rect x={cx + 1} y={180 - allotH} width={barW} height={allotH} rx="2" fill="#0d9488" />
                      <text x={cx} y="198" textAnchor="middle" fontSize="8.5" fill="#64748b">
                        {r.state === selectedState ? r.auctionDate.slice(2, 7) : r.state.slice(0, 6)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* All-States Summary Grid when viewing All India */}
      {selectedState === 'ALL' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-navy-900 brand-font flex items-center space-x-1.5">
                <MapPin className="w-4 h-4 text-teal-600" />
                <span>All India State &amp; UT Benchmark Comparison ({statesInRegion.length} States/UTs)</span>
              </h3>
              <p className="text-[11px] text-slate-500">
                Click any State or UT row to drill into its slot-wise charts and auction history.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">State / UT</th>
                  <th className="px-4 py-3">Region</th>
                  <th className="px-4 py-3">Key Utility / Buyer</th>
                  <th className="px-4 py-3 text-right">Latest Asked</th>
                  <th className="px-4 py-3 text-right">Evening Peak ₹/kWh</th>
                  <th className="px-4 py-3 text-right">RTC ₹/kWh</th>
                  <th className="px-4 py-3">Data Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...statesInRegion]
                  .sort((a, b) => b.eveningPeakBenchmarkInr - a.eveningPeakBenchmarkInr)
                  .map(s => (
                    <tr
                      key={s.code}
                      onClick={() => {
                        setSelectedState(s.state);
                        setShowAllRows(false);
                      }}
                      className="hover:bg-teal-50/60 cursor-pointer transition"
                    >
                      <td className="px-4 py-2.5 font-bold text-navy-900 flex items-center space-x-1.5">
                        <span>{s.state}</span>
                        <ArrowUpRight className="w-3 h-3 text-teal-600" />
                      </td>
                      <td className="px-4 py-2.5 text-slate-500">{s.region}</td>
                      <td className="px-4 py-2.5 text-slate-700">{s.utilityName}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-700">{s.latestAskedMw} MW</td>
                      <td className="px-4 py-2.5 text-right font-bold text-amber-700">₹{s.eveningPeakBenchmarkInr.toFixed(2)}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-teal-700">₹{s.rtcBenchmarkInr.toFixed(2)}</td>
                      <td className="px-4 py-2.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          s.dataTag === 'MSTC_OBSERVED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {s.dataTag === 'MSTC_OBSERVED' ? 'MSTC Observed' : 'Indicative'}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detailed Auction History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-navy-900 brand-font">
              Every Tracked Reverse-Auction Request
            </h3>
            <p className="text-[11px] text-slate-500">
              Sorted newest first • Prices interpreted as ₹/kWh (ex-delivery interface)
            </p>
          </div>
          {filteredRecords.length > 24 && (
            <button
              onClick={() => setShowAllRows(!showAllRows)}
              className="text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-1.5 rounded-lg transition"
            >
              {showAllRows ? 'Show Top 24' : `Show All ${filteredRecords.length}`}
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Auction</th>
                <th className="px-4 py-3">State / Utility</th>
                <th className="px-4 py-3">Slot &amp; Delivery</th>
                <th className="px-4 py-3 text-right">Asked, MW</th>
                <th className="px-4 py-3 text-right">Allotted, MW</th>
                <th className="px-4 py-3 text-right">Share</th>
                <th className="px-4 py-3 text-right">Avg ₹/kWh</th>
                <th className="px-4 py-3 text-right">Range ₹/kWh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    No auction records match the current filters.
                  </td>
                </tr>
              ) : (
                displayedRecords.map(r => {
                  const sharePct = r.askedMw > 0 ? Math.round((r.allottedMw / r.askedMw) * 100) : 0;
                  return (
                    <tr key={r.id} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-bold text-navy-900">{r.auctionDate}</div>
                        <div className="text-[10px] font-mono text-slate-400">{r.tenderId}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-800">{r.state}</div>
                        <div className="text-[10px] text-slate-500">{r.utilityName}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded mb-0.5 ${
                          r.slot === 'EVENING_PEAK'
                            ? 'bg-amber-100 text-amber-800'
                            : r.slot === 'ROUND_THE_CLOCK'
                            ? 'bg-teal-100 text-teal-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {SLOT_LABELS[r.slot]}
                        </span>
                        <div className="text-[11px] text-slate-600">{r.deliveryPeriod}</div>
                        <div className="text-[10px] text-slate-400">{r.dailyHours}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-700">
                        {r.askedMw.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-teal-700">
                        {r.allottedMw.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-700">
                        {sharePct}%
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-navy-900">
                        {r.avgPriceInr !== null ? (
                          <span className={r.avgPriceInr >= 18 ? 'text-amber-700' : 'text-navy-900'}>
                            ₹{r.avgPriceInr.toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-red-500 font-semibold">No allotment</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[11px] text-slate-600 whitespace-nowrap">
                        {r.minPriceInr !== null && r.maxPriceInr !== null
                          ? `₹${r.minPriceInr.toFixed(2)}–${r.maxPriceInr.toFixed(2)}`
                          : '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upcoming MSTC DEEP Auctions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-navy-900 brand-font flex items-center space-x-1.5">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>Upcoming MSTC DEEP Reverse Auctions</span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Scheduled short-term procurement windows across Indian state utilities (IST).
            </p>
          </div>
          <a
            href="https://www.mstcecommerce.com/auctionhome/ppa/index.jsp"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-navy-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg flex items-center space-x-1 transition"
          >
            <span>Open MSTC DEEP Portal</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {UPCOMING_DEEP_AUCTIONS.map(up => (
            <div
              key={up.id}
              className="rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3 hover:border-teal-400 transition"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                  <span className="font-bold bg-teal-50 text-teal-800 px-1.5 py-0.5 rounded border border-teal-200">
                    {up.state}
                  </span>
                  <span className="font-mono text-slate-400 font-bold">{up.tenderId}</span>
                </div>
                <div className="text-xs font-bold text-navy-900">
                  {up.utilityName} — {up.quantumMw} MW ({SLOT_LABELS[up.slot]})
                </div>
                <div className="text-[11px] text-slate-500">
                  {up.deliveryWindow} • <strong className="text-slate-700">{up.auctionDateIst}</strong>
                </div>
              </div>
              <a
                href={up.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-700 hover:text-teal-900 p-2 rounded-lg hover:bg-teal-50 transition flex-shrink-0"
                title="View on MSTC DEEP"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Methodology & Transparency Footer */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 flex items-start space-x-3 text-[11px] text-slate-600 leading-relaxed">
        <Info className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div>
            <strong className="text-slate-800">About these figures &amp; methodology:</strong> Short-term reverse auction benchmarks are structured after the Ministry of Power&apos;s{' '}
            <a
              href="https://www.mstcecommerce.com/auctionhome/ppa/index.jsp"
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-700 font-semibold hover:underline"
            >
              MSTC DEEP e-bidding portal
            </a>
            . Tamil Nadu records marked <CheckCircle2 className="w-3 h-3 text-emerald-600 inline -mt-0.5" /> <strong>MSTC Observed</strong> reflect verified public auction outcomes (including Dec 2026 &amp; Oct 2026 evening peak clearings). Figures for other States/UTs are currently provided as indicative regional benchmarks covering all 28 States and 8 Union Territories until automated live MSTC feed ingestion is enabled on the backend.
          </div>
          <div className="text-slate-500">
            Note: Allotment in an MSTC reverse auction does not guarantee final PPA execution or physical power delivery. Seller identities are not published publicly by MSTC.
          </div>
        </div>
      </div>
    </div>
  );
};
