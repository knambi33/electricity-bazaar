import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownUp,
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  Clock,
  Cpu,
  Filter,
  Flame,
  Layers,
  MapPin,
  Plus,
  ShieldCheck,
  Sliders,
  TrendingUp,
  X,
  Zap
} from "lucide-react";
import { api } from "../services/api";
import iex96BlocksRaw from "../services/iex96BlockData.json";
import { ALL_STATE_PROFILES } from "../data/shortTermAuctionsData";
import {
  BessHubBenchmark,
  BessOrderSide,
  BessProductType,
  BessTradeExecution,
  BessTradeOrder
} from "../types";

interface IexBlockPoint {
  block: number;
  time: string;
  avgDam: number;
  avgRtm: number;
}

const IEX_96_BLOCKS = iex96BlocksRaw as IexBlockPoint[];

interface BessTradingPageProps {
  setCurrentView: (view: string) => void;
}

const PRODUCT_LABELS: Record<BessProductType, string> = {
  PEAK_SHAVING: "Evening Peak Shaving",
  FDRE_RTC: "FDRE / RTC Firming",
  ARBITRAGE_BLOCK: "ToD Arbitrage Block",
  TOLLING_BAAS: "BaaS / Tolling",
  ANCILLARY_FCR: "Ancillary / FCR"
};

const INTERCONNECTION_LABELS: Record<BessTradeOrder["interconnectionType"], string> = {
  CTU_ISTS: "CTU / ISTS",
  STU_INTRA: "STU Intra-State",
  BTM_INDUSTRIAL: "Behind-the-Meter"
};

