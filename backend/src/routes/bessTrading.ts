import { Router, Request, Response } from "express";
import { z } from "zod";

const router = Router();

export interface BessHubBenchmark {
  state: string;
  hubName: string;
  offPeakSolarInrKwh: number;
  eveningPeakInrKwh: number;
  grossSpreadInrKwh: number;
  activeLiquidityMw: number;
  avgTollingInrKwMonth: number;
}

export interface BessTradeOrderRecord {
  id: string;
  orderCode: string;
  side: "OFFER" | "BID";
  productType: "PEAK_SHAVING" | "FDRE_RTC" | "ARBITRAGE_BLOCK" | "TOLLING_BAAS" | "ANCILLARY_FCR";
  title: string;
  counterpartyName: string;
  verificationStatus: "VERIFIED_FOR_STATED_SCOPE" | "DOCUMENTS_REVIEWED" | "SUBMITTED_FOR_VERIFICATION";
  state: string;
  substationHub: string;
  interconnectionType: "CTU_ISTS" | "STU_INTRA" | "BTM_INDUSTRIAL";
  powerMw: number;
  energyMwh: number;
  durationHours: number;
  minLotMw: number;
  rtePct: number;
  deliveryWindow: string;
  priceInrPerKwh: number | null;
  tollingFeeInrPerKwMonth: number | null;
  tenureMonths: number;
  chemistry: "LFP" | "LFP_LIQUID_COOLED" | "Na_ION";
  status: "OPEN" | "PARTIALLY_FILLED" | "MATCHED";
  createdAt: string;
}

export interface BessTradeExecutionRecord {
  id: string;
  executionCode: string;
  orderId: string;
  orderCode: string;
  counterpartyOrg: string;
  contactEmail: string;
  requestedMw: number;
  requestedMwh: number;
  bidPriceInrPerKwh?: number | null;
  notes?: string;
  status: "SUBMITTED" | "MATCHED_PENDING_PPA";
  createdAt: string;
}

const bessHubs: BessHubBenchmark[] = [
  {
    state: "Tamil Nadu",
    hubName: "Kayathar / Tirunelveli 400kV STU",
    offPeakSolarInrKwh: 2.55,
    eveningPeakInrKwh: 8.65,
    grossSpreadInrKwh: 6.10,
    activeLiquidityMw: 145,
    avgTollingInrKwMonth: 920
  },
  {
    state: "Telangana",
    hubName: "Shankarpally / Hyderabad 220kV",
    offPeakSolarInrKwh: 2.75,
    eveningPeakInrKwh: 8.40,
    grossSpreadInrKwh: 5.65,
    activeLiquidityMw: 95,
    avgTollingInrKwMonth: 890
  },
  {
    state: "Maharashtra",
    hubName: "Chakan / Pune MIDC 132kV",
    offPeakSolarInrKwh: 2.90,
    eveningPeakInrKwh: 9.15,
    grossSpreadInrKwh: 6.25,
    activeLiquidityMw: 120,
    avgTollingInrKwMonth: 960
  },
  {
    state: "Gujarat",
    hubName: "Khavda / Jamnagar ISTS Pool",
    offPeakSolarInrKwh: 2.35,
    eveningPeakInrKwh: 7.95,
    grossSpreadInrKwh: 5.60,
    activeLiquidityMw: 210,
    avgTollingInrKwMonth: 850
  },
  {
    state: "Rajasthan",
    hubName: "Fatehgarh-II 400kV CTU",
    offPeakSolarInrKwh: 2.25,
    eveningPeakInrKwh: 7.80,
    grossSpreadInrKwh: 5.55,
    activeLiquidityMw: 180,
    avgTollingInrKwMonth: 830
  }
];

