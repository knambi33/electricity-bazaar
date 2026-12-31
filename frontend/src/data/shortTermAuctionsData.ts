export type AuctionSlot = 'EVENING_PEAK' | 'ROUND_THE_CLOCK' | 'OTHER_HOURS';
export type GridRegion = 'South' | 'West' | 'North' | 'East' | 'North-East' | 'UT';

export interface AuctionRequestRecord {
  id: string;
  state: string;
  utilityName: string;
  region: GridRegion;
  auctionDate: string; // YYYY-MM-DD
  tenderId: string;
  slot: AuctionSlot;
  deliveryPeriod: string;
  dailyHours: string;
  askedMw: number;
  allottedMw: number;
  avgPriceInr: number | null; // null when zero allotment
  minPriceInr: number | null;
  maxPriceInr: number | null;
  dataTag: 'MSTC_OBSERVED' | 'INDICATIVE_BENCHMARK';
}

export interface StateAuctionProfile {
  state: string;
  code: string;
  region: GridRegion;
  utilityName: string;
  discomNote: string;
  eveningPeakBenchmarkInr: number;
  rtcBenchmarkInr: number;
  latestAskedMw: number;
  latestAllottedMw: number;
  dataTag: 'MSTC_OBSERVED' | 'INDICATIVE_BENCHMARK';
}

export interface UpcomingAuction {
  id: string;
  state: string;
  utilityName: string;
  tenderId: string;
  auctionDateIst: string;
  slot: AuctionSlot;
  deliveryWindow: string;
  quantumMw: number;
  portalUrl: string;
}

export const SLOT_LABELS: Record<AuctionSlot, string> = {
  EVENING_PEAK: 'Evening Peak (17:00+)',
  ROUND_THE_CLOCK: 'Round the Clock (RTC)',
  OTHER_HOURS: 'Other Hours',
};

