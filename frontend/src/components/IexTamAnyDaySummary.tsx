import React, { useMemo, useState } from 'react';
import {
  Zap,
  ExternalLink,
  Search,
  CheckCircle2,
  Leaf,
  Flame,
  Building2,
  ChevronDown,
  ChevronUp,
  Info,
  BarChart3,
} from 'lucide-react';
import {
  IEX_TAM_ANYDAY_2026_RECORDS,
  IEX_TAM_TYPE_LABELS,
  IexTamAuctionType,
} from '../data/iexTamAnyDayData';

type TypeFilter = 'ALL' | IexTamAuctionType;
type AllocFilter = 'ALL' | 'ALLOCATED' | 'UNALLOCATED';

export const IexTamAnyDaySummary: React.FC = () => {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [allocFilter, setAllocFilter] = useState<AllocFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string | null>('115122600004');

  const uniqueStates = useMemo(() => {
    return Array.from(new Set(IEX_TAM_ANYDAY_2026_RECORDS.map(r => r.state))).sort();
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return IEX_TAM_ANYDAY_2026_RECORDS.filter(r => {
      if (typeFilter !== 'ALL' && r.auctionType !== typeFilter) return false;
      if (stateFilter !== 'ALL' && r.state !== stateFilter) return false;
      if (allocFilter === 'ALLOCATED' && r.allocatedQuantity === null) return false;
      if (allocFilter === 'UNALLOCATED' && r.allocatedQuantity !== null) return false;
      if (q) {
        return (
          r.auctionId.toLowerCase().includes(q) ||
          r.buyer.toLowerCase().includes(q) ||
          r.state.toLowerCase().includes(q) ||
          r.deliveryDates.toLowerCase().includes(q) ||
          r.deliveryPeriod.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [typeFilter, stateFilter, allocFilter, searchQuery]);

  // Overall Purchase KPIs
  const kpis = useMemo(() => {
    const mwRecords = filtered.filter(r => r.unit === 'MW');
    const mwhRecords = filtered.filter(r => r.unit === 'MWh');
    const totalReqMw = mwRecords.reduce((acc, r) => acc + r.quantity, 0);
    const totalReqMwh = mwhRecords.reduce((acc, r) => acc + r.quantity, 0);
    const allocatedRecords = filtered.filter(r => r.allocatedQuantity !== null);
    const totalAllocatedMw = allocatedRecords
      .filter(r => r.unit === 'MW')
      .reduce((acc, r) => acc + (r.allocatedQuantity || 0), 0);

    const prices = filtered.map(r => r.l1PriceInr);
    const minL1 = prices.length ? Math.min(...prices) : null;
    const maxL1 = prices.length ? Math.max(...prices) : null;

    return {
      totalAuctions: filtered.length,
      allocatedCount: allocatedRecords.length,
      totalReqMw,
      totalReqMwh,
      totalAllocatedMw,
      minL1,
      maxL1,
    };
  }, [filtered]);

  // Segment Averages (across full 2026 sample)
  const segments = useMemo(() => {
    const calc = (type: IexTamAuctionType) => {
      const list = IEX_TAM_ANYDAY_2026_RECORDS.filter(r => r.auctionType === type);
      const avgL1 = list.length
        ? list.reduce((a, b) => a + b.l1PriceInr, 0) / list.length
        : 0;
      const totalMw = list.filter(r => r.unit === 'MW').reduce((a, b) => a + b.quantity, 0);
      const totalMwh = list.filter(r => r.unit === 'MWh').reduce((a, b) => a + b.quantity, 0);
      return { count: list.length, avgL1, totalMw, totalMwh };
    };
    return {
      GREEN: calc('GREEN'),
      REGULAR: calc('REGULAR'),
      HIGH_PRICE: calc('HIGH_PRICE'),
    };
  }, []);

  // Buyer-level Purchase Summary
  const buyerSummary = useMemo(() => {
    const map = new Map<
      string,
      {
        buyer: string;
        state: string;
        auctions: number;
        reqMw: number;
        reqMwh: number;
        allocMw: number;
        minL1: number;
        maxL1: number;
        sumL1: number;
      }
    >();

    for (const r of filtered) {
      const key = `${r.buyer}|${r.state}`;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          buyer: r.buyer,
          state: r.state,
          auctions: 1,
          reqMw: r.unit === 'MW' ? r.quantity : 0,
          reqMwh: r.unit === 'MWh' ? r.quantity : 0,
          allocMw: r.unit === 'MW' ? r.allocatedQuantity || 0 : 0,
          minL1: r.l1PriceInr,
          maxL1: r.l1PriceInr,
          sumL1: r.l1PriceInr,
        });
      } else {
        existing.auctions += 1;
        if (r.unit === 'MW') existing.reqMw += r.quantity;
        if (r.unit === 'MWh') existing.reqMwh += r.quantity;
        if (r.unit === 'MW') existing.allocMw += r.allocatedQuantity || 0;
        existing.minL1 = Math.min(existing.minL1, r.l1PriceInr);
        existing.maxL1 = Math.max(existing.maxL1, r.l1PriceInr);
        existing.sumL1 += r.l1PriceInr;
      }
    }

    return Array.from(map.values()).sort((a, b) => b.reqMw - a.reqMw || b.reqMwh - a.reqMwh);
  }, [filtered]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-navy-900 via-slate-900 to-teal-950 rounded-2xl p-6 text-white border border-slate-800 shadow-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center space-x-2 text-[11px] font-bold uppercase tracking-wider text-teal-300">
            <Zap className="w-3.5 h-3.5" />
            <span>Indian Energy Exchange (IEX) — TAM Any Day(S)</span>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
            ✓ Verified 2026 IEX Result PDFs (Dec 14–30, 2026)
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold brand-font leading-tight">
          IEX TAM Any Day(S) Single Side Reverse Auction — 2026 Purchase Summary
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 max-w-4xl leading-relaxed">
          Consolidated purchase summary from official IEX <strong className="text-white">after allocation</strong> result PDFs covering Regular, High-Price, and Green RE reverse auctions initiated by state utilities and industrial buyers.
        </p>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tracked 2026 Auctions
          </div>
          <div className="text-2xl font-extrabold text-navy-900 mt-1 brand-font">
            {kpis.totalAuctions}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            <strong className="text-emerald-700">{kpis.allocatedCount}</strong> with confirmed allocation
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Total Buy Requisition
          </div>
          <div className="text-2xl font-extrabold text-navy-900 mt-1 brand-font">
            {kpis.totalReqMw.toLocaleString('en-IN')} <span className="text-xs font-semibold text-slate-500">MW</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {kpis.totalReqMwh > 0
              ? `+ ${kpis.totalReqMwh.toLocaleString('en-IN')} MWh (Green RE)`
              : 'Across Regular & High-Price RA'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-teal-200 p-5 shadow-sm bg-gradient-to-br from-white to-teal-50/60">
          <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
            Confirmed Allocated Qty
          </div>
          <div className="text-2xl font-extrabold text-teal-700 mt-1 brand-font">
            {kpis.totalAllocatedMw.toLocaleString('en-IN')} <span className="text-xs font-semibold text-teal-600">MW</span>
          </div>
          <div className="text-[11px] text-teal-800/80 mt-1">
            {kpis.totalReqMw > 0
              ? `${Math.round((kpis.totalAllocatedMw / kpis.totalReqMw) * 100)}% of filtered MW requisition`
              : 'GUVNL • HPSEBL • JKPCL'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-sm bg-gradient-to-br from-white to-amber-50/50">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
            L1 Price Band (₹/kWh)
          </div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1 brand-font">
            {kpis.minL1 !== null && kpis.maxL1 !== null
              ? `₹${kpis.minL1.toFixed(2)}–₹${kpis.maxL1.toFixed(2)}`
              : '—'}
          </div>
          <div className="text-[11px] text-amber-800/80 mt-1">
            Green RE lowest vs. High-Price peak
          </div>
        </div>
      </div>

      {/* Segment Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => setTypeFilter(typeFilter === 'GREEN' ? 'ALL' : 'GREEN')}
          className={`text-left rounded-2xl border p-4 transition flex items-center justify-between ${
            typeFilter === 'GREEN'
              ? 'bg-emerald-50 border-emerald-500 shadow-sm'
              : 'bg-white border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div className="space-y-0.5">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-700">
              <Leaf className="w-4 h-4" />
              <span>Green RE Reverse Auction</span>
            </div>
            <div className="text-[11px] text-slate-500">
              {segments.GREEN.count} auction • {segments.GREEN.totalMwh} MWh req.
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase font-bold text-slate-400">Avg L1</div>
            <div className="text-lg font-extrabold text-emerald-700">₹{segments.GREEN.avgL1.toFixed(2)}</div>
          </div>
        </button>

        <button
          onClick={() => setTypeFilter(typeFilter === 'REGULAR' ? 'ALL' : 'REGULAR')}
          className={`text-left rounded-2xl border p-4 transition flex items-center justify-between ${
            typeFilter === 'REGULAR'
              ? 'bg-teal-50 border-teal-500 shadow-sm'
              : 'bg-white border-slate-200 hover:border-teal-300'
          }`}
        >
          <div className="space-y-0.5">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-teal-700">
              <BarChart3 className="w-4 h-4" />
              <span>Regular Reverse Auction</span>
            </div>
            <div className="text-[11px] text-slate-500">
              {segments.REGULAR.count} auctions • {segments.REGULAR.totalMw.toLocaleString('en-IN')} MW req.
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase font-bold text-slate-400">Avg L1</div>
            <div className="text-lg font-extrabold text-teal-700">₹{segments.REGULAR.avgL1.toFixed(2)}</div>
          </div>
        </button>

        <button
          onClick={() => setTypeFilter(typeFilter === 'HIGH_PRICE' ? 'ALL' : 'HIGH_PRICE')}
          className={`text-left rounded-2xl border p-4 transition flex items-center justify-between ${
            typeFilter === 'HIGH_PRICE'
              ? 'bg-amber-50 border-amber-500 shadow-sm'
              : 'bg-white border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="space-y-0.5">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-700">
              <Flame className="w-4 h-4" />
              <span>High-Price Reverse Auction</span>
            </div>
            <div className="text-[11px] text-slate-500">
              {segments.HIGH_PRICE.count} auctions • {segments.HIGH_PRICE.totalMw.toLocaleString('en-IN')} MW req.
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase font-bold text-slate-400">Avg L1</div>
            <div className="text-lg font-extrabold text-amber-700">₹{segments.HIGH_PRICE.avgL1.toFixed(2)}</div>
          </div>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
        <div className="flex-1 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search Auction ID, buyer (TANGEDCO, GUVNL, Tata Steel...), or delivery window..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
        </div>

        <select
          value={stateFilter}
          onChange={e => setStateFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-navy-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
        >
          <option value="ALL">All States ({uniqueStates.length})</option>
          {uniqueStates.map(st => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>

        <div className="flex items-center gap-1.5">
          {(['ALL', 'ALLOCATED', 'UNALLOCATED'] as AllocFilter[]).map(mode => (
            <button
              key={mode}
              onClick={() => setAllocFilter(mode)}
              className={`px-3 py-2 rounded-xl text-[11px] font-bold border transition ${
                allocFilter === mode
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {mode === 'ALL' ? 'All Status' : mode === 'ALLOCATED' ? 'Allocated Only' : 'NA / Pending'}
            </button>
          ))}
        </div>
      </div>

      {/* Buyer-Level Purchase Summary Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100">
          <h3 className="text-sm font-bold text-navy-900 brand-font flex items-center space-x-1.5">
            <Building2 className="w-4 h-4 text-teal-600" />
            <span>Summarized Purchase by Buyer / Utility</span>
          </h3>
          <p className="text-[11px] text-slate-500">
            Aggregated buy requisitions, confirmed allocations, and L1 discovered price range per utility.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Buyer / Utility</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3 text-right">Auctions</th>
                <th className="px-4 py-3 text-right">Total Req.</th>
                <th className="px-4 py-3 text-right">Allocated</th>
                <th className="px-4 py-3 text-right">Avg L1 ₹/kWh</th>
                <th className="px-4 py-3 text-right">L1 Range ₹/kWh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {buyerSummary.map(row => (
                <tr key={`${row.buyer}-${row.state}`} className="hover:bg-slate-50 transition">
                  <td className="px-4 py-2.5 font-bold text-navy-900">{row.buyer}</td>
                  <td className="px-4 py-2.5 text-slate-600">{row.state}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-700">{row.auctions}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-800">
                    {row.reqMw > 0 ? `${row.reqMw.toLocaleString('en-IN')} MW` : `${row.reqMwh.toLocaleString('en-IN')} MWh`}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-bold text-teal-700">
                    {row.allocMw > 0 ? `${row.allocMw.toLocaleString('en-IN')} MW` : '—'}
                  </td>
                  <td className="px-4 py-2.5 text-right font-bold text-navy-900">
                    ₹{(row.sumL1 / row.auctions).toFixed(3)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-[11px] text-slate-600 whitespace-nowrap">
                    {row.minL1 === row.maxL1
                      ? `₹${row.minL1.toFixed(3)}`
                      : `₹${row.minL1.toFixed(3)}–₹${row.maxL1.toFixed(3)}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Auction-by-Auction Table with Expandable L1–L4 Ladder */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100">
          <h3 className="text-sm font-bold text-navy-900 brand-font">
            2026 Auction-by-Auction Results &amp; L1–L4 Bid Ladder
          </h3>
          <p className="text-[11px] text-slate-500">
            Click any row to inspect seller-level discovered prices (L1–L4) and offered quantities.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Auction ID &amp; Date</th>
                <th className="px-4 py-3">Segment</th>
                <th className="px-4 py-3">Buyer &amp; State</th>
                <th className="px-4 py-3">Delivery Window &amp; Slot</th>
                <th className="px-4 py-3 text-right">Req. Qty</th>
                <th className="px-4 py-3 text-right">Sellers</th>
                <th className="px-4 py-3 text-right">L1 ₹/kWh</th>
                <th className="px-4 py-3 text-right">Allocated</th>
                <th className="px-4 py-3 text-center">Bids</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(r => {
                const isOpen = expandedId === r.auctionId;
                return (
                  <React.Fragment key={r.auctionId}>
                    <tr
                      onClick={() => setExpandedId(isOpen ? null : r.auctionId)}
                      className="hover:bg-teal-50/40 cursor-pointer transition"
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-mono font-bold text-navy-900">{r.auctionId}</div>
                        <div className="text-[10px] text-slate-400">Alloc: {r.allocationDate}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          r.auctionType === 'GREEN'
                            ? 'bg-emerald-100 text-emerald-800'
                            : r.auctionType === 'HIGH_PRICE'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-teal-100 text-teal-800'
                        }`}>
                          {IEX_TAM_TYPE_LABELS[r.auctionType]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-800">{r.buyer}</div>
                        <div className="text-[10px] text-slate-500">{r.state}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-slate-700 font-medium">{r.deliveryDates}</div>
                        <div className="text-[10px] text-slate-500">{r.deliveryPeriod} ({r.deliveryDays} days)</div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-slate-800 whitespace-nowrap">
                        {r.quantity.toLocaleString('en-IN')} {r.unit}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-700">
                        {r.sellersParticipated}
                      </td>
                      <td className="px-4 py-3 text-right font-extrabold text-navy-900 whitespace-nowrap">
                        <span className={r.l1PriceInr >= 14 ? 'text-amber-700' : r.l1PriceInr <= 5 ? 'text-emerald-700' : 'text-navy-900'}>
                          ₹{r.l1PriceInr.toFixed(3)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {r.allocatedQuantity !== null && r.acceptedPriceInr !== null ? (
                          <div className="inline-flex flex-col items-end">
                            <span className="font-mono font-bold text-emerald-700 flex items-center space-x-1">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>{r.allocatedQuantity} {r.unit}</span>
                            </span>
                            <span className="text-[10px] text-emerald-600">@ ₹{r.acceptedPriceInr.toFixed(3)}</span>
                          </div>
                        ) : (
                          <span className="text-[11px] font-semibold text-slate-400">NA</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center text-slate-400">
                        {isOpen ? <ChevronUp className="w-4 h-4 inline" /> : <ChevronDown className="w-4 h-4 inline" />}
                      </td>
                    </tr>

                    {isOpen && (
                      <tr className="bg-slate-50/90">
                        <td colSpan={9} className="px-5 py-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px] text-slate-600">
                            <span>
                              <strong>Initiated:</strong> {r.initiatedDate} &bull; <strong>Auction:</strong> {r.auctionDate} &bull; <strong>Allocation:</strong> {r.allocationDate} &bull; <strong>Delivery Point:</strong> {r.deliveryPoint}
                            </span>
                            <span>Min Qty: <strong>{r.minQuantity} {r.unit}</strong></span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                            {r.priceLadder.map(l => (
                              <div key={l.rank} className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-teal-700">{l.rank}</span>
                                  <span className="font-extrabold text-navy-900">₹{l.priceInr.toFixed(3)}/kWh</span>
                                </div>
                                <div className="text-[10px] text-slate-500 mt-0.5">Offered: {l.quantities}</div>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Source Footer */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 flex items-start space-x-3 text-[11px] text-slate-600 leading-relaxed">
        <Info className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div>
            <strong className="text-slate-800">Official Source:</strong> Extracted from{' '}
            <a
              href="https://www.iexindia.com/tam-anyday?page=0&limit=10"
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-700 font-semibold hover:underline inline-flex items-center space-x-0.5"
            >
              <span>IEX TAM – Any Day(S) Single Side Reverse Auction</span>
              <ExternalLink className="w-3 h-3 ml-0.5" />
            </a>{' '}
            <code>after allocation</code> result PDFs published between <strong>14 Dec 2026 and 30 Dec 2026</strong> (19 auctions). All prices are in ₹/kWh at the Regional Periphery delivery point.
          </div>
          <div className="text-slate-500">
            Note: Where IEX PDFs display <code>NA</code> under allocation, no final buyer acceptance was published on the result sheet at extraction time. Full multi-month 2026 ingestion can be automated via backend scheduled PDF parsing.
          </div>
        </div>
      </div>
    </div>
  );
};