const bessOrdersStore: BessTradeOrderRecord[] = [
  {
    id: "bess-ord-001",
    orderCode: "BESS-TN-401",
    side: "OFFER",
    productType: "PEAK_SHAVING",
    title: "50 MW / 200 MWh Evening Peak Dispatch Block (TANGEDCO ToD)",
    counterpartyName: "Kongu Grid Storage SPV Pvt Ltd",
    verificationStatus: "VERIFIED_FOR_STATED_SCOPE",
    state: "Tamil Nadu",
    substationHub: "Kayathar 230/110kV STU",
    interconnectionType: "STU_INTRA",
    powerMw: 50,
    energyMwh: 200,
    durationHours: 4,
    minLotMw: 5,
    rtePct: 88.5,
    deliveryWindow: "18:00–22:00 IST",
    priceInrPerKwh: 7.45,
    tollingFeeInrPerKwMonth: null,
    tenureMonths: 60,
    chemistry: "LFP_LIQUID_COOLED",
    status: "OPEN",
    createdAt: "2026-12-10T09:30:00.000Z"
  },
  {
    id: "bess-ord-002",
    orderCode: "BESS-GJ-402",
    side: "OFFER",
    productType: "FDRE_RTC",
    title: "100 MW / 400 MWh Solar+BESS FDRE Firming Capacity",
    counterpartyName: "Kutch Volt Infra Ltd",
    verificationStatus: "VERIFIED_FOR_STATED_SCOPE",
    state: "Gujarat",
    substationHub: "Khavda-II 400kV CTU",
    interconnectionType: "CTU_ISTS",
    powerMw: 100,
    energyMwh: 400,
    durationHours: 4,
    minLotMw: 10,
    rtePct: 87.2,
    deliveryWindow: "17:30–23:30 IST",
    priceInrPerKwh: 6.95,
    tollingFeeInrPerKwMonth: null,
    tenureMonths: 120,
    chemistry: "LFP_LIQUID_COOLED",
    status: "OPEN",
    createdAt: "2026-12-11T11:15:00.000Z"
  },
  {
    id: "bess-ord-003",
    orderCode: "BESS-TG-403",
    side: "BID",
    productType: "TOLLING_BAAS",
    title: "25 MW / 100 MWh Dedicated Pharma Park Peak-Shaving Tolling",
    counterpartyName: "Deccan Bulk Drugs & APIs Consortium",
    verificationStatus: "VERIFIED_FOR_STATED_SCOPE",
    state: "Telangana",
    substationHub: "Shankarpally 220kV TSSPDCL",
    interconnectionType: "STU_INTRA",
    powerMw: 25,
    energyMwh: 100,
    durationHours: 4,
    minLotMw: 5,
    rtePct: 86.0,
    deliveryWindow: "18:00–22:00 & 06:00–09:00 IST",
    priceInrPerKwh: null,
    tollingFeeInrPerKwMonth: 895,
    tenureMonths: 84,
    chemistry: "LFP",
    status: "OPEN",
    createdAt: "2026-12-12T14:00:00.000Z"
  },
  {
    id: "bess-ord-004",
    orderCode: "BESS-MH-404",
    side: "OFFER",
    productType: "ARBITRAGE_BLOCK",
    title: "30 MW / 60 MWh 2-Hour Fast-Cycle Arbitrage & ToD Offset",
    counterpartyName: "Sahyadri Energy Storage Co.",
    verificationStatus: "DOCUMENTS_REVIEWED",
    state: "Maharashtra",
    substationHub: "Chakan MIDC 132kV MSETCL",
    interconnectionType: "BTM_INDUSTRIAL",
    powerMw: 30,
    energyMwh: 60,
    durationHours: 2,
    minLotMw: 2,
    rtePct: 89.0,
    deliveryWindow: "19:00–21:00 IST",
    priceInrPerKwh: 7.80,
    tollingFeeInrPerKwMonth: null,
    tenureMonths: 36,
    chemistry: "LFP_LIQUID_COOLED",
    status: "PARTIALLY_FILLED",
    createdAt: "2026-12-13T08:45:00.000Z"
  },
  {
    id: "bess-ord-005",
    orderCode: "BESS-RJ-405",
    side: "OFFER",
    productType: "ANCILLARY_FCR",
    title: "40 MW / 80 MWh Grid Frequency Containment & SRAS Block",
    counterpartyName: "Thar Grid Flexibility Partners",
    verificationStatus: "VERIFIED_FOR_STATED_SCOPE",
    state: "Rajasthan",
    substationHub: "Fatehgarh-II 400kV CTU",
    interconnectionType: "CTU_ISTS",
    powerMw: 40,
    energyMwh: 80,
    durationHours: 2,
    minLotMw: 10,
    rtePct: 90.2,
    deliveryWindow: "24x7 AGC / <200ms Response",
    priceInrPerKwh: null,
    tollingFeeInrPerKwMonth: 840,
    tenureMonths: 60,
    chemistry: "LFP_LIQUID_COOLED",
    status: "OPEN",
    createdAt: "2026-12-14T10:20:00.000Z"
  },
  {
    id: "bess-ord-006",
    orderCode: "BESS-TN-406",
    side: "BID",
    productType: "PEAK_SHAVING",
    title: "15 MW / 60 MWh Auto Cluster Evening Peak Replacement",
    counterpartyName: "Coimbatore Precision Auto Components Ltd",
    verificationStatus: "VERIFIED_FOR_STATED_SCOPE",
    state: "Tamil Nadu",
    substationHub: "Arasur 110kV TANGEDCO",
    interconnectionType: "STU_INTRA",
    powerMw: 15,
    energyMwh: 60,
    durationHours: 4,
    minLotMw: 5,
    rtePct: 86.5,
    deliveryWindow: "18:00–22:00 IST",
    priceInrPerKwh: 7.25,
    tollingFeeInrPerKwMonth: null,
    tenureMonths: 60,
    chemistry: "LFP",
    status: "OPEN",
    createdAt: "2026-12-15T16:10:00.000Z"
  }
];