export const BessTradingPage: React.FC<BessTradingPageProps> = ({ setCurrentView }) => {
  const [activeTab, setActiveTab] = useState<"orderbook" | "simulator">("orderbook");
  const [orders, setOrders] = useState<BessTradeOrder[]>([]);
  const [hubs, setHubs] = useState<BessHubBenchmark[]>([]);
  const [executions, setExecutions] = useState<BessTradeExecution[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [sideFilter, setSideFilter] = useState<"ALL" | BessOrderSide>("ALL");
  const [productFilter, setProductFilter] = useState<"ALL" | BessProductType>("ALL");
  const [stateFilter, setStateFilter] = useState<string>("ALL");
  const [durationFilter, setDurationFilter] = useState<string>("ALL");

  // Trade Execution Modal
  const [selectedOrder, setSelectedOrder] = useState<BessTradeOrder | null>(null);
  const [tradeOrg, setTradeOrg] = useState("");
  const [tradeEmail, setTradeEmail] = useState("");
  const [tradeMw, setTradeMw] = useState<number>(10);
  const [tradePrice, setTradePrice] = useState<string>("");
  const [tradeNotes, setTradeNotes] = useState("");
  const [isSubmittingTrade, setIsSubmittingTrade] = useState(false);
  const [tradeBanner, setTradeBanner] = useState<string | null>(null);

  // Post Order Modal
  const [showPostModal, setShowPostModal] = useState(false);
  const [newSide, setNewSide] = useState<BessOrderSide>("OFFER");
  const [newProduct, setNewProduct] = useState<BessProductType>("PEAK_SHAVING");
  const [newTitle, setNewTitle] = useState("");
  const [newOrgName, setNewOrgName] = useState("");
  const [newState, setNewState] = useState("Tamil Nadu");
  const [newHub, setNewHub] = useState("Kayathar 230/110kV STU");
  const [newInterconnection, setNewInterconnection] =
    useState<BessTradeOrder["interconnectionType"]>("STU_INTRA");
  const [newPowerMw, setNewPowerMw] = useState<number>(20);
  const [newDurationHrs, setNewDurationHrs] = useState<number>(4);
  const [newMinLotMw, setNewMinLotMw] = useState<number>(5);
  const [newRtePct, setNewRtePct] = useState<number>(88);
  const [newDeliveryWindow, setNewDeliveryWindow] = useState("18:00–22:00 IST");
  const [newPricingMode, setNewPricingMode] = useState<"KWH" | "TOLLING">("KWH");
  const [newPriceValue, setNewPriceValue] = useState<number>(7.4);
  const [newTenureMonths, setNewTenureMonths] = useState<number>(60);
  const [isPostingOrder, setIsPostingOrder] = useState(false);

  // Arbitrage & 96-Block IEX Dispatch Simulator State (aligned with Power Trading Kit 2026)
  const [simPowerMw, setSimPowerMw] = useState<number>(50);
  const [simDurationHrs, setSimDurationHrs] = useState<number>(2);
  const [simRtePct, setSimRtePct] = useState<number>(86);
  const [simMarket, setSimMarket] = useState<"DAM" | "RTM">("DAM");
  const [simChargingAdder, setSimChargingAdder] = useState<number>(0.25);
  const [simExchangeFee, setSimExchangeFee] = useState<number>(0.02);
  const [simDegradationCost, setSimDegradationCost] = useState<number>(0.35);
  const [simOperatingDays, setSimOperatingDays] = useState<number>(350);
  const [simStaticChargeStart, setSimStaticChargeStart] = useState<number>(45); // 11:00
  const [simStaticDischargeStart, setSimStaticDischargeStart] = useState<number>(77); // 19:00
  const [simScheduleView, setSimScheduleView] = useState<"OPTIMAL" | "STATIC">("OPTIMAL");

  useEffect(() => {
    async function loadDesk() {
      setIsLoading(true);
      try {
        const [ordersData, hubsData] = await Promise.all([
          api.getBessOrders(),
          api.getBessHubs()
        ]);
        setOrders(ordersData);
        setHubs(hubsData);
      } catch (err) {
        console.error("Failed to load BESS trading desk", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDesk();
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      if (sideFilter !== "ALL" && order.side !== sideFilter) return false;
      if (productFilter !== "ALL" && order.productType !== productFilter) return false;
      if (stateFilter !== "ALL" && order.state !== stateFilter) return false;
      if (durationFilter !== "ALL" && String(order.durationHours) !== durationFilter) return false;
      return true;
    });
  }, [orders, sideFilter, productFilter, stateFilter, durationFilter]);

  const kpis = useMemo(() => {
    const totalMw = orders.reduce((acc, o) => acc + o.powerMw, 0);
    const totalMwh = orders.reduce((acc, o) => acc + o.energyMwh, 0);
    const maxSpread = hubs.reduce((max, h) => Math.max(max, h.grossSpreadInrKwh), 0);
    const avgTolling =
      hubs.length > 0
        ? Math.round(hubs.reduce((acc, h) => acc + h.avgTollingInrKwMonth, 0) / hubs.length)
        : 890;
    return { totalMw, totalMwh, maxSpread, avgTolling };
  }, [orders, hubs]);

  // 96-Block Merchant BESS Arbitrage Model (Static ToD vs Optimal 96-Block Dispatch)
  const simMetrics = useMemo(() => {
    const rte = simRtePct / 100;
    const blocksPerCycle = Math.min(24, Math.max(1, Math.round(simDurationHrs * 4)));
    const kwhPerBlock = simPowerMw * 1000 * 0.25; // 15-min block energy

    const prices = IEX_96_BLOCKS.map(b => ({
      ...b,
      price: simMarket === "DAM" ? b.avgDam : b.avgRtm
    }));

    // 1. Static schedule
    const staticChargeSet = new Set<number>();
    const staticDischargeSet = new Set<number>();
    let staticChargeCost = 0;
    let staticDischargeRev = 0;

    for (let i = 0; i < blocksPerCycle; i++) {
      const cBlk = ((simStaticChargeStart - 1 + i) % 96) + 1;
      const dBlk = ((simStaticDischargeStart - 1 + i) % 96) + 1;
      staticChargeSet.add(cBlk);
      staticDischargeSet.add(dBlk);

      const cPrice = prices[cBlk - 1]?.price ?? 0;
      const dPrice = prices[dBlk - 1]?.price ?? 0;

      staticChargeCost += (cPrice + simChargingAdder + simExchangeFee) * kwhPerBlock;
      staticDischargeRev += (dPrice - simExchangeFee - simDegradationCost) * kwhPerBlock * rte;
    }
    const staticDailyNetInr = staticDischargeRev - staticChargeCost;
    const staticAnnualLakhs = (staticDailyNetInr * simOperatingDays) / 100_000;

    // 2. Optimal 96-block dispatch: pair k-th cheapest with k-th dearest if profitable
    const sortedAsc = [...prices].sort((a, b) => a.price - b.price);
    const sortedDesc = [...prices].sort((a, b) => b.price - a.price);
    const optChargeSet = new Set<number>();
    const optDischargeSet = new Set<number>();
    let optDailyNetInr = 0;

    for (let k = 0; k < blocksPerCycle; k++) {
      const cheap = sortedAsc[k];
      const dear = sortedDesc[k];
      if (!cheap || !dear || cheap.block === dear.block) break;

      const unitRev = rte * (dear.price - simExchangeFee - simDegradationCost);
      const unitCost = cheap.price + simChargingAdder + simExchangeFee;
      if (unitRev > unitCost) {
        optChargeSet.add(cheap.block);
        optDischargeSet.add(dear.block);
        optDailyNetInr += (unitRev - unitCost) * kwhPerBlock;
      }
    }

    const optAnnualLakhs = (optDailyNetInr * simOperatingDays) / 100_000;
    const upliftAnnualLakhs = Math.max(0, optAnnualLakhs - staticAnnualLakhs);
    const upliftPerMwLakhs = simPowerMw > 0 ? upliftAnnualLakhs / simPowerMw : 0;

    // Spread & Swing metrics (Evening 18:00-22:00 = blocks 73..88, Midday 10:00-16:00 = blocks 41..64)
    const middayAvg =
      prices.slice(40, 64).reduce((s, p) => s + p.price, 0) / 24;
    const eveningAvg =
      prices.slice(72, 88).reduce((s, p) => s + p.price, 0) / 16;
    const spreadInrKwh = eveningAvg - middayAvg;
    const minPrice = Math.min(...prices.map(p => p.price));
    const maxPrice = Math.max(...prices.map(p => p.price));
    const dailySwingInrKwh = maxPrice - minPrice;

    const activeChargeSet = simScheduleView === "OPTIMAL" ? optChargeSet : staticChargeSet;
    const activeDischargeSet = simScheduleView === "OPTIMAL" ? optDischargeSet : staticDischargeSet;

    return {
      energyMwh: simPowerMw * simDurationHrs,
      blocksPerCycle,
      prices,
      maxPrice,
      staticAnnualLakhs,
      optAnnualLakhs,
      upliftAnnualLakhs,
      upliftPerMwLakhs,
      spreadInrKwh,
      dailySwingInrKwh,
      activeChargeSet,
      activeDischargeSet
    };
  }, [
    simPowerMw,
    simDurationHrs,
    simRtePct,
    simMarket,
    simChargingAdder,
    simExchangeFee,
    simDegradationCost,
    simOperatingDays,
    simStaticChargeStart,
    simStaticDischargeStart,
    simScheduleView
  ]);

  const handleOpenTradeModal = (order: BessTradeOrder) => {
    setSelectedOrder(order);
    setTradeMw(Math.min(order.powerMw, Math.max(order.minLotMw, 10)));
    setTradePrice(order.priceInrPerKwh ? order.priceInrPerKwh.toFixed(2) : "");
    setTradeNotes("");
  };

  const handleSubmitTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setIsSubmittingTrade(true);
    try {
      const requestedMwh = tradeMw * selectedOrder.durationHours;
      const result = await api.executeBessTrade({
        orderId: selectedOrder.id,
        orderCode: selectedOrder.orderCode,
        counterpartyOrg: tradeOrg,
        contactEmail: tradeEmail,
        requestedMw: tradeMw,
        requestedMwh,
        bidPriceInrPerKwh: tradePrice ? parseFloat(tradePrice) : null,
        notes: tradeNotes
      });
      setExecutions(prev => [result, ...prev]);
      setTradeBanner(
        `Trade ticket ${result.executionCode} submitted for ${selectedOrder.orderCode} (${tradeMw} MW / ${requestedMwh} MWh).`
      );
      setSelectedOrder(null);
    } finally {
      setIsSubmittingTrade(false);
    }
  };

  const handlePostOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPostingOrder(true);
    try {
      const created = await api.createBessOrder({
        side: newSide,
        productType: newProduct,
        title: newTitle,
        counterpartyName: newOrgName,
        verificationStatus: "SUBMITTED_FOR_VERIFICATION",
        state: newState,
        substationHub: newHub,
        interconnectionType: newInterconnection,
        powerMw: newPowerMw,
        energyMwh: newPowerMw * newDurationHrs,
        durationHours: newDurationHrs,
        minLotMw: newMinLotMw,
        rtePct: newRtePct,
        deliveryWindow: newDeliveryWindow,
        priceInrPerKwh: newPricingMode === "KWH" ? newPriceValue : null,
        tollingFeeInrPerKwMonth: newPricingMode === "TOLLING" ? newPriceValue : null,
        tenureMonths: newTenureMonths,
        chemistry: "LFP_LIQUID_COOLED"
      });
      setOrders(prev => [created, ...prev]);
      setTradeBanner(`Posted ${created.side} ${created.orderCode} (${created.powerMw} MW / ${created.energyMwh} MWh) to the live book.`);
      setShowPostModal(false);
      setNewTitle("");
    } finally {
      setIsPostingOrder(false);
    }
  };

  // Helper for block number to IST time label

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Hero Banner */}
      <section className="bg-navy-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300 text-xs font-bold uppercase tracking-wider">
                <Activity className="w-3.5 h-3.5 animate-pulse" />
                <span>Live Grid Flexibility & BESS Exchange</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight brand-font">
                BESS Trading Desk
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Trade grid-scale Battery Energy Storage capacity blocks, evening peak-shaving power, FDRE/RTC firming, and BaaS tolling contracts across CTU/ISTS & State STU hubs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowPostModal(true)}
                className="bg-teal-500 hover:bg-teal-400 text-navy-900 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm flex items-center space-x-2 shadow-lg shadow-teal-500/20 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Post BESS Offer / Bid</span>
              </button>
              <button
                onClick={() => setCurrentView("storage")}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center space-x-2 transition"
              >
                <BatteryCharging className="w-4 h-4 text-teal-400" />
                <span>Asset Directory (BESS/PSP)</span>
              </button>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-navy-800/80 border border-slate-700/80 rounded-2xl p-4">
              <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block">
                Active Order Book Liquidity
              </span>
              <div className="mt-1 flex items-baseline space-x-2">
                <span className="text-2xl font-extrabold text-white">{kpis.totalMw} MW</span>
                <span className="text-xs font-bold text-teal-400">/ {kpis.totalMwh} MWh</span>
              </div>
            </div>
            <div className="bg-navy-800/80 border border-slate-700/80 rounded-2xl p-4">
              <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block">
                Peak ToD Arbitrage Spread
              </span>
              <div className="mt-1 flex items-baseline space-x-2">
                <span className="text-2xl font-extrabold text-emerald-400">
                  ₹{kpis.maxSpread.toFixed(2)}
                </span>
                <span className="text-xs text-slate-400">/ kWh gross</span>
              </div>
            </div>
            <div className="bg-navy-800/80 border border-slate-700/80 rounded-2xl p-4">
              <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block">
                Avg BaaS Tolling Benchmark
              </span>
              <div className="mt-1 flex items-baseline space-x-2">
                <span className="text-2xl font-extrabold text-amber-300">₹{kpis.avgTolling}</span>
                <span className="text-xs text-slate-400">/ kW-month</span>
              </div>
            </div>
            <div className="bg-navy-800/80 border border-slate-700/80 rounded-2xl p-4">
              <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block">
                Active Regional Hubs
              </span>
              <div className="mt-1 flex items-baseline space-x-2">
                <span className="text-2xl font-extrabold text-white">{hubs.length} Hubs</span>
                <span className="text-xs text-teal-400">TN • TG • MH • GJ • RJ</span>
              </div>
            </div>
          </div>

          {/* Evening Peak MSTC DEEP Benchmark Callout */}
          {(() => {
            const targetState = stateFilter === "ALL" ? "Tamil Nadu" : stateFilter;
            const profile =
              ALL_STATE_PROFILES.find(p => p.state.toLowerCase() === targetState.toLowerCase()) ||
              ALL_STATE_PROFILES[0];
            const solarChargeRef = 3.5;
            const peakDischarge = profile.eveningPeakBenchmarkInr;
            const grossSpread = Math.max(0, peakDischarge - solarChargeRef);
            return (
              <div className="bg-gradient-to-r from-amber-500/15 via-slate-800/90 to-teal-500/15 border border-amber-400/30 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    <Flame className="w-3.5 h-3.5" />
                    <span>Why Evening Peak Matters — {profile.state} ({profile.utilityName})</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded border ${
                      profile.dataTag === "MSTC_OBSERVED"
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                        : "bg-slate-700/80 text-slate-300 border-slate-600"
                    }`}>
                      {profile.dataTag === "MSTC_OBSERVED" ? "MSTC Observed" : "Indicative"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                    Short-term evening peak (18:00–22:00 IST) clears near{" "}
                    <strong className="text-amber-300">₹{peakDischarge.toFixed(2)}/kWh</strong> vs.{" "}
                    <strong className="text-teal-300">~₹{solarChargeRef.toFixed(2)}/kWh</strong> daytime solar charging — creating a{" "}
                    <strong className="text-emerald-300">+₹{grossSpread.toFixed(2)}/kWh</strong> gross shift opportunity for 2h/4h BESS.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
                  <div className="bg-navy-900/90 border border-amber-400/30 rounded-xl px-3 py-2 text-center">
                    <span className="text-[9px] uppercase font-bold text-slate-400 block">Evening Peak</span>
                    <span className="text-sm font-extrabold text-amber-300">₹{peakDischarge.toFixed(2)}/u</span>
                  </div>
                  <div className="bg-navy-900/90 border border-emerald-400/30 rounded-xl px-3 py-2 text-center">
                    <span className="text-[9px] uppercase font-bold text-slate-400 block">Solar → Peak</span>
                    <span className="text-sm font-extrabold text-emerald-400">+₹{grossSpread.toFixed(2)}/u</span>
                  </div>
                  <button
                    onClick={() => setCurrentView("tenders")}
                    className="bg-amber-400 hover:bg-amber-300 text-navy-900 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 transition"
                  >
                    <span>36-State Auction Tracker</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Hub Benchmark Ticker */}
          {hubs.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
              {hubs.map(hub => {
                const isSelected = stateFilter === hub.state;
                return (
                  <button
                    key={hub.state}
                    onClick={() => {
                      setStateFilter(isSelected ? "ALL" : hub.state);
                      setActiveTab("orderbook");
                    }}
                    className={`text-left p-3 rounded-xl border transition ${
                      isSelected
                        ? "bg-teal-500/20 border-teal-400 shadow-md"
                        : "bg-slate-900/60 border-slate-800 hover:border-slate-600"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center space-x-1">
                        <MapPin className="w-3 h-3 text-teal-400" />
                        <span>{hub.state}</span>
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400 font-bold">
                        +₹{hub.grossSpreadInrKwh.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{hub.hubName}</p>
                    <div className="mt-2 flex justify-between text-[10px] text-slate-300">
                      <span>Solar: ₹{hub.offPeakSolarInrKwh.toFixed(2)}</span>
                      <span>Peak: ₹{hub.eveningPeakInrKwh.toFixed(2)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {tradeBanner && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-xl flex items-center justify-between text-xs font-semibold">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{tradeBanner}</span>
            </div>
            <button onClick={() => setTradeBanner(null)} className="text-emerald-700 hover:text-emerald-900">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Workspace Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab("orderbook")}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
                activeTab === "orderbook"
                  ? "bg-navy-900 text-teal-300 shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              <ArrowDownUp className="w-4 h-4" />
              <span>Live BESS Order Book ({filteredOrders.length})</span>
            </button>
            <button
              onClick={() => setActiveTab("simulator")}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
                activeTab === "simulator"
                  ? "bg-navy-900 text-teal-300 shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Arbitrage & Dispatch Simulator</span>
            </button>
          </div>

          {activeTab === "orderbook" && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sideFilter}
                onChange={e => setSideFilter(e.target.value as any)}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold text-slate-700"
              >
                <option value="ALL">All Sides (Bids & Offers)</option>
                <option value="OFFER">Sell Offers (Capacity)</option>
                <option value="BID">Buy Bids (Procurement)</option>
              </select>

              <select
                value={productFilter}
                onChange={e => setProductFilter(e.target.value as any)}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold text-slate-700"
              >
                <option value="ALL">All Products</option>
                {Object.entries(PRODUCT_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>

              <select
                value={stateFilter}
                onChange={e => setStateFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold text-slate-700"
              >
                <option value="ALL">All States / Hubs</option>
                {Array.from(new Set(orders.map(o => o.state))).map(st => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <select
                value={durationFilter}
                onChange={e => setDurationFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold text-slate-700"
              >
                <option value="ALL">All Durations</option>
                <option value="2">2 Hours</option>
                <option value="4">4 Hours</option>
                <option value="6">6 Hours</option>
              </select>
            </div>
          )}
        </div>

        {/* TAB 1: LIVE ORDER BOOK */}
        {activeTab === "orderbook" && (
          <div className="space-y-6">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-52 bg-slate-200 rounded-2xl animate-pulse" />
                <div className="h-52 bg-slate-200 rounded-2xl animate-pulse" />
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
                <BatteryCharging className="w-8 h-8 text-slate-400 mx-auto" />
                <h3 className="text-sm font-bold text-slate-700">No BESS orders match current filters</h3>
                <button
                  onClick={() => {
                    setSideFilter("ALL");
                    setProductFilter("ALL");
                    setStateFilter("ALL");
                    setDurationFilter("ALL");
                  }}
                  className="text-xs font-bold text-teal-600 hover:underline"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {filteredOrders.map(order => {
                  const isOffer = order.side === "OFFER";
                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-2xl border border-slate-200 hover:border-teal-500 hover:shadow-lg transition-all p-5 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center space-x-2">
                            <span
                              className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded uppercase tracking-wider ${
                                isOffer
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                  : "bg-amber-100 text-amber-800 border border-amber-200"
                              }`}
                            >
                              {isOffer ? "SELL OFFER" : "BUY BID"}
                            </span>
                            <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                              {PRODUCT_LABELS[order.productType]}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono font-bold text-slate-400">
                            {order.orderCode}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-bold text-navy-900 brand-font leading-snug">
                            {order.title}
                          </h3>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                            <span className="font-semibold text-slate-700 flex items-center space-x-1">
                              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                              <span>{order.counterpartyName}</span>
                            </span>
                            <span>
                              {order.state} • {order.substationHub}
                            </span>
                          </div>
                        </div>

                        {/* Tech Specs Grid */}
                        <div className="grid grid-cols-4 gap-2 pt-2 text-center text-xs">
                          <div className="bg-slate-50 rounded-xl p-2">
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">Power</span>
                            <span className="font-extrabold text-navy-900">{order.powerMw} MW</span>
                          </div>
                          <div className="bg-slate-50 rounded-xl p-2">
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">Energy</span>
                            <span className="font-extrabold text-teal-700">{order.energyMwh} MWh</span>
                          </div>
                          <div className="bg-slate-50 rounded-xl p-2">
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">Duration</span>
                            <span className="font-bold text-slate-800">{order.durationHours}h</span>
                          </div>
                          <div className="bg-slate-50 rounded-xl p-2">
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">RTE</span>
                            <span className="font-bold text-emerald-700">{order.rtePct}%</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
                          <span className="flex items-center space-x-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>Window: <strong className="text-slate-700">{order.deliveryWindow}</strong></span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Cpu className="w-3.5 h-3.5 text-slate-400" />
                            <span>{INTERCONNECTION_LABELS[order.interconnectionType]} • Min {order.minLotMw} MW</span>
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">
                            {order.priceInrPerKwh ? "Discharged Tariff" : "Capacity Tolling Fee"}
                          </span>
                          <span className="text-base font-extrabold text-navy-900">
                            {order.priceInrPerKwh
                              ? `₹${order.priceInrPerKwh.toFixed(2)}/kWh`
                              : `₹${order.tollingFeeInrPerKwMonth}/kW-mo`}
                          </span>
                          <span className="text-[10px] text-slate-400 ml-1.5">
                            ({order.tenureMonths} mo)
                          </span>
                        </div>

                        <button
                          onClick={() => handleOpenTradeModal(order)}
                          className={`font-bold px-4 py-2 rounded-xl text-xs flex items-center space-x-1.5 transition ${
                            isOffer
                              ? "bg-navy-900 hover:bg-teal-600 text-white hover:text-navy-900"
                              : "bg-amber-500 hover:bg-amber-400 text-navy-900"
                          }`}
                        >
                          <span>{isOffer ? "Bid / Reserve Block" : "Offer Capacity"}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Recent Session Trade Executions */}
            {executions.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Your Recent Trade Tickets
                </h4>
                <div className="divide-y divide-slate-100">
                  {executions.map(ex => (
                    <div key={ex.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-teal-700">{ex.executionCode}</span>
                        <span className="font-semibold text-navy-900">{ex.orderCode}</span>
                        <span className="text-slate-500">
                          {ex.requestedMw} MW / {ex.requestedMwh} MWh
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                        {ex.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: 96-BLOCK IEX ARBITRAGE & DISPATCH SIMULATOR */}
        {activeTab === "simulator" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Controls */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-navy-900 brand-font flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-teal-600" />
                  <span>Merchant BESS 96-Block Arbitrage Model</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Static ToD schedule vs. optimal 96-block dispatch on 30-day All-India IEX DAM/RTM clearing prices (15-min blocks).
                </p>
              </div>

              {/* Market Selector */}
              <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs">
                <span className="font-bold text-slate-700 pl-2">IEX Clearing Market</span>
                <div className="flex space-x-1">
                  {(["DAM", "RTM"] as const).map(m => (
                    <button
                      key={m}
                      onClick={() => setSimMarket(m)}
                      className={`px-3 py-1 rounded-lg font-bold transition ${
                        simMarket === m
                          ? "bg-navy-900 text-teal-300"
                          : "text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Battery Power ({simPowerMw} MW)
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={200}
                    step={5}
                    value={simPowerMw}
                    onChange={e => setSimPowerMw(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Duration ({simDurationHrs}h • {simMetrics.blocksPerCycle} blks)
                  </label>
                  <select
                    value={simDurationHrs}
                    onChange={e => setSimDurationHrs(Number(e.target.value))}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold"
                  >
                    <option value={1}>1 Hour (4 blocks)</option>
                    <option value={2}>2 Hours (8 blocks)</option>
                    <option value={4}>4 Hours (16 blocks)</option>
                    <option value={6}>6 Hours (24 blocks)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    AC-AC RTE ({simRtePct}%)
                  </label>
                  <input
                    type="range"
                    min={78}
                    max={94}
                    step={1}
                    value={simRtePct}
                    onChange={e => setSimRtePct(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Operating Days / Yr
                  </label>
                  <input
                    type="number"
                    min={200}
                    max={365}
                    value={simOperatingDays}
                    onChange={e => setSimOperatingDays(Number(e.target.value))}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-xs pt-2 border-t border-slate-100">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">OA/Loss Adder (₹)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={simChargingAdder}
                    onChange={e => setSimChargingAdder(Number(e.target.value))}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold text-navy-900"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Exch. Fee (₹/side)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={simExchangeFee}
                    onChange={e => setSimExchangeFee(Number(e.target.value))}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold text-navy-900"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Degrad. (₹/kWh)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={simDegradationCost}
                    onChange={e => setSimDegradationCost(Number(e.target.value))}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold text-slate-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    Static Charge Start (Blk {simStaticChargeStart})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={96}
                    value={simStaticChargeStart}
                    onChange={e => setSimStaticChargeStart(Math.min(96, Math.max(1, Number(e.target.value))))}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold"
                  />
                  <span className="text-[10px] text-slate-400">
                    {IEX_96_BLOCKS[simStaticChargeStart - 1]?.time}
                  </span>
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    Static Discharge Start (Blk {simStaticDischargeStart})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={96}
                    value={simStaticDischargeStart}
                    onChange={e => setSimStaticDischargeStart(Math.min(96, Math.max(1, Number(e.target.value))))}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold"
                  />
                  <span className="text-[10px] text-slate-400">
                    {IEX_96_BLOCKS[simStaticDischargeStart - 1]?.time}
                  </span>
                </div>
              </div>
            </div>

            {/* Simulator Results & 96-Block Price/Dispatch Chart */}
            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    Static ToD Margin
                  </span>
                  <span className="text-lg font-extrabold text-navy-900">
                    ₹{simMetrics.staticAnnualLakhs.toFixed(1)} L/yr
                  </span>
                </div>
                <div className="bg-navy-900 text-white rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase text-teal-300 block">
                    Best 96-Blk Dispatch
                  </span>
                  <span className="text-lg font-extrabold text-white">
                    ₹{simMetrics.optAnnualLakhs.toFixed(1)} L/yr
                  </span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    Dispatch Uplift
                  </span>
                  <span className="text-lg font-extrabold text-emerald-600">
                    +₹{simMetrics.upliftAnnualLakhs.toFixed(1)} L/yr
                  </span>
                  <span className="text-[10px] text-slate-400 block">
                    ₹{simMetrics.upliftPerMwLakhs.toFixed(2)} L/MW/yr
                  </span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    IEX {simMarket} Spread / Swing
                  </span>
                  <span className="text-lg font-extrabold text-teal-700">
                    ₹{simMetrics.spreadInrKwh.toFixed(2)}/kWh
                  </span>
                  <span className="text-[10px] text-slate-400 block">
                    Swing: ₹{simMetrics.dailySwingInrKwh.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* 96-Block 15-Min IEX Curve + Dispatch Overlay */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-navy-900 brand-font">
                      96-Block IEX {simMarket} Clearing Curve & BESS Dispatch ({simPowerMw} MW / {simMetrics.energyMwh} MWh)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Real 30-day average 15-minute clearing prices (₹/kWh). Hover bars for block time & price.
                    </p>
                  </div>
                  <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg text-[11px] font-bold">
                    <button
                      onClick={() => setSimScheduleView("OPTIMAL")}
                      className={`px-2.5 py-1 rounded ${
                        simScheduleView === "OPTIMAL" ? "bg-navy-900 text-teal-300" : "text-slate-600"
                      }`}
                    >
                      Best 96-Block
                    </button>
                    <button
                      onClick={() => setSimScheduleView("STATIC")}
                      className={`px-2.5 py-1 rounded ${
                        simScheduleView === "STATIC" ? "bg-navy-900 text-teal-300" : "text-slate-600"
                      }`}
                    >
                      Static ToD
                    </button>
                  </div>
                </div>

                <div
                  className="grid gap-[1px] items-end h-44 pt-4 border-b border-slate-200"
                  style={{ gridTemplateColumns: "repeat(96, minmax(0, 1fr))" }}
                >
                  {simMetrics.prices.map(pt => {
                    const heightPct = Math.max(8, Math.round((pt.price / simMetrics.maxPrice) * 100));
                    const isCharge = simMetrics.activeChargeSet.has(pt.block);
                    const isDischarge = simMetrics.activeDischargeSet.has(pt.block);
                    const barColor = isCharge
                      ? "bg-teal-500"
                      : isDischarge
                      ? "bg-amber-500"
                      : "bg-slate-300 hover:bg-slate-400";
                    const actionLabel = isCharge ? "CHARGE" : isDischarge ? "DISCHARGE" : "IDLE";
                    return (
                      <div
                        key={pt.block}
                        className={`w-full rounded-t-sm transition-all ${barColor}`}
                        style={{ height: `${heightPct}%` }}
                        title={`Blk ${pt.block} (${pt.time}) • ₹${pt.price.toFixed(2)}/kWh • ${actionLabel}`}
                      />
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
                  <span>00:00 (Blk 1)</span>
                  <span>06:00 (Blk 25)</span>
                  <span>12:00 (Blk 49)</span>
                  <span>18:00 (Blk 73)</span>
                  <span>23:45 (Blk 96)</span>
                </div>

                <div className="flex items-center space-x-4 text-[11px] font-semibold pt-1">
                  <span className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-teal-500 inline-block" />
                    <span>Charge ({simMetrics.activeChargeSet.size} blks)</span>
                  </span>
                  <span className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" />
                    <span>Discharge ({simMetrics.activeDischargeSet.size} blks)</span>
                  </span>
                  <span className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 inline-block" />
                    <span>Idle / Market Price</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Execute Trade Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-navy-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold text-teal-600 uppercase">
                  {selectedOrder.orderCode} • {selectedOrder.side}
                </span>
                <h3 className="text-lg font-extrabold text-navy-900 brand-font">
                  {selectedOrder.side === "OFFER" ? "Reserve / Bid on BESS Block" : "Submit Capacity Offer"}
                </h3>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitTrade} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Your Organisation Name</label>
                <input
                  required
                  value={tradeOrg}
                  onChange={e => setTradeOrg(e.target.value)}
                  placeholder="e.g., Coimbatore Precision Auto Ltd"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Work Email</label>
                  <input
                    required
                    type="email"
                    value={tradeEmail}
                    onChange={e => setTradeEmail(e.target.value)}
                    placeholder="power@company.in"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Requested Power (MW)
                  </label>
                  <input
                    required
                    type="number"
                    min={selectedOrder.minLotMw}
                    max={selectedOrder.powerMw}
                    step="0.5"
                    value={tradeMw}
                    onChange={e => setTradeMw(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Energy Equivalent</label>
                  <div className="bg-slate-100 rounded-xl px-3 py-2 font-bold text-navy-900">
                    {(tradeMw * selectedOrder.durationHours).toFixed(1)} MWh ({selectedOrder.durationHours}h)
                  </div>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Counter-Price (₹/kWh, opt.)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={tradePrice}
                    onChange={e => setTradePrice(e.target.value)}
                    placeholder="Indicative"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Scheduling / Grid Notes</label>
                <textarea
                  rows={2}
                  value={tradeNotes}
                  onChange={e => setTradeNotes(e.target.value)}
                  placeholder="Substation feeder, open access preference, or PPA start date..."
                  className="w-full border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingTrade}
                  className="px-5 py-2 rounded-xl bg-navy-900 hover:bg-teal-600 text-white hover:text-navy-900 font-bold transition"
                >
                  {isSubmittingTrade ? "Submitting..." : "Submit Trade Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Post BESS Order Modal */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 bg-navy-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-navy-900 brand-font">
                Post BESS Capacity Offer or Procurement Bid
              </h3>
              <button onClick={() => setShowPostModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostOrder} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Order Side</label>
                  <select
                    value={newSide}
                    onChange={e => setNewSide(e.target.value as BessOrderSide)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold"
                  >
                    <option value="OFFER">SELL OFFER (Storage Developer)</option>
                    <option value="BID">BUY BID (C&I / Utility Buyer)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Trading Product</label>
                  <select
                    value={newProduct}
                    onChange={e => setNewProduct(e.target.value as BessProductType)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold"
                  >
                    {Object.entries(PRODUCT_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Listing Title</label>
                <input
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g., 20 MW / 80 MWh Evening Peak Dispatch Block"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Organisation</label>
                  <input
                    required
                    value={newOrgName}
                    onChange={e => setNewOrgName(e.target.value)}
                    placeholder="e.g., Kongu Grid Storage SPV"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">State / Grid Hub</label>
                  <select
                    value={newState}
                    onChange={e => setNewState(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  >
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Telangana">Telangana</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Rajasthan">Rajasthan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Substation / Injection Point</label>
                  <input
                    required
                    value={newHub}
                    onChange={e => setNewHub(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Interconnection</label>
                  <select
                    value={newInterconnection}
                    onChange={e => setNewInterconnection(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  >
                    <option value="STU_INTRA">STU Intra-State</option>
                    <option value="CTU_ISTS">CTU / ISTS</option>
                    <option value="BTM_INDUSTRIAL">Behind-the-Meter</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Power (MW)</label>
                  <input
                    type="number"
                    min={1}
                    value={newPowerMw}
                    onChange={e => setNewPowerMw(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-2.5 py-2 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Duration (h)</label>
                  <select
                    value={newDurationHrs}
                    onChange={e => setNewDurationHrs(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-2.5 py-2 font-bold"
                  >
                    <option value={2}>2h</option>
                    <option value={4}>4h</option>
                    <option value={6}>6h</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Min Lot (MW)</label>
                  <input
                    type="number"
                    min={1}
                    value={newMinLotMw}
                    onChange={e => setNewMinLotMw(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">RTE (%)</label>
                  <input
                    type="number"
                    min={70}
                    max={96}
                    value={newRtePct}
                    onChange={e => setNewRtePct(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-2.5 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Delivery Window</label>
                  <input
                    required
                    value={newDeliveryWindow}
                    onChange={e => setNewDeliveryWindow(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Pricing Basis</label>
                  <select
                    value={newPricingMode}
                    onChange={e => setNewPricingMode(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-xl px-2.5 py-2"
                  >
                    <option value="KWH">₹ / kWh Discharged</option>
                    <option value="TOLLING">₹ / kW-mo Tolling</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {newPricingMode === "KWH" ? "Price (₹/kWh)" : "Fee (₹/kW-mo)"}
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    value={newPriceValue}
                    onChange={e => setNewPriceValue(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPostingOrder}
                  className="px-5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-navy-900 font-bold transition"
                >
                  {isPostingOrder ? "Posting..." : "Publish to Order Book"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
