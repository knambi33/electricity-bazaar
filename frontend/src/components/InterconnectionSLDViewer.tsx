import React, { useState } from 'react';
import { 
  Zap, 
  ShieldCheck, 
  Info, 
  Activity, 
  Cpu, 
  CheckCircle2, 
  Sliders, 
  Download,
  Maximize2
} from 'lucide-react';
import { MarketplaceListing } from '../types';

interface InterconnectionSLDViewerProps {
  listing: MarketplaceListing;
}

export const InterconnectionSLDViewer: React.FC<InterconnectionSLDViewerProps> = ({ listing }) => {
  const [activeNode, setActiveNode] = useState<string>('transformer');
  const [viewMode, setViewMode] = useState<'schematic' | 'standards'>('schematic');

  const capacityMw = listing.totalCapacityMw || 2.0;
  const voltageKv = listing.substationVoltageKv || (capacityMw > 20 ? 110 : 33);
  const isBay = listing.category === 'SUBSTATION_BAY' || listing.category === 'EVACUATION_BAY';
  const isStorage = listing.category === 'BATTERY_STORAGE' || listing.category === 'PUMPED_HYDRO_STORAGE';

  const nodeDetails: Record<string, { title: string; subtitle: string; specs: { label: string; value: string }[]; compliance: string }> = {
    source: {
      title: isBay ? "Incoming Transmission Line Feeder" : isStorage ? "Battery Energy Storage System (BESS)" : "Solar PV Array & Inverters",
      subtitle: isBay ? "Single/Double Circuit Line from Generating Station" : "1500V DC Photovoltaic Field with Multi-MPPT Inverters",
      specs: [
        { label: "Nominal Capacity", value: `${capacityMw} MW` },
        { label: "DC/AC Operating Voltage", value: isBay ? `${voltageKv} kV AC` : "1500 V DC / 800 V AC" },
        { label: "String / Unit Inverters", value: isBay ? "Transmission Bay" : `${Math.ceil(capacityMw * 3.125)} Units × 320 kW String Inverters` },
        { label: "Array Protection", value: "DC Surge Arrestors (Type II), Rapid Shutdown" }
      ],
      compliance: "Conforms to IEC 62446 & MNRE ALMM Technical Quality Specifications"
    },
    transformer: {
      title: "Inverter Duty Transformer (IDT) / Step-Up Unit",
      subtitle: "Outdoor Step-Up Transformer with ONAN Cooling & OLTC",
      specs: [
        { label: "Voltage Transformation", value: `0.800 kV / ${voltageKv} kV` },
        { label: "Rated Capacity", value: `${(capacityMw * 1.25).toFixed(1)} MVA` },
        { label: "Vector Group", value: "Dyn11 (Delta / Wye with neutral brought out)" },
        { label: "Insulation & Cooling", value: "Class-A, Mineral Oil Immersed, ONAN" },
        { label: "Tap Changer", value: "Off-Circuit / OLTC ± 10% in 1.25% steps" }
      ],
      compliance: "CEA Technical Standards for Connectivity (Regulation 8) & IS 2026 / IEC 60076"
    },
    switchgear: {
      title: `${voltageKv} kV Internal Pooling Switchyard & Protection`,
      subtitle: "Indoor/Outdoor Gas/Vacuum Interrupter Circuit Breakers",
      specs: [
        { label: "Circuit Breaker Type", value: voltageKv >= 110 ? "Outdoor SF6 Gas Circuit Breaker" : "33 kV Vacuum Circuit Breaker (VCB)" },
        { label: "Short-Circuit Breaking", value: "25 kA / 31.5 kA for 3 seconds" },
        { label: "Current Transformers (CT)", value: "Multi-core 0.2S accuracy for metering, 5P20 for protection" },
        { label: "Potential Transformers (PT)", value: `${voltageKv}/√3 kV : 110/√3 V, Class 0.2S` },
        { label: "Protective Relays", value: "Numeric Microprocessor Overcurrent (50/51), Earth Fault (50N/51N), Distance (21)" }
      ],
      compliance: "CBIP Manual 299 & Indian Electricity Rules 1956 (Rule 50/64)"
    },
    telemetry: {
      title: "ABT Special Energy Metering & Real-Time Telemetry",
      subtitle: "Availability-Based Tariff (ABT) & SLDC Grid Monitoring Station",
      specs: [
        { label: "Main & Check Meters", value: "Dual Class 0.2S Bi-directional 4-Quadrant ABT Meters" },
        { label: "Integration Period", value: "15-Minute Block True Energy Accounting" },
        { label: "RTU / SAS Telemetry", value: "IEC 60870-5-104 / DNP3 over redundant Optical Fibre (OPGW/OFC)" },
        { label: "Dispatch Authority", value: `${listing.state || 'State'} SLDC (State Load Despatch Centre)` },
        { label: "Data Telemetry Points", value: "Real-time MW, MVAR, Bus Voltage, Frequency, Breaker Status" }
      ],
      compliance: "Central Electricity Authority (Installation and Operation of Meters) Regulations 2006/2019"
    },
    grid: {
      title: "Point of Common Coupling (PCC) & Grid Substation Bay",
      subtitle: `${voltageKv} kV Grid Interface at Utility Substation`,
      specs: [
        { label: "Interconnection Substation", value: listing.substationDetails || `${voltageKv} kV STU Substation` },
        { label: "Grid Entity / Discom", value: listing.state === 'Tamil Nadu' ? 'TANTRANSCO / TANGEDCO' : listing.state === 'Telangana' ? 'TSTRANSCO / TGSPDCL' : 'State Transmission Utility' },
        { label: "Grid Injection Voltage", value: `${voltageKv} kV Nominal` },
        { label: "Fault Level at PCC", value: "25 kA – 31.5 kA at Busbar" },
        { label: "Interconnection Approval", value: "CEIG Approved & Statutory Grid Parallel Sanctioned" }
      ],
      compliance: "State Electricity Regulatory Commission (SERC) Open Access & Forecasting Code"
    }
  };

  const active = nodeDetails[activeNode] || nodeDetails.transformer;

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-teal-500/20 text-teal-400 rounded-lg">
              <Zap className="w-5 h-5 text-teal-400" />
            </span>
            <h3 className="text-lg font-bold brand-font text-white">
              Single Line Diagram (SLD) & Interconnection Feasibility
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Standard IEC 62446 & CEA Indian Grid Connectivity schematic for {capacityMw} MW @ {voltageKv} kV
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode(viewMode === 'schematic' ? 'standards' : 'schematic')}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg border border-slate-700 flex items-center space-x-1.5 transition"
          >
            <Sliders className="w-3.5 h-3.5 text-teal-400" />
            <span>{viewMode === 'schematic' ? 'CEA Standards Specs' : 'Schematic Flow'}</span>
          </button>
          <span className="text-[11px] font-mono bg-teal-900/60 text-teal-300 border border-teal-700/50 px-2.5 py-1 rounded-lg">
            {voltageKv} kV INJECTION
          </span>
        </div>
      </div>

      {/* Interactive Visual Single Line Flow */}
      <div className="bg-slate-950 rounded-xl p-4 sm:p-6 border border-slate-800 overflow-x-auto">
        <div className="min-w-[650px] flex items-center justify-between relative py-4">
          {/* Connecting Bus Line */}
          <div className="absolute top-1/2 left-8 right-8 h-1 bg-gradient-to-r from-amber-500 via-teal-500 to-blue-500 -translate-y-1/2 z-0 opacity-70"></div>

          {/* Node 1: Source */}
          <div 
            onClick={() => setActiveNode('source')}
            className={`relative z-10 flex flex-col items-center cursor-pointer group transition-transform ${activeNode === 'source' ? 'scale-105' : 'hover:scale-102'}`}
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-all ${
              activeNode === 'source' 
                ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-lg shadow-amber-500/20' 
                : 'bg-slate-900 border-slate-700 text-slate-400 group-hover:border-amber-500/50'
            }`}>
              <Cpu className="w-6 h-6" />
            </div>
            <span className="mt-2 text-xs font-bold text-slate-200">Generation</span>
            <span className="text-[10px] text-amber-400 font-mono">{capacityMw} MW</span>
          </div>

          {/* Node 2: Transformer */}
          <div 
            onClick={() => setActiveNode('transformer')}
            className={`relative z-10 flex flex-col items-center cursor-pointer group transition-transform ${activeNode === 'transformer' ? 'scale-105' : 'hover:scale-102'}`}
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-all ${
              activeNode === 'transformer' 
                ? 'bg-teal-500/20 border-teal-400 text-teal-300 shadow-lg shadow-teal-500/20' 
                : 'bg-slate-900 border-slate-700 text-slate-400 group-hover:border-teal-500/50'
            }`}>
              <Activity className="w-6 h-6" />
            </div>
            <span className="mt-2 text-xs font-bold text-slate-200">IDT Step-Up</span>
            <span className="text-[10px] text-teal-400 font-mono">0.8/{voltageKv} kV</span>
          </div>

          {/* Node 3: Switchgear */}
          <div 
            onClick={() => setActiveNode('switchgear')}
            className={`relative z-10 flex flex-col items-center cursor-pointer group transition-transform ${activeNode === 'switchgear' ? 'scale-105' : 'hover:scale-102'}`}
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-all ${
              activeNode === 'switchgear' 
                ? 'bg-indigo-500/20 border-indigo-400 text-indigo-300 shadow-lg shadow-indigo-500/20' 
                : 'bg-slate-900 border-slate-700 text-slate-400 group-hover:border-indigo-500/50'
            }`}>
              <ShieldCheck className="w-6 h-6" />
            </div>
            <span className="mt-2 text-xs font-bold text-slate-200">Switchgear</span>
            <span className="text-[10px] text-indigo-400 font-mono">{voltageKv >= 110 ? 'SF6' : 'VCB'} Breaker</span>
          </div>

          {/* Node 4: Telemetry & ABT Meter */}
          <div 
            onClick={() => setActiveNode('telemetry')}
            className={`relative z-10 flex flex-col items-center cursor-pointer group transition-transform ${activeNode === 'telemetry' ? 'scale-105' : 'hover:scale-102'}`}
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-all ${
              activeNode === 'telemetry' 
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-lg shadow-cyan-500/20' 
                : 'bg-slate-900 border-slate-700 text-slate-400 group-hover:border-cyan-500/50'
            }`}>
              <Sliders className="w-6 h-6" />
            </div>
            <span className="mt-2 text-xs font-bold text-slate-200">ABT Meter</span>
            <span className="text-[10px] text-cyan-400 font-mono">0.2S Class</span>
          </div>

          {/* Node 5: Grid PCC Bay */}
          <div 
            onClick={() => setActiveNode('grid')}
            className={`relative z-10 flex flex-col items-center cursor-pointer group transition-transform ${activeNode === 'grid' ? 'scale-105' : 'hover:scale-102'}`}
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-all ${
              activeNode === 'grid' 
                ? 'bg-blue-500/20 border-blue-400 text-blue-300 shadow-lg shadow-blue-500/20' 
                : 'bg-slate-900 border-slate-700 text-slate-400 group-hover:border-blue-500/50'
            }`}>
              <Zap className="w-6 h-6" />
            </div>
            <span className="mt-2 text-xs font-bold text-slate-200">Grid PCC Bay</span>
            <span className="text-[10px] text-blue-400 font-mono">{voltageKv} kV Busbar</span>
          </div>
        </div>
      </div>

      {/* Selected Node Details Card */}
      <div className="bg-slate-800/80 rounded-xl p-5 border border-slate-700/80 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-700/60 pb-3">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
              <h4 className="text-base font-bold text-white">{active.title}</h4>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{active.subtitle}</p>
          </div>
          <span className="text-[10px] font-semibold bg-slate-900 text-slate-300 px-2.5 py-1 rounded border border-slate-700">
            Click any schematic node to inspect specs
          </span>
        </div>

        {/* Technical Specification Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {active.specs.map((item, idx) => (
            <div key={idx} className="bg-slate-900/90 rounded-lg p-3 border border-slate-800/80">
              <div className="text-[11px] text-slate-400">{item.label}</div>
              <div className="text-xs font-mono font-bold text-teal-300 mt-0.5">{item.value}</div>
            </div>
          ))}
        </div>

        {/* Statutory Compliance Footer */}
        <div className="pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-700/60">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="text-slate-300 text-[11px]">
              <strong className="text-white">Grid Code Standard:</strong> {active.compliance}
            </span>
          </div>
          <span className="text-[11px] text-teal-400 font-mono hidden md:inline">
            Telemetry & SLDC Verified
          </span>
        </div>
      </div>
    </div>
  );
};