const bessExecutionsStore: BessTradeExecutionRecord[] = [];

const createOrderSchema = z.object({
  side: z.enum(["OFFER", "BID"]),
  productType: z.enum(["PEAK_SHAVING", "FDRE_RTC", "ARBITRAGE_BLOCK", "TOLLING_BAAS", "ANCILLARY_FCR"]),
  title: z.string().min(4),
  counterpartyName: z.string().min(2),
  state: z.string().min(2),
  substationHub: z.string().min(2),
  interconnectionType: z.enum(["CTU_ISTS", "STU_INTRA", "BTM_INDUSTRIAL"]).default("STU_INTRA"),
  powerMw: z.number().positive(),
  energyMwh: z.number().positive(),
  durationHours: z.number().positive(),
  minLotMw: z.number().positive().default(1),
  rtePct: z.number().min(60).max(99).default(88),
  deliveryWindow: z.string().min(2),
  priceInrPerKwh: z.number().positive().nullable().optional(),
  tollingFeeInrPerKwMonth: z.number().positive().nullable().optional(),
  tenureMonths: z.number().int().positive().default(60),
  chemistry: z.enum(["LFP", "LFP_LIQUID_COOLED", "Na_ION"]).default("LFP_LIQUID_COOLED")
});

const executeTradeSchema = z.object({
  orderId: z.string().min(1),
  orderCode: z.string().min(1),
  counterpartyOrg: z.string().min(2),
  contactEmail: z.string().email(),
  requestedMw: z.number().positive(),
  requestedMwh: z.number().positive(),
  bidPriceInrPerKwh: z.number().positive().nullable().optional(),
  notes: z.string().optional()
});

router.get("/hubs", (_req: Request, res: Response) => {
  res.json({ success: true, data: bessHubs });
});

router.get("/orders", (req: Request, res: Response) => {
  const { state, productType, side, duration } = req.query;
  let results = [...bessOrdersStore];

  if (state && state !== "ALL") {
    results = results.filter(o => o.state.toLowerCase() === String(state).toLowerCase());
  }
  if (productType && productType !== "ALL") {
    results = results.filter(o => o.productType === String(productType));
  }
  if (side && side !== "ALL") {
    results = results.filter(o => o.side === String(side));
  }
  if (duration && duration !== "ALL") {
    results = results.filter(o => String(o.durationHours) === String(duration));
  }

  res.json({ success: true, data: results });
});

router.post("/orders", (req: Request, res: Response): void => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: { message: "Invalid BESS order payload", details: parsed.error.flatten() }
    });
    return;
  }

  const d = parsed.data;
  const stateCode = d.state.slice(0, 2).toUpperCase();
  const record: BessTradeOrderRecord = {
    id: `bess-ord-${Date.now()}`,
    orderCode: `BESS-${stateCode}-${Math.floor(500 + Math.random() * 499)}`,
    side: d.side,
    productType: d.productType,
    title: d.title,
    counterpartyName: d.counterpartyName,
    verificationStatus: "SUBMITTED_FOR_VERIFICATION",
    state: d.state,
    substationHub: d.substationHub,
    interconnectionType: d.interconnectionType,
    powerMw: d.powerMw,
    energyMwh: d.energyMwh,
    durationHours: d.durationHours,
    minLotMw: d.minLotMw,
    rtePct: d.rtePct,
    deliveryWindow: d.deliveryWindow,
    priceInrPerKwh: d.priceInrPerKwh ?? null,
    tollingFeeInrPerKwMonth: d.tollingFeeInrPerKwMonth ?? null,
    tenureMonths: d.tenureMonths,
    chemistry: d.chemistry,
    status: "OPEN",
    createdAt: new Date().toISOString()
  };

  bessOrdersStore.unshift(record);
  res.status(201).json({ success: true, data: record });
});

router.post("/executions", (req: Request, res: Response): void => {
  const parsed = executeTradeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: { message: "Invalid trade execution request", details: parsed.error.flatten() }
    });
    return;
  }

  const d = parsed.data;
  const execution: BessTradeExecutionRecord = {
    id: `bess-exec-${Date.now()}`,
    executionCode: `TRD-${Math.floor(10000 + Math.random() * 89999)}`,
    orderId: d.orderId,
    orderCode: d.orderCode,
    counterpartyOrg: d.counterpartyOrg,
    contactEmail: d.contactEmail,
    requestedMw: d.requestedMw,
    requestedMwh: d.requestedMwh,
    bidPriceInrPerKwh: d.bidPriceInrPerKwh ?? null,
    notes: d.notes,
    status: "SUBMITTED",
    createdAt: new Date().toISOString()
  };

  bessExecutionsStore.unshift(execution);
  res.status(201).json({ success: true, data: execution });
});

export default router;