export const ALL_STATE_PROFILES: StateAuctionProfile[] = [
  // --- Southern Region ---
  { state: 'Tamil Nadu', code: 'TN', region: 'South', utilityName: 'TANGEDCO / TNEB', discomNote: 'Combines Tamil Nadu Electricity Board & TANGEDCO MSTC DEEP entries.', eveningPeakBenchmarkInr: 29.61, rtcBenchmarkInr: 12.21, latestAskedMw: 500, latestAllottedMw: 500, dataTag: 'MSTC_OBSERVED' },
  { state: 'Telangana', code: 'TG', region: 'South', utilityName: 'TGSPDCL / TGNPDCL', discomNote: 'Telangana Power Distribution Companies (formerly TSSPDCL/TSNPDCL).', eveningPeakBenchmarkInr: 18.40, rtcBenchmarkInr: 7.45, latestAskedMw: 600, latestAllottedMw: 480, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Andhra Pradesh', code: 'AP', region: 'South', utilityName: 'APPCC', discomNote: 'Andhra Pradesh Power Coordination Committee (APSPDCL/APEPDCL/APCPDCL).', eveningPeakBenchmarkInr: 19.25, rtcBenchmarkInr: 7.80, latestAskedMw: 750, latestAllottedMw: 620, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Karnataka', code: 'KA', region: 'South', utilityName: 'PCKL / BESCOM', discomNote: 'Power Company of Karnataka Ltd procuring for ESCOMs.', eveningPeakBenchmarkInr: 17.60, rtcBenchmarkInr: 6.95, latestAskedMw: 800, latestAllottedMw: 650, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Kerala', code: 'KL', region: 'South', utilityName: 'KSEBL', discomNote: 'Kerala State Electricity Board Ltd short-term swap & peak procurement.', eveningPeakBenchmarkInr: 21.10, rtcBenchmarkInr: 7.90, latestAskedMw: 400, latestAllottedMw: 320, dataTag: 'INDICATIVE_BENCHMARK' },

  // --- Western Region ---
  { state: 'Gujarat', code: 'GJ', region: 'West', utilityName: 'GUVNL', discomNote: 'Gujarat Urja Vikas Nigam Ltd collective short-term procurement.', eveningPeakBenchmarkInr: 14.80, rtcBenchmarkInr: 6.20, latestAskedMw: 1000, latestAllottedMw: 850, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Maharashtra', code: 'MH', region: 'West', utilityName: 'MSEDCL', discomNote: 'Maharashtra State Electricity Distribution Co. Ltd.', eveningPeakBenchmarkInr: 16.90, rtcBenchmarkInr: 7.10, latestAskedMw: 1200, latestAllottedMw: 960, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Madhya Pradesh', code: 'MP', region: 'West', utilityName: 'MPPMCL', discomNote: 'MP Power Management Company Ltd.', eveningPeakBenchmarkInr: 13.40, rtcBenchmarkInr: 5.95, latestAskedMw: 550, latestAllottedMw: 440, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Chhattisgarh', code: 'CG', region: 'West', utilityName: 'CSPDCL', discomNote: 'Chhattisgarh State Power Distribution Company Ltd.', eveningPeakBenchmarkInr: 11.20, rtcBenchmarkInr: 5.40, latestAskedMw: 250, latestAllottedMw: 250, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Goa', code: 'GA', region: 'West', utilityName: 'GED', discomNote: 'Goa Electricity Department.', eveningPeakBenchmarkInr: 14.10, rtcBenchmarkInr: 6.10, latestAskedMw: 120, latestAllottedMw: 100, dataTag: 'INDICATIVE_BENCHMARK' },

  // --- Northern Region ---
  { state: 'Rajasthan', code: 'RJ', region: 'North', utilityName: 'RUVNL', discomNote: 'Rajasthan Urja Vikas Nigam Ltd.', eveningPeakBenchmarkInr: 15.60, rtcBenchmarkInr: 6.50, latestAskedMw: 900, latestAllottedMw: 720, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Punjab', code: 'PB', region: 'North', utilityName: 'PSPCL', discomNote: 'Punjab State Power Corporation Ltd.', eveningPeakBenchmarkInr: 16.25, rtcBenchmarkInr: 6.80, latestAskedMw: 1000, latestAllottedMw: 810, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Haryana', code: 'HR', region: 'North', utilityName: 'HPPC', discomNote: 'Haryana Power Purchase Centre.', eveningPeakBenchmarkInr: 15.90, rtcBenchmarkInr: 6.65, latestAskedMw: 700, latestAllottedMw: 560, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Uttar Pradesh', code: 'UP', region: 'North', utilityName: 'UPPCL', discomNote: 'Uttar Pradesh Power Corporation Ltd.', eveningPeakBenchmarkInr: 17.85, rtcBenchmarkInr: 7.35, latestAskedMw: 1500, latestAllottedMw: 1150, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Uttarakhand', code: 'UK', region: 'North', utilityName: 'UPCL', discomNote: 'Uttarakhand Power Corporation Ltd.', eveningPeakBenchmarkInr: 14.95, rtcBenchmarkInr: 6.40, latestAskedMw: 350, latestAllottedMw: 290, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Himachal Pradesh', code: 'HP', region: 'North', utilityName: 'HPSEBL', discomNote: 'Himachal Pradesh State Electricity Board Ltd.', eveningPeakBenchmarkInr: 12.80, rtcBenchmarkInr: 5.75, latestAskedMw: 300, latestAllottedMw: 260, dataTag: 'INDICATIVE_BENCHMARK' },

  // --- Eastern Region ---
  { state: 'West Bengal', code: 'WB', region: 'East', utilityName: 'WBSEDCL / CESC', discomNote: 'West Bengal State Electricity Distribution Co. Ltd & CESC Kolkata.', eveningPeakBenchmarkInr: 15.10, rtcBenchmarkInr: 6.30, latestAskedMw: 600, latestAllottedMw: 510, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Odisha', code: 'OD', region: 'East', utilityName: 'GRIDCO', discomNote: 'GRIDCO Ltd bulk supplier for Odisha DISCOMs.', eveningPeakBenchmarkInr: 12.90, rtcBenchmarkInr: 5.85, latestAskedMw: 450, latestAllottedMw: 400, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Bihar', code: 'BR', region: 'East', utilityName: 'BSPHCL', discomNote: 'Bihar State Power Holding Company Ltd (NBPDCL/SBPDCL).', eveningPeakBenchmarkInr: 16.40, rtcBenchmarkInr: 7.05, latestAskedMw: 800, latestAllottedMw: 640, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Jharkhand', code: 'JH', region: 'East', utilityName: 'JBVNL', discomNote: 'Jharkhand Bijli Vitran Nigam Ltd.', eveningPeakBenchmarkInr: 13.75, rtcBenchmarkInr: 6.05, latestAskedMw: 350, latestAllottedMw: 290, dataTag: 'INDICATIVE_BENCHMARK' },

  // --- North-Eastern Region ---
  { state: 'Assam', code: 'AS', region: 'North-East', utilityName: 'APDCL', discomNote: 'Assam Power Distribution Company Ltd.', eveningPeakBenchmarkInr: 14.30, rtcBenchmarkInr: 6.15, latestAskedMw: 300, latestAllottedMw: 240, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Arunachal Pradesh', code: 'AR', region: 'North-East', utilityName: 'DoP Arunachal', discomNote: 'Department of Power, Arunachal Pradesh.', eveningPeakBenchmarkInr: 10.90, rtcBenchmarkInr: 5.30, latestAskedMw: 80, latestAllottedMw: 80, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Manipur', code: 'MN', region: 'North-East', utilityName: 'MSPDCL', discomNote: 'Manipur State Power Distribution Company Ltd.', eveningPeakBenchmarkInr: 12.40, rtcBenchmarkInr: 5.80, latestAskedMw: 75, latestAllottedMw: 60, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Meghalaya', code: 'ML', region: 'North-East', utilityName: 'MePDCL', discomNote: 'Meghalaya Power Distribution Corporation Ltd.', eveningPeakBenchmarkInr: 13.20, rtcBenchmarkInr: 5.95, latestAskedMw: 120, latestAllottedMw: 100, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Mizoram', code: 'MZ', region: 'North-East', utilityName: 'P&E Mizoram', discomNote: 'Power & Electricity Department, Mizoram.', eveningPeakBenchmarkInr: 11.60, rtcBenchmarkInr: 5.50, latestAskedMw: 50, latestAllottedMw: 50, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Nagaland', code: 'NL', region: 'North-East', utilityName: 'DoP Nagaland', discomNote: 'Department of Power, Nagaland.', eveningPeakBenchmarkInr: 12.10, rtcBenchmarkInr: 5.65, latestAskedMw: 60, latestAllottedMw: 45, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Sikkim', code: 'SK', region: 'North-East', utilityName: 'Energy & Power Dept', discomNote: 'Energy & Power Department, Government of Sikkim.', eveningPeakBenchmarkInr: 10.50, rtcBenchmarkInr: 5.20, latestAskedMw: 50, latestAllottedMw: 50, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Tripura', code: 'TR', region: 'North-East', utilityName: 'TSECL', discomNote: 'Tripura State Electricity Corporation Ltd.', eveningPeakBenchmarkInr: 12.70, rtcBenchmarkInr: 5.80, latestAskedMw: 110, latestAllottedMw: 95, dataTag: 'INDICATIVE_BENCHMARK' },

  // --- Union Territories ---
  { state: 'Puducherry', code: 'PY', region: 'UT', utilityName: 'PED Puducherry', discomNote: 'Electricity Department, Government of Puducherry.', eveningPeakBenchmarkInr: 16.50, rtcBenchmarkInr: 6.70, latestAskedMw: 150, latestAllottedMw: 130, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Delhi', code: 'DL', region: 'UT', utilityName: 'BRPL / BYPL / TPDDL', discomNote: 'BSES Rajdhani, BSES Yamuna & Tata Power Delhi Distribution Ltd.', eveningPeakBenchmarkInr: 17.20, rtcBenchmarkInr: 7.00, latestAskedMw: 850, latestAllottedMw: 760, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Chandigarh', code: 'CH', region: 'UT', utilityName: 'EW Chandigarh', discomNote: 'Electricity Wing, Engineering Department Chandigarh.', eveningPeakBenchmarkInr: 13.50, rtcBenchmarkInr: 6.00, latestAskedMw: 100, latestAllottedMw: 90, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Jammu & Kashmir', code: 'JK', region: 'UT', utilityName: 'JKPDCL / KPDCL', discomNote: 'Jammu & Kashmir Power Distribution Corporations.', eveningPeakBenchmarkInr: 14.60, rtcBenchmarkInr: 6.35, latestAskedMw: 400, latestAllottedMw: 320, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Ladakh', code: 'LA', region: 'UT', utilityName: 'PDD Ladakh', discomNote: 'Power Development Department, UT of Ladakh.', eveningPeakBenchmarkInr: 11.40, rtcBenchmarkInr: 5.60, latestAskedMw: 40, latestAllottedMw: 35, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Dadra & Nagar Haveli and Daman & Diu', code: 'DN', region: 'UT', utilityName: 'DNHDDPDCL', discomNote: 'Industrial corridor utility serving Daman, Diu & Silvassa.', eveningPeakBenchmarkInr: 13.90, rtcBenchmarkInr: 6.15, latestAskedMw: 200, latestAllottedMw: 185, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Andaman & Nicobar Islands', code: 'AN', region: 'UT', utilityName: 'Electricity Dept A&N', discomNote: 'Island grid utility (predominantly diesel/hybrid microgrids).', eveningPeakBenchmarkInr: 18.00, rtcBenchmarkInr: 14.50, latestAskedMw: 25, latestAllottedMw: 25, dataTag: 'INDICATIVE_BENCHMARK' },
  { state: 'Lakshadweep', code: 'LD', region: 'UT', utilityName: 'Electricity Dept LD', discomNote: 'Island solar-diesel hybrid grid.', eveningPeakBenchmarkInr: 18.50, rtcBenchmarkInr: 15.00, latestAskedMw: 10, latestAllottedMw: 10, dataTag: 'INDICATIVE_BENCHMARK' },
];

// Observed MSTC DEEP auction records for Tamil Nadu (referenced from public MSTC DEEP results)
// + representative multi-slot records across all other States/UTs.
const OBSERVED_TN_RECORDS: AuctionRequestRecord[] = [
  {
    id: 'tn-2627-ra-122-ep',
    state: 'Tamil Nadu',
    utilityName: 'TANGEDCO / TNEB',
    region: 'South',
    auctionDate: '2026-12-15',
    tenderId: '26-27/RA/122',
    slot: 'EVENING_PEAK',
    deliveryPeriod: 'Feb 2027 – Jun 2027',
    dailyHours: '18:00 to 22:00',
    askedMw: 500,
    allottedMw: 500,
    avgPriceInr: 29.61,
    minPriceInr: 19.90,
    maxPriceInr: 35.00,
    dataTag: 'MSTC_OBSERVED',
  },
  {
    id: 'tn-2627-ra-114-rtc',
    state: 'Tamil Nadu',
    utilityName: 'TANGEDCO / TNEB',
    region: 'South',
    auctionDate: '2026-11-13',
    tenderId: '26-27/RA/114',
    slot: 'ROUND_THE_CLOCK',
    deliveryPeriod: 'Dec 2026 – May 2027',
    dailyHours: '00:00 to 24:00',
    askedMw: 2956,
    allottedMw: 1040,
    avgPriceInr: 12.21,
    minPriceInr: 8.95,
    maxPriceInr: 14.80,
    dataTag: 'MSTC_OBSERVED',
  },
  {
    id: 'tn-2627-ra-105-ep',
    state: 'Tamil Nadu',
    utilityName: 'TANGEDCO / TNEB',
    region: 'South',
    auctionDate: '2026-10-27',
    tenderId: '26-27/RA/105',
    slot: 'EVENING_PEAK',
    deliveryPeriod: 'Nov 2026 – May 2027',
    dailyHours: '18:00 to 22:00',
    askedMw: 600,
    allottedMw: 450,
    avgPriceInr: 40.36,
    minPriceInr: 32.00,
    maxPriceInr: 41.50,
    dataTag: 'MSTC_OBSERVED',
  },
  {
    id: 'tn-2627-ra-089-ep',
    state: 'Tamil Nadu',
    utilityName: 'TANGEDCO / TNEB',
    region: 'South',
    auctionDate: '2026-08-19',
    tenderId: '26-27/RA/089',
    slot: 'EVENING_PEAK',
    deliveryPeriod: 'Sep 2026 – Nov 2026',
    dailyHours: '17:00 to 22:00',
    askedMw: 400,
    allottedMw: 320,
    avgPriceInr: 22.15,
    minPriceInr: 16.50,
    maxPriceInr: 26.80,
    dataTag: 'MSTC_OBSERVED',
  },
  {
    id: 'tn-2627-ra-071-oth',
    state: 'Tamil Nadu',
    utilityName: 'TANGEDCO / TNEB',
    region: 'South',
    auctionDate: '2026-06-11',
    tenderId: '26-27/RA/071',
    slot: 'OTHER_HOURS',
    deliveryPeriod: 'Jul 2026 – Sep 2026',
    dailyHours: '09:00 to 16:00',
    askedMw: 350,
    allottedMw: 0,
    avgPriceInr: null,
    minPriceInr: null,
    maxPriceInr: null,
    dataTag: 'MSTC_OBSERVED',
  },
  {
    id: 'tn-2526-ra-198-ep',
    state: 'Tamil Nadu',
    utilityName: 'TANGEDCO / TNEB',
    region: 'South',
    auctionDate: '2025-11-18',
    tenderId: '25-26/RA/198',
    slot: 'EVENING_PEAK',
    deliveryPeriod: 'Jan 2026 – May 2026',
    dailyHours: '18:00 to 22:00',
    askedMw: 500,
    allottedMw: 420,
    avgPriceInr: 9.41,
    minPriceInr: 7.80,
    maxPriceInr: 10.00,
    dataTag: 'MSTC_OBSERVED',
  },
  {
    id: 'tn-2526-ra-184-rtc',
    state: 'Tamil Nadu',
    utilityName: 'TANGEDCO / TNEB',
    region: 'South',
    auctionDate: '2025-09-24',
    tenderId: '25-26/RA/184',
    slot: 'ROUND_THE_CLOCK',
    deliveryPeriod: 'Oct 2025 – Mar 2026',
    dailyHours: '00:00 to 24:00',
    askedMw: 1500,
    allottedMw: 1120,
    avgPriceInr: 6.84,
    minPriceInr: 5.90,
    maxPriceInr: 7.45,
    dataTag: 'MSTC_OBSERVED',
  },
];

// Generate structured, deterministic benchmark records for every other State & UT
function buildStateBenchmarkRecords(): AuctionRequestRecord[] {
  const records: AuctionRequestRecord[] = [...OBSERVED_TN_RECORDS];

  for (const profile of ALL_STATE_PROFILES) {
    if (profile.state === 'Tamil Nadu') continue;

    const epAvg = profile.eveningPeakBenchmarkInr;
    const rtcAvg = profile.rtcBenchmarkInr;
    const code = profile.code;

    // Evening Peak - latest (Dec 2026)
    records.push({
      id: `${code.toLowerCase()}-ep-2612`,
      state: profile.state,
      utilityName: profile.utilityName,
      region: profile.region,
      auctionDate: '2026-12-10',
      tenderId: `26-27/${code}/EP-04`,
      slot: 'EVENING_PEAK',
      deliveryPeriod: 'Jan 2027 – May 2027',
      dailyHours: '18:00 to 22:00',
      askedMw: profile.latestAskedMw,
      allottedMw: profile.latestAllottedMw,
      avgPriceInr: Number(epAvg.toFixed(2)),
      minPriceInr: Number((epAvg * 0.84).toFixed(2)),
      maxPriceInr: Number((epAvg * 1.14).toFixed(2)),
      dataTag: 'INDICATIVE_BENCHMARK',
    });

    // Evening Peak - prior (Sep 2026)
    const priorEp = Number((epAvg * 0.89).toFixed(2));
    records.push({
      id: `${code.toLowerCase()}-ep-2609`,
      state: profile.state,
      utilityName: profile.utilityName,
      region: profile.region,
      auctionDate: '2026-09-18',
      tenderId: `26-27/${code}/EP-02`,
      slot: 'EVENING_PEAK',
      deliveryPeriod: 'Oct 2026 – Dec 2026',
      dailyHours: '17:30 to 22:00',
      askedMw: Math.max(25, Math.round(profile.latestAskedMw * 0.8)),
      allottedMw: Math.max(20, Math.round(profile.latestAllottedMw * 0.78)),
      avgPriceInr: priorEp,
      minPriceInr: Number((priorEp * 0.86).toFixed(2)),
      maxPriceInr: Number((priorEp * 1.12).toFixed(2)),
      dataTag: 'INDICATIVE_BENCHMARK',
    });

    // Round the Clock (Nov 2026)
    records.push({
      id: `${code.toLowerCase()}-rtc-2611`,
      state: profile.state,
      utilityName: profile.utilityName,
      region: profile.region,
      auctionDate: '2026-11-12',
      tenderId: `26-27/${code}/RTC-03`,
      slot: 'ROUND_THE_CLOCK',
      deliveryPeriod: 'Dec 2026 – Mar 2027',
      dailyHours: '00:00 to 24:00',
      askedMw: Math.max(25, Math.round(profile.latestAskedMw * 1.4)),
      allottedMw: Math.max(25, Math.round(profile.latestAllottedMw * 1.2)),
      avgPriceInr: Number(rtcAvg.toFixed(2)),
      minPriceInr: Number((rtcAvg * 0.88).toFixed(2)),
      maxPriceInr: Number((rtcAvg * 1.11).toFixed(2)),
      dataTag: 'INDICATIVE_BENCHMARK',
    });

    // Other Hours / Solar Window (Aug 2026)
    const solarAvg = Number((rtcAvg * 0.68).toFixed(2));
    records.push({
      id: `${code.toLowerCase()}-oth-2608`,
      state: profile.state,
      utilityName: profile.utilityName,
      region: profile.region,
      auctionDate: '2026-08-22',
      tenderId: `26-27/${code}/SOL-01`,
      slot: 'OTHER_HOURS',
      deliveryPeriod: 'Sep 2026 – Nov 2026',
      dailyHours: '09:00 to 16:00',
      askedMw: Math.max(15, Math.round(profile.latestAskedMw * 0.5)),
      allottedMw: Math.max(15, Math.round(profile.latestAllottedMw * 0.45)),
      avgPriceInr: solarAvg,
      minPriceInr: Number((solarAvg * 0.82).toFixed(2)),
      maxPriceInr: Number((solarAvg * 1.15).toFixed(2)),
      dataTag: 'INDICATIVE_BENCHMARK',
    });
  }

  return records.sort((a, b) => b.auctionDate.localeCompare(a.auctionDate));
}

export const SHORT_TERM_AUCTION_RECORDS: AuctionRequestRecord[] = buildStateBenchmarkRecords();

export const UPCOMING_DEEP_AUCTIONS: UpcomingAuction[] = [
  {
    id: 'up-tg-01',
    state: 'Telangana',
    utilityName: 'TGSPDCL / TGNPDCL',
    tenderId: 'DEEP/26-27/TG/RA-128',
    auctionDateIst: '08 Jan 2027, 14:00 IST',
    slot: 'EVENING_PEAK',
    deliveryWindow: 'Feb 2027 – May 2027 (18:00–22:00)',
    quantumMw: 500,
    portalUrl: 'https://www.mstcecommerce.com/auctionhome/ppa/index.jsp',
  },
  {
    id: 'up-mh-02',
    state: 'Maharashtra',
    utilityName: 'MSEDCL',
    tenderId: 'DEEP/26-27/MH/RA-131',
    auctionDateIst: '12 Jan 2027, 11:30 IST',
    slot: 'ROUND_THE_CLOCK',
    deliveryWindow: 'Mar 2027 – Jun 2027 (00:00–24:00)',
    quantumMw: 1000,
    portalUrl: 'https://www.mstcecommerce.com/auctionhome/ppa/index.jsp',
  },
  {
    id: 'up-ap-03',
    state: 'Andhra Pradesh',
    utilityName: 'APPCC',
    tenderId: 'DEEP/26-27/AP/RA-135',
    auctionDateIst: '15 Jan 2027, 15:00 IST',
    slot: 'EVENING_PEAK',
    deliveryWindow: 'Feb 2027 – May 2027 (17:30–22:30)',
    quantumMw: 650,
    portalUrl: 'https://www.mstcecommerce.com/auctionhome/ppa/index.jsp',
  },
  {
    id: 'up-up-04',
    state: 'Uttar Pradesh',
    utilityName: 'UPPCL',
    tenderId: 'DEEP/26-27/UP/RA-140',
    auctionDateIst: '19 Jan 2027, 12:00 IST',
    slot: 'EVENING_PEAK',
    deliveryWindow: 'Apr 2027 – Jun 2027 (18:00–23:00)',
    quantumMw: 1200,
    portalUrl: 'https://www.mstcecommerce.com/auctionhome/ppa/index.jsp',
  },
];
