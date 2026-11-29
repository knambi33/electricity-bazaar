import React, { useState, useEffect } from 'react';
import { 
  Sun, 
  Home, 
  Building2, 
  Users, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowRight, 
  Zap, 
  Calculator, 
  Calendar, 
  Phone, 
  Mail, 
  MapPin, 
  TrendingUp, 
  Leaf, 
  Award, 
  Sparkles, 
  Percent, 
  Clock, 
  AlertCircle,
  FileCheck,
  ChevronRight,
  Filter,
  Search,
  UploadCloud,
  FileText,
  Download,
  ExternalLink,
  Layers,
  Paperclip,
  Check,
  FileSpreadsheet
} from 'lucide-react';
import { api } from '../services/api';
import { 
  RooftopEconomics, 
  RooftopVendor, 
  RooftopCampaign, 
  RooftopProposal, 
  RooftopApplicantType,
  ExtractedBillData,
  EpcApplicationDossier
} from '../types';

interface RooftopSolarPageProps {
  setCurrentView: (view: string) => void;
}

const INITIAL_RWA_ECONOMICS: RooftopEconomics = {
  capacityKw: 35,
  monthlyGenUnits: 4375,
  annualGenUnits: 52500,
  grossTurnkeyCost: 1890000,
  centralSubsidyInr: 630000,
  netPayableInr: 1260000,
  monthlySavingsInr: 35656,
  annualSavingsInr: 427875,
  paybackYears: 2.9,
  lifetime25YrSavingsInr: 9627188,
  annualCo2MitigationTonnes: 43.1,
  subsidyProgram: "PM Surya Ghar: RWA Common Area Facility (₹18,000 / kW up to 500 kW)"
};

export const RooftopSolarPage: React.FC<RooftopSolarPageProps> = ({ setCurrentView }) => {
  // Active Persona
  const [applicantType, setApplicantType] = useState<RooftopApplicantType>('APARTMENT_RWA');
  
  // Calculator Form State
  const [monthlyBillInr, setMonthlyBillInr] = useState<number>(45000);
  const [availableRoofAreaSqFt, setAvailableRoofAreaSqFt] = useState<number>(3000);
  const [desiredCapacityKw, setDesiredCapacityKw] = useState<number | undefined>(undefined);
  const [roofType, setRoofType] = useState<'RCC_FLAT' | 'SLOPED_SHEET' | 'TILED' | 'OTHER'>('RCC_FLAT');
  const [city, setCity] = useState<string>('Coimbatore');

  // Economics Results
  const [economics, setEconomics] = useState<RooftopEconomics>(INITIAL_RWA_ECONOMICS);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  // Bill Capture State
  const [isExtractingBill, setIsExtractingBill] = useState<boolean>(false);
  const [extractedBill, setExtractedBill] = useState<ExtractedBillData | null>(null);
  const [uploadedBillFileName, setUploadedBillFileName] = useState<string | null>(null);
  const [billNotice, setBillNotice] = useState<string | null>(null);

  // Vendor & Campaign Directory
  const [vendors, setVendors] = useState<RooftopVendor[]>([]);
  const [campaigns, setCampaigns] = useState<RooftopCampaign[]>([]);
  const [selectedStateFilter, setSelectedStateFilter] = useState<string>('ALL');
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState<string>('ALL');
  const [selectedDropdownVendorId, setSelectedDropdownVendorId] = useState<string>('');
  const [vendorSearchQuery, setVendorSearchQuery] = useState<string>('');

  // Proposal Forwarding Modal / Form
  const [showProposalModal, setShowProposalModal] = useState<boolean>(false);
  const [selectedVendorForProposal, setSelectedVendorForProposal] = useState<string | null>(null);
  const [proposalFormData, setProposalFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    apartmentName: 'Greenwood Heights RWA',
    numberOfFlats: 64,
    ebConsumerNumber: '',
    discomName: 'TANGEDCO (Tamil Nadu Generation & Distribution Corporation)',
    tariffCategory: 'LT Tariff 1D (Apartment Common Services)',
    sanctionedLoadKw: 45,
    preferredModel: 'CAPEX' as 'CAPEX' | 'RESCO_OPEX',
    notes: ''
  });
  const [isSubmittingProposal, setIsSubmittingProposal] = useState<boolean>(false);
  const [submittedProposalResult, setSubmittedProposalResult] = useState<{
    proposal: RooftopProposal;
    economics: RooftopEconomics;
    forwardedVendors: RooftopVendor[];
  } | null>(null);

  // Campaign Registration Modal
  const [showCampaignModal, setShowCampaignModal] = useState<boolean>(false);
  const [selectedCampaign, setSelectedCampaign] = useState<RooftopCampaign | null>(null);
  const [campaignFormData, setCampaignFormData] = useState({
    societyName: '',
    associationRegNumber: '',
    secretaryName: '',
    contactPhone: '',
    contactEmail: '',
    city: 'Chennai',
    numberOfUnits: 80,
    estimatedCommonAreaLoadKw: 25,
    preferredDateForOrientation: ''
  });
  const [isSubmittingCampaign, setIsSubmittingCampaign] = useState<boolean>(false);
  const [campaignSuccessMsg, setCampaignSuccessMsg] = useState<string | null>(null);

  // Switch persona helper
  const handlePersonaChange = (type: RooftopApplicantType) => {
    setApplicantType(type);
    if (type === 'INDIVIDUAL') {
      setMonthlyBillInr(4500);
      setAvailableRoofAreaSqFt(400);
      setDesiredCapacityKw(undefined);
      setProposalFormData(prev => ({
        ...prev,
        tariffCategory: 'LT Tariff 1A (Domestic)',
        sanctionedLoadKw: 5
      }));
    } else if (type === 'APARTMENT_OWNER') {
      setMonthlyBillInr(3500);
      setAvailableRoofAreaSqFt(250);
      setDesiredCapacityKw(undefined);
      setProposalFormData(prev => ({
        ...prev,
        tariffCategory: 'LT Tariff 1A (Domestic Flat Meter)',
        sanctionedLoadKw: 4
      }));
    } else if (type === 'APARTMENT_RWA') {
      setMonthlyBillInr(45000);
      setAvailableRoofAreaSqFt(3500);
      setDesiredCapacityKw(undefined);
      setProposalFormData(prev => ({
        ...prev,
        apartmentName: prev.apartmentName || 'Greenwood Heights RWA',
        tariffCategory: 'LT Tariff 1D (Common Services: Lifts, Pumps, STP)',
        sanctionedLoadKw: 45
      }));
    } else {
      setMonthlyBillInr(85000);
      setAvailableRoofAreaSqFt(6000);
      setDesiredCapacityKw(undefined);
      setProposalFormData(prev => ({
        ...prev,
        tariffCategory: 'Commercial / Industrial LT',
        sanctionedLoadKw: 75
      }));
    }
  };

  // Re-calculate economics on input change
  useEffect(() => {
    let isMounted = true;
    async function fetchCalc() {
      if (monthlyBillInr <= 0) return;
      setIsCalculating(true);
      try {
        const res = await api.calculateRooftopEstimate({
          applicantType,
          monthlyBillInr,
          availableRoofAreaSqFt: availableRoofAreaSqFt || undefined,
          desiredCapacityKw: desiredCapacityKw || undefined
        });
        if (isMounted) setEconomics(res);
      } catch (err) {
        console.error("Feasibility calc failed:", err);
      } finally {
        if (isMounted) setIsCalculating(false);
      }
    }
    const timer = setTimeout(fetchCalc, 200);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [applicantType, monthlyBillInr, availableRoofAreaSqFt, desiredCapacityKw]);

  // Load vendors and campaigns
  useEffect(() => {
    async function loadData() {
      try {
        const [vList, cList] = await Promise.all([
          api.getRooftopVendors(),
          api.getRooftopCampaigns()
        ]);
        setVendors(vList || []);
        setCampaigns(cList || []);
      } catch (err) {
        console.error("Error loading rooftop data:", err);
      }
    }
    loadData();
  }, []);

  // Filter vendors safely
  const filteredVendors = (vendors || []).filter(v => {
    const coveredDistricts = v.coveredDistricts || [];
    const specs = v.specialization || [];
    const vCity = v.registeredCity || '';
    const vState = v.state || (vCity === 'Puducherry' ? 'Puducherry' : vCity === 'Hyderabad' ? 'Telangana' : 'Tamil Nadu');
    const name = v.name || '';
    const tradeName = v.tradeName || '';

    const matchesState = selectedStateFilter === 'ALL' ||
      vState.toLowerCase() === selectedStateFilter.toLowerCase();

    const matchesDistrict = selectedDistrictFilter === 'ALL' || 
      vCity.toLowerCase().includes(selectedDistrictFilter.toLowerCase()) ||
      coveredDistricts.some(d => d.toLowerCase().includes(selectedDistrictFilter.toLowerCase()));
    
    const q = vendorSearchQuery ? vendorSearchQuery.toLowerCase().trim() : '';
    const matchesSearch = !q ||
      name.toLowerCase().includes(q) ||
      tradeName.toLowerCase().includes(q) ||
      vCity.toLowerCase().includes(q) ||
      (v.contactPerson && v.contactPerson.toLowerCase().includes(q)) ||
      specs.some(s => s.toLowerCase().includes(q));

    return matchesState && matchesDistrict && matchesSearch;
  });

  const selectedDropdownVendor = filteredVendors.find(v => v.id === selectedDropdownVendorId) || vendors.find(v => v.id === selectedDropdownVendorId);

  // Handle Bill File Upload (PDF, PNG, JPG)
  const handleBillFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 45 * 1024 * 1024) {
      setBillNotice("File size exceeds 45MB limit. Please upload a PDF or image under 45MB.");
      return;
    }

    setIsExtractingBill(true);
    setBillNotice("Scanning and extracting electricity bill parameters with OCR engine...");

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = (reader.result as string).split(',')[1];
        setUploadedBillFileName(file.name);

        const extracted = await api.extractBillData({
          fileName: file.name,
          fileType: file.type,
          base64Content: base64
        });

        applyExtractedBillData(extracted, file.name);
      } catch (err: any) {
        console.error("Bill extraction failed:", err);
        setBillNotice(`Bill parsing note: ${err.message || 'Please check file format'}`);
      } finally {
        setIsExtractingBill(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle Sample Bill Preset Click
  const handleSampleBillPreset = async (
    presetKey: 'sample_tn_rooftop_home' | 'sample_tn_rooftop_rwa' | 'sample_py_rooftop_home' | 'sample_py_rooftop_rwa' | string
  ) => {
    setIsExtractingBill(true);
    setBillNotice(null);
    try {
      const extracted = await api.extractBillData({ samplePreset: presetKey });
      let sampleFileName = 'Sample_Electricity_Bill.pdf';
      if (presetKey === 'sample_tn_rooftop_home') {
        sampleFileName = 'TANGEDCO_Home_LT1A_Bill_020010131017.pdf';
      } else if (presetKey === 'sample_tn_rooftop_rwa') {
        sampleFileName = 'TANGEDCO_Greenwood_RWA_LT1D_Bill_02184012340.pdf';
      } else if (presetKey === 'sample_py_rooftop_home') {
        sampleFileName = 'PED_Puducherry_Villa_LT1A_Bill_0522010412.pdf';
      } else if (presetKey === 'sample_py_rooftop_rwa') {
        sampleFileName = 'PED_Puducherry_Lawspet_RWA_LT1D_Bill_0518030891.pdf';
      }
      setUploadedBillFileName(sampleFileName);
      applyExtractedBillData(extracted, sampleFileName);
    } catch (err: any) {
      console.error("Sample bill failed:", err);
      setBillNotice(`Failed to load preset: ${err.message}`);
    } finally {
      setIsExtractingBill(false);
    }
  };

  // Apply Extracted Bill Data to Calculator & Proposal Form
  const applyExtractedBillData = (extracted: ExtractedBillData, fileName: string) => {
    setExtractedBill(extracted);

    const isDomestic = extracted.tariffCategory?.toLowerCase().includes('1a') || 
                       extracted.tariffCategory?.toLowerCase().includes('domestic') ||
                       (extracted.contractDemandKva && extracted.contractDemandKva <= 10);
    const isRwa = extracted.tariffCategory?.toLowerCase().includes('1d') || 
                  extracted.consumerName?.toLowerCase().includes('rwa') ||
                  extracted.consumerName?.toLowerCase().includes('association') ||
                  extracted.consumerName?.toLowerCase().includes('apartment');

    if (isRwa) {
      setApplicantType('APARTMENT_RWA');
      setAvailableRoofAreaSqFt(Math.max(2500, Math.round((extracted.contractDemandKva || 45) * 85)));
    } else if (isDomestic) {
      setApplicantType('INDIVIDUAL');
      setAvailableRoofAreaSqFt(Math.max(350, Math.round((extracted.contractDemandKva || 5) * 85)));
    }

    const isBiMonthly = extracted.billingMonth?.toLowerCase().includes('bi-monthly') ||
                        extracted.tariffCategory?.toLowerCase().includes('1a');

    if (extracted.totalBillInr > 0) {
      // For bi-monthly residential bills, calculate monthly average for the calculator slider
      const monthlyEquivalent = isBiMonthly ? Math.round(extracted.totalBillInr / 2) : extracted.totalBillInr;
      setMonthlyBillInr(monthlyEquivalent);
    }

    setProposalFormData(prev => ({
      ...prev,
      fullName: extracted.consumerName || prev.fullName,
      ebConsumerNumber: extracted.consumerNumber || prev.ebConsumerNumber,
      discomName: extracted.discomName || 'TANGEDCO',
      tariffCategory: extracted.tariffCategory || prev.tariffCategory,
      sanctionedLoadKw: extracted.contractDemandKva || prev.sanctionedLoadKw,
      apartmentName: isRwa ? (extracted.consumerName || prev.apartmentName) : prev.apartmentName
    }));

    const discomLabel = extracted.discomName?.includes('TNPDCL') || extracted.discomName?.includes('TANGEDCO') 
      ? 'TANGEDCO / TNPDCL' 
      : 'Discom';
    setBillNotice(`✓ ${discomLabel} Bill Verified! Consumer: ${extracted.consumerName || 'Verified'} | Service #${extracted.consumerNumber || ''} with ${extracted.contractDemandKva || 0} kW sanctioned load.`);
  };

  // Handle Proposal Submission
  const handleProposalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposalFormData.fullName || !proposalFormData.phone || !city) {
      alert("Please enter your name, contact phone number, and city.");
      return;
    }

    setIsSubmittingProposal(true);
    try {
      const res = await api.createRooftopProposal({
        applicantType,
        fullName: proposalFormData.fullName,
        phone: proposalFormData.phone,
        email: proposalFormData.email || `${proposalFormData.phone.replace(/\D/g, '')}@lead.electricitybazaar.in`,
        city,
        district: city,
        apartmentName: proposalFormData.apartmentName || undefined,
        numberOfFlats: proposalFormData.numberOfFlats || undefined,
        ebConsumerNumber: proposalFormData.ebConsumerNumber || extractedBill?.consumerNumber || undefined,
        discomName: proposalFormData.discomName || extractedBill?.discomName || 'TANGEDCO',
        tariffCategory: proposalFormData.tariffCategory || extractedBill?.tariffCategory || undefined,
        sanctionedLoadKw: proposalFormData.sanctionedLoadKw || extractedBill?.contractDemandKva || undefined,
        monthlyUnitsKwh: extractedBill?.monthlyUnitsKwh || undefined,
        monthlyBillInr,
        availableRoofAreaSqFt,
        roofType,
        desiredCapacityKw: economics?.capacityKw,
        preferredModel: proposalFormData.preferredModel,
        targetEpcVendorIds: selectedVendorForProposal ? [selectedVendorForProposal] : [],
        billFileName: uploadedBillFileName || (extractedBill?.consumerNumber ? `TANGEDCO_Bill_${extractedBill.consumerNumber}.pdf` : undefined),
        billFileType: 'application/pdf',
        notes: proposalFormData.notes
      });
      setSubmittedProposalResult(res);
    } catch (err: any) {
      alert(`Proposal creation error: ${err.message || 'Failed to submit'}`);
    } finally {
      setIsSubmittingProposal(false);
    }
  };

  // Handle Campaign Signup
  const handleCampaignSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignFormData.societyName || !campaignFormData.secretaryName || !campaignFormData.contactPhone) {
      alert("Please provide the society name, representative name, and contact phone number.");
      return;
    }

    setIsSubmittingCampaign(true);
    try {
      const res = await api.registerRooftopCampaign({
        campaignId: selectedCampaign?.id || 'cmp-tn-apt-01',
        ...campaignFormData
      });
      setCampaignSuccessMsg(
        `Success! Apartment Association "${res.societyName}" has been registered for the campaign. Our nodal engineering officer will coordinate orientation.`
      );
    } catch (err: any) {
      alert(`Campaign registration error: ${err.message || 'Failed to register'}`);
    } finally {
      setIsSubmittingCampaign(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900 pb-20">
      {/* Hero Header */}
      <div className="bg-gradient-to-b from-navy-900 via-navy-800 to-navy-900 text-white pt-12 pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800 relative overflow-hidden">
        {/* Glow ambient decoration */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3.5 py-1.5 rounded-full text-xs font-semibold">
              <Sun className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '12s' }} />
              <span>Tamil Nadu Flagship Pilot: Rooftop Solar & RWA Aggregation Hub</span>
            </div>
            <div className="flex items-center space-x-2 text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>PM Surya Ghar: Muft Bijli Yojana Central Subsidies Enabled</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                Rooftop Solar for <span className="text-amber-400">Homes</span>, <span className="text-teal-400">Apartments</span> & <span className="text-sky-400">RWAs</span>
              </h1>
              <p className="text-slate-300 text-base sm:text-lg max-w-3xl leading-relaxed">
                Unlock direct subsidies up to <strong className="text-white">₹78,000 for independent homes</strong> and <strong className="text-white">₹18,000/kW for Apartment Resident Welfare Associations (RWAs)</strong> in Tamil Nadu. Upload your electricity bill to simulate exact savings and share verified application dossiers with empanelled EPC contractors for PM Surya Ghar and TANGEDCO Net Metering filing.
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <a 
                  href="#bill-capture-section"
                  className="bg-amber-500 hover:bg-amber-400 text-navy-950 font-bold px-5 py-2.5 rounded-lg shadow-lg shadow-amber-500/20 text-sm flex items-center space-x-2 transition"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Capture Bill & Auto-Calculate</span>
                </a>
                <a 
                  href="#campaigns-section"
                  className="bg-navy-700 hover:bg-navy-600 text-teal-300 border border-teal-500/30 px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center space-x-2 transition"
                >
                  <Sparkles className="w-4 h-4 text-teal-400" />
                  <span>Apartment Community Campaigns</span>
                </a>
                <a 
                  href="#epc-directory"
                  className="bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700 px-5 py-2.5 rounded-lg text-sm font-medium flex items-center space-x-2 transition"
                >
                  <Award className="w-4 h-4 text-slate-400" />
                  <span>Empanelled TN EPC Contractors</span>
                </a>
              </div>
            </div>

            {/* Quick KPI Highlights */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-3">
              <div className="bg-navy-800/80 border border-slate-700/80 rounded-xl p-4 backdrop-blur-sm">
                <div className="text-amber-400 text-2xl font-black">₹78,000</div>
                <div className="text-xs text-slate-300 font-semibold mt-0.5">PM Surya Ghar Subsidy</div>
                <div className="text-[11px] text-slate-400 mt-1">Direct DBT for 3 kW+ Homes</div>
              </div>
              <div className="bg-navy-800/80 border border-slate-700/80 rounded-xl p-4 backdrop-blur-sm">
                <div className="text-teal-400 text-2xl font-black">₹18,000 / kW</div>
                <div className="text-xs text-slate-300 font-semibold mt-0.5">Apartment RWA Subsidy</div>
                <div className="text-[11px] text-slate-400 mt-1">Up to 500 kW common facilities</div>
              </div>
              <div className="bg-navy-800/80 border border-slate-700/80 rounded-xl p-4 backdrop-blur-sm">
                <div className="text-sky-400 text-2xl font-black">3.2 - 3.8 Yrs</div>
                <div className="text-xs text-slate-300 font-semibold mt-0.5">Average Payback</div>
                <div className="text-[11px] text-slate-400 mt-1">21+ years of free electricity</div>
              </div>
              <div className="bg-navy-800/80 border border-slate-700/80 rounded-xl p-4 backdrop-blur-sm">
                <div className="text-emerald-400 text-2xl font-black">Fast-Track</div>
                <div className="text-xs text-slate-300 font-semibold mt-0.5">EPC Portal Dossier</div>
                <div className="text-[11px] text-slate-400 mt-1">Auto-files Surya Ghar & TANGEDCO</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        {/* Persona Selector Tabs */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-2 sm:p-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <button
              onClick={() => handlePersonaChange('INDIVIDUAL')}
              className={`flex items-center space-x-3 p-3.5 rounded-xl border transition-all text-left ${
                applicantType === 'INDIVIDUAL'
                  ? 'bg-amber-50/80 border-amber-500/60 shadow-sm'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className={`p-2 rounded-lg ${applicantType === 'INDIVIDUAL' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                <Home className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-xs sm:text-sm text-slate-900">Individual Home / Villa</div>
                <div className="text-[11px] text-slate-500">1 kW - 10 kW (Tariff 1A)</div>
              </div>
            </button>

            <button
              onClick={() => handlePersonaChange('APARTMENT_OWNER')}
              className={`flex items-center space-x-3 p-3.5 rounded-xl border transition-all text-left ${
                applicantType === 'APARTMENT_OWNER'
                  ? 'bg-sky-50/80 border-sky-500/60 shadow-sm'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className={`p-2 rounded-lg ${applicantType === 'APARTMENT_OWNER' ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                <Sun className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-xs sm:text-sm text-slate-900">Apartment Flat Owner</div>
                <div className="text-[11px] text-slate-500">Terrace slot or individual meter</div>
              </div>
            </button>

            <button
              onClick={() => handlePersonaChange('APARTMENT_RWA')}
              className={`flex items-center space-x-3 p-3.5 rounded-xl border transition-all text-left ${
                applicantType === 'APARTMENT_RWA'
                  ? 'bg-teal-50/80 border-teal-500/60 shadow-sm'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className={`p-2 rounded-lg ${applicantType === 'APARTMENT_RWA' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="font-bold text-xs sm:text-sm text-slate-900">Apartment RWA / Society</span>
                  <span className="text-[9px] bg-teal-600 text-white font-extrabold px-1.5 py-0.2 rounded uppercase">Pilot Focus</span>
                </div>
                <div className="text-[11px] text-slate-500">Common Area (Tariff 1D) 10-500kW</div>
              </div>
            </button>

            <button
              onClick={() => handlePersonaChange('COMMERCIAL')}
              className={`flex items-center space-x-3 p-3.5 rounded-xl border transition-all text-left ${
                applicantType === 'COMMERCIAL'
                  ? 'bg-indigo-50/80 border-indigo-500/60 shadow-sm'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className={`p-2 rounded-lg ${applicantType === 'COMMERCIAL' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-xs sm:text-sm text-slate-900">Commercial / MSME Shed</div>
                <div className="text-[11px] text-slate-500">Accelerated 40% depreciation</div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* NEW: Bill Capture & Auto-Feasibility Section */}
      <div id="bill-capture-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center space-x-2 bg-teal-50 text-teal-800 text-xs font-bold px-3 py-1 rounded-full border border-teal-200 mb-2">
                <UploadCloud className="w-3.5 h-3.5 text-teal-600" />
                <span>Smart Bill Capture & Subsidy Application Filing</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Upload Electricity Bill for Instant Sizing & EPC Portal Dossier
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
                Capture your <strong>TANGEDCO / TSSPDCL / Puducherry PED</strong> bill (PDF, JPG, PNG). Our engine extracts your consumer number, sanctioned load, and units to calculate exact savings and packages a verified application dossier for the EPC to file on the <strong>PM Surya Ghar National Portal</strong>, <strong>TANGEDCO Net Metering Portal</strong>, and <strong>PED Solar Portal</strong>.
              </p>
            </div>

            {/* Quick 1-Click Sample Bill Buttons */}
            <div className="flex flex-wrap gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => handleSampleBillPreset('sample_tn_rooftop_home')}
                disabled={isExtractingBill}
                className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold px-2.5 py-1.5 rounded-xl text-xs flex items-center space-x-1.5 transition disabled:opacity-50"
              >
                <Home className="w-3.5 h-3.5 text-amber-600" />
                <span>TN Home (5 kW)</span>
              </button>
              <button
                type="button"
                onClick={() => handleSampleBillPreset('sample_tn_rooftop_rwa')}
                disabled={isExtractingBill}
                className="bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-300 font-bold px-2.5 py-1.5 rounded-xl text-xs flex items-center space-x-1.5 transition disabled:opacity-50"
              >
                <Building2 className="w-3.5 h-3.5 text-teal-700" />
                <span>TN RWA (45 kW)</span>
              </button>
              <button
                type="button"
                onClick={() => handleSampleBillPreset('sample_py_rooftop_home')}
                disabled={isExtractingBill}
                className="bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-300 font-bold px-2.5 py-1.5 rounded-xl text-xs flex items-center space-x-1.5 transition disabled:opacity-50"
              >
                <Home className="w-3.5 h-3.5 text-sky-600" />
                <span>Pondy Villa (5 kW)</span>
              </button>
              <button
                type="button"
                onClick={() => handleSampleBillPreset('sample_py_rooftop_rwa')}
                disabled={isExtractingBill}
                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold px-2.5 py-1.5 rounded-xl text-xs flex items-center space-x-1.5 transition disabled:opacity-50"
              >
                <Building2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>Pondy RWA (30 kW)</span>
              </button>
            </div>
          </div>

          {/* Upload Dropzone & Processing Indicator */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7">
              <label className="border-2 border-dashed border-slate-300 hover:border-teal-500 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition bg-slate-50/50 hover:bg-teal-50/20 group">
                <input
                  type="file"
                  accept="application/pdf,image/png,image/jpeg"
                  onChange={handleBillFileUpload}
                  className="hidden"
                />
                <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center text-teal-600 group-hover:scale-110 transition mb-3 border border-slate-200">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <span className="font-bold text-sm text-slate-800">
                  Click to Browse or Drag & Drop TANGEDCO / PED / TSSPDCL Bill
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  Supports PDF, PNG, JPG (e.g. EB white meter card, online PDF receipt, or HT/LT bill)
                </span>
                {uploadedBillFileName && (
                  <span className="inline-flex items-center space-x-1.5 bg-teal-100 text-teal-800 text-xs font-semibold px-3 py-1 rounded-full mt-3">
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>Attached: {uploadedBillFileName}</span>
                  </span>
                )}
              </label>
            </div>

            <div className="md:col-span-5 space-y-3">
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs space-y-2">
                <div className="font-bold text-slate-800 flex items-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Why Upload Your Electricity Bill?</span>
                </div>
                <ul className="space-y-1.5 text-slate-600 text-[11px]">
                  <li className="flex items-start space-x-1.5">
                    <span className="text-teal-600 font-bold">•</span>
                    <span><strong>Accurate Sizing:</strong> Computes capacity matched to your sanctioned load and tier-3 peak consumption slabs.</span>
                  </li>
                  <li className="flex items-start space-x-1.5">
                    <span className="text-teal-600 font-bold">•</span>
                    <span><strong>PM Surya Ghar Portal Auto-Fill:</strong> The EPC uses verified Service No. to initiate your central DBT application.</span>
                  </li>
                  <li className="flex items-start space-x-1.5">
                    <span className="text-teal-600 font-bold">•</span>
                    <span><strong>TANGEDCO Net Metering Sanction:</strong> Pre-populates Technical Feasibility Report (TFR) for distribution circle clearance.</span>
                  </li>
                </ul>
              </div>

              {isExtractingBill && (
                <div className="bg-teal-50 border border-teal-200 text-teal-800 p-3 rounded-xl flex items-center space-x-3 text-xs">
                  <div className="w-5 h-5 border-2 border-teal-600 border-t-transparent rounded-full animate-spin flex-shrink-0" />
                  <span>Analyzing Bill... Reading TANGEDCO Consumer ID, Connected Load & Units</span>
                </div>
              )}

              {billNotice && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl flex items-center space-x-2 text-xs font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{billNotice}</span>
                </div>
              )}
            </div>
          </div>

          {/* Extracted Bill Details Showcase Badge */}
          {extractedBill && (
            <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 border border-emerald-300 rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="p-1.5 bg-emerald-600 text-white rounded-lg">
                    <Check className="w-4 h-4" />
                  </span>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900">
                      Verified Bill Data Attached for EPC Portal Filing
                    </h4>
                    <span className="text-xs text-slate-500">
                      State: {extractedBill.state} • Discom: {extractedBill.discomName}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold bg-white text-emerald-700 px-3 py-1 rounded-lg border border-emerald-300">
                  Service #{extractedBill.consumerNumber}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 pt-2">
                <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/80">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Consumer Name</span>
                  <span className="font-bold text-xs text-slate-900 truncate block" title={extractedBill.consumerName}>
                    {extractedBill.consumerName}
                  </span>
                </div>
                <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/80">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Sanctioned Load</span>
                  <span className="font-bold text-xs text-teal-800">
                    {extractedBill.contractDemandKva} kW
                  </span>
                </div>
                <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/80">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Tariff Category</span>
                  <span className="font-bold text-xs text-slate-800 truncate block" title={extractedBill.tariffCategory}>
                    {extractedBill.tariffCategory}
                  </span>
                </div>
                <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/80">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Monthly Units</span>
                  <span className="font-bold text-xs text-amber-700">
                    {extractedBill.monthlyUnitsKwh.toLocaleString('en-IN')} kWh
                  </span>
                </div>
                <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/80">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Monthly Bill</span>
                  <span className="font-bold text-xs text-slate-900">
                    ₹{extractedBill.totalBillInr.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/80">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Portal Status</span>
                  <span className="font-bold text-[11px] text-emerald-700">
                    Dossier Ready
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Calculator & Live Results */}
      <div id="calculator-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Calculator Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center space-x-2.5">
                  <Calculator className="w-5 h-5 text-teal-600" />
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {applicantType === 'APARTMENT_RWA' 
                      ? 'Apartment RWA Common Area Sizing' 
                      : applicantType === 'INDIVIDUAL' 
                      ? 'Home Solar Feasibility' 
                      : 'Rooftop System Sizing'}
                  </h2>
                </div>
                <span className="text-xs bg-slate-100 font-semibold text-slate-600 px-2.5 py-1 rounded-full">
                  Tamil Nadu (TANGEDCO)
                </span>
              </div>

              {/* Monthly Electricity Bill */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    {applicantType === 'APARTMENT_RWA' 
                      ? 'Monthly Common Area Bill (Lifts, STP, Lighting, Pumps)' 
                      : 'Average Monthly EB Bill (₹)'}
                  </label>
                  <span className="text-sm font-black text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded border border-teal-200">
                    ₹{monthlyBillInr.toLocaleString('en-IN')} / mo
                  </span>
                </div>
                <input
                  type="range"
                  min={applicantType === 'INDIVIDUAL' || applicantType === 'APARTMENT_OWNER' ? 1000 : 10000}
                  max={applicantType === 'INDIVIDUAL' || applicantType === 'APARTMENT_OWNER' ? 25000 : 500000}
                  step={applicantType === 'INDIVIDUAL' || applicantType === 'APARTMENT_OWNER' ? 500 : 5000}
                  value={monthlyBillInr}
                  onChange={(e) => setMonthlyBillInr(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>{applicantType === 'APARTMENT_RWA' ? '₹10,000' : '₹1,000'}</span>
                  <span>{applicantType === 'APARTMENT_RWA' ? '₹2,50,000' : '₹12,000'}</span>
                  <span>{applicantType === 'APARTMENT_RWA' ? '₹5,00,000' : '₹25,000'}</span>
                </div>
              </div>

              {/* Available Roof Area */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Estimated Shadow-Free Roof Area (sq. ft)
                  </label>
                  <span className="text-sm font-bold text-slate-800">
                    {availableRoofAreaSqFt.toLocaleString('en-IN')} sq. ft
                  </span>
                </div>
                <input
                  type="range"
                  min={applicantType === 'INDIVIDUAL' || applicantType === 'APARTMENT_OWNER' ? 100 : 500}
                  max={applicantType === 'INDIVIDUAL' || applicantType === 'APARTMENT_OWNER' ? 2000 : 40000}
                  step={applicantType === 'INDIVIDUAL' || applicantType === 'APARTMENT_OWNER' ? 50 : 500}
                  value={availableRoofAreaSqFt}
                  onChange={(e) => setAvailableRoofAreaSqFt(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <p className="text-[11px] text-slate-500">
                  Tip: 1 kWp of Tier-1 solar requires approx 80 - 100 sq. ft of shadow-free terrace space in Tamil Nadu.
                </p>
              </div>

              {/* Location & Roof Details */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tamil Nadu City / District
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full text-xs font-semibold border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  >
                    <option value="Coimbatore">Coimbatore (Kongu Belt)</option>
                    <option value="Chennai">Chennai (Greater Metro)</option>
                    <option value="Madurai">Madurai (Southern Hub)</option>
                    <option value="Trichy">Tiruchirappalli (Trichy)</option>
                    <option value="Salem">Salem</option>
                    <option value="Tiruppur">Tiruppur</option>
                    <option value="Erode">Erode</option>
                    <option value="Chengalpattu">Chengalpattu / OMR</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Roof Construction
                  </label>
                  <select
                    value={roofType}
                    onChange={(e) => setRoofType(e.target.value as any)}
                    className="w-full text-xs font-semibold border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  >
                    <option value="RCC_FLAT">RCC Flat Terrace</option>
                    <option value="SLOPED_SHEET">Sloped Metal Sheet (GI/Colour)</option>
                    <option value="TILED">Clay Tiled / Mangalore Tiles</option>
                    <option value="OTHER">Elevated Super-Structure</option>
                  </select>
                </div>
              </div>

              {/* TANGEDCO Tariff Context Card */}
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 text-xs space-y-1.5">
                <div className="flex items-center space-x-1.5 font-bold text-slate-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>
                    {applicantType === 'APARTMENT_RWA' 
                      ? 'TANGEDCO Tariff 1D (Apartment Common Services)' 
                      : 'TANGEDCO Tariff 1A (Domestic LT)'}
                  </span>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  {applicantType === 'APARTMENT_RWA'
                    ? 'Apartment common utilities are billed at flat ~₹8.15 / kWh. Rooftop solar net-metering offsets high-cost grid imports first, yielding fastest payback in high-rise societies.'
                    : 'Domestic slabs range from ₹4.50 to ₹9.00 / kWh with bi-monthly billing. Net metering offsets tier-3 peak consumption.'}
                </p>
              </div>

              <button
                onClick={() => {
                  setSelectedVendorForProposal(null);
                  setShowProposalModal(true);
                }}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-xl shadow-md shadow-teal-600/20 text-sm flex items-center justify-center space-x-2 transition"
              >
                <span>Request Free Site Survey & 3 EPC Quotes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Economics & Payback Dashboard */}
          <div className="lg:col-span-7 space-y-6">
            {isCalculating ? (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center space-y-3">
                <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Computing TANGEDCO Feasibility & PM Surya Ghar Subsidy...
                </p>
              </div>
            ) : economics ? (
              <div className="space-y-6">
                {/* Main Results Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="bg-gradient-to-r from-navy-900 to-navy-800 text-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-mono tracking-wider text-teal-400 uppercase font-semibold">
                          Recommended Capacity Sizing
                        </span>
                        <div className="flex items-baseline space-x-2 mt-0.5">
                          <span className="text-3xl sm:text-4xl font-black text-white">{economics.capacityKw} kWp</span>
                          <span className="text-slate-300 text-xs font-medium">On-Grid Rooftop Solar</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-slate-300 block">Est. Monthly Generation</span>
                        <span className="text-xl sm:text-2xl font-bold text-amber-300">
                          ~{economics.monthlyGenUnits.toLocaleString('en-IN')} kWh/mo
                        </span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          {economics.annualGenUnits.toLocaleString('en-IN')} units / year
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing & Subsidy Breakdown Grid */}
                  <div className="p-6 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                        <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider block">
                          Turnkey Benchmark Cost
                        </span>
                        <div className="text-xl font-black text-slate-900 mt-1">
                          ₹{economics.grossTurnkeyCost.toLocaleString('en-IN')}
                        </div>
                        <span className="text-[11px] text-slate-400 mt-0.5 block">
                          ~₹{(economics.grossTurnkeyCost / economics.capacityKw).toLocaleString('en-IN')}/kW turnkey
                        </span>
                      </div>

                      <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] text-emerald-800 uppercase font-bold tracking-wider">
                            Central Subsidy
                          </span>
                          <span className="text-[9px] bg-emerald-600 text-white font-extrabold px-1.5 py-0.2 rounded">
                            DBT
                          </span>
                        </div>
                        <div className="text-xl font-black text-emerald-700 mt-1">
                          - ₹{economics.centralSubsidyInr.toLocaleString('en-IN')}
                        </div>
                        <span className="text-[11px] text-emerald-600 mt-0.5 block truncate" title={economics.subsidyProgram || 'PM Surya Ghar'}>
                          {(economics.subsidyProgram || 'PM Surya Ghar: Subsidy').split(':')[0]}
                        </span>
                      </div>

                      <div className="bg-teal-50/70 rounded-xl p-4 border border-teal-300">
                        <span className="text-[11px] text-teal-900 uppercase font-bold tracking-wider block">
                          Net Out-of-Pocket
                        </span>
                        <div className="text-2xl font-black text-teal-800 mt-1">
                          ₹{economics.netPayableInr.toLocaleString('en-IN')}
                        </div>
                        <span className="text-[11px] text-teal-600 font-semibold mt-0.5 block">
                          Payback: {economics.paybackYears} Years
                        </span>
                      </div>
                    </div>

                    {/* Financial Return Metric Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                      <div className="flex items-start space-x-3">
                        <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
                          <TrendingUp className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs text-slate-500 font-medium">Monthly Bill Reduction</div>
                          <div className="text-lg font-bold text-slate-900">
                            ₹{economics.monthlySavingsInr.toLocaleString('en-IN')} / mo
                          </div>
                          <div className="text-[11px] text-emerald-600 font-semibold">
                            ₹{economics.annualSavingsInr.toLocaleString('en-IN')} / year
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3">
                        <div className="p-2 bg-sky-100 text-sky-700 rounded-lg">
                          <Zap className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs text-slate-500 font-medium">25-Year Net Savings</div>
                          <div className="text-lg font-bold text-slate-900">
                            ₹{(economics.lifetime25YrSavingsInr / 100000).toFixed(2)} Lakhs
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Assumes 3% annual grid escalation
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3">
                        <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
                          <Leaf className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs text-slate-500 font-medium">CO2 Clean Offset</div>
                          <div className="text-lg font-bold text-slate-900">
                            {economics.annualCo2MitigationTonnes} Tonnes
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Equivalent to planting ~{Math.round(economics.annualCo2MitigationTonnes * 16)} trees/yr
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Subsidy Information Callout */}
                    <div className="bg-amber-50/70 border border-amber-200/90 rounded-xl p-4 flex items-start space-x-3">
                      <Sparkles className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div className="text-xs space-y-1">
                        <div className="font-bold text-amber-900">
                          {economics.subsidyProgram}
                        </div>
                        <p className="text-amber-800 leading-relaxed text-[11px]">
                          {applicantType === 'APARTMENT_RWA' ? (
                            <>
                              Apartment Resident Welfare Associations (RWAs) in Tamil Nadu qualify for <strong className="font-semibold">₹18,000 per kW central subsidy</strong> up to 500 kW capacity for lighting, water pumping, sewage treatment plants, and lifts under the National PM Surya Ghar Scheme.
                            </>
                          ) : applicantType === 'INDIVIDUAL' || applicantType === 'APARTMENT_OWNER' ? (
                            <>
                              Direct Benefit Transfer (DBT) is credited straight into your bank account via the National Rooftop Portal within 30 days of TANGEDCO bi-directional meter commissioning.
                            </>
                          ) : (
                            <>
                              Commercial units benefit from 40% accelerated depreciation in Year 1 under Section 32 of the Income Tax Act, plus concessional priority sector green credit.
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <button
                        onClick={() => {
                          setSelectedVendorForProposal(null);
                          setShowProposalModal(true);
                        }}
                        className="flex-1 bg-navy-900 hover:bg-navy-800 text-white font-bold py-3 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 transition shadow-sm"
                      >
                        <FileCheck className="w-4 h-4 text-teal-400" />
                        <span>Forward Feasibility & Bill to Empanelled EPCs</span>
                      </button>
                      
                      {applicantType === 'APARTMENT_RWA' && (
                        <button
                          onClick={() => {
                            const aptCampaign = campaigns.find(c => c.id === 'cmp-tn-apt-01') || campaigns[0];
                            setSelectedCampaign(aptCampaign);
                            setShowCampaignModal(true);
                          }}
                          className="bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-300 font-bold py-3 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 transition"
                        >
                          <Building2 className="w-4 h-4 text-teal-600" />
                          <span>Join RWA Community Campaign</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Active Promotional Campaigns Section */}
      <div id="campaigns-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-1 bg-amber-500/20 text-amber-600 rounded-md">
                <Sparkles className="w-4 h-4" />
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Active Tamil Nadu & Puducherry Promotional Campaigns
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Bulk aggregation drives and exclusive community subsidies negotiated for Tamil Nadu & Puducherry residents.
            </p>
          </div>
          <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
            {campaigns.length} Active Campaigns in TN & PY
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {campaigns.map((camp) => (
            <div 
              key={camp.id}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
            >
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded">
                    {camp.targetAudience}
                  </span>
                  <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-bold">
                    {camp.discountOffer}
                  </span>
                </div>

                <div>
                  <h3 className="font-extrabold text-base text-slate-900 leading-snug">{camp.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{camp.tagline || (camp as any).bannerHighlight}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {((camp.highlights || (camp as any).benefits || []) as string[]).map((h, idx) => (
                    <div key={idx} className="flex items-start space-x-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 flex-shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/70 text-[11px] space-y-1">
                  <div className="flex justify-between text-slate-500">
                    <span>Coverage:</span>
                    <span className="font-semibold text-slate-800">{camp.coverageArea || (camp as any).region || 'Tamil Nadu'}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Valid Till:</span>
                    <span className="font-semibold text-slate-800">{camp.validTill || (camp as any).expiryDate || 'Active'}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0">
                <button
                  onClick={() => {
                    setSelectedCampaign(camp);
                    setShowCampaignModal(true);
                  }}
                  className="w-full bg-navy-900 hover:bg-navy-800 text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition"
                >
                  <span>{camp.ctaText || 'Join Campaign'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Empanelled EPC Contractors Directory */}
      <div id="epc-directory" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-1 bg-teal-500/20 text-teal-600 rounded-md">
                <Award className="w-4 h-4" />
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                PM Surya Ghar Registered & Empanelled Rooftop EPC Vendors
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Official MNRE PM Surya Ghar registered vendors across Tamil Nadu, Telangana & Puducherry with direct contact details.
            </p>
          </div>
          <a
            href="https://pmsuryaghar.gov.in/#/registered-vendors"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-2 rounded-xl flex items-center space-x-1.5 transition"
          >
            <span>Verify on MNRE Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* PM Surya Ghar State, District & Vendor Dropdown Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* State Dropdown */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                1. Select State / UT
              </label>
              <select
                value={selectedStateFilter}
                onChange={(e) => {
                  setSelectedStateFilter(e.target.value);
                  setSelectedDistrictFilter('ALL');
                  setSelectedDropdownVendorId('');
                }}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="ALL">All States (TN, TG, PY)</option>
                <option value="Tamil Nadu">TAMIL NADU</option>
                <option value="Telangana">TELANGANA</option>
                <option value="Puducherry">PUDUCHERRY</option>
              </select>
            </div>

            {/* District Dropdown */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                2. Select District / Hub
              </label>
              <select
                value={selectedDistrictFilter}
                onChange={(e) => {
                  setSelectedDistrictFilter(e.target.value);
                  setSelectedDropdownVendorId('');
                }}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="ALL">All Districts</option>
                {selectedStateFilter === 'Telangana' ? (
                  <>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Rangareddy">Rangareddy</option>
                  </>
                ) : selectedStateFilter === 'Puducherry' ? (
                  <>
                    <option value="Puducherry">Puducherry</option>
                    <option value="Karaikal">Karaikal</option>
                  </>
                ) : (
                  <>
                    <option value="Chennai">Chennai</option>
                    <option value="Coimbatore">Coimbatore</option>
                    <option value="Chengalpattu">Chengalpattu</option>
                    <option value="Kanchipuram">Kanchipuram</option>
                    <option value="Madurai">Madurai</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Puducherry">Puducherry</option>
                  </>
                )}
              </select>
            </div>

            {/* Vendor Selection Dropdown */}
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                3. Quick Select Registered Vendor ({filteredVendors.length} Found)
              </label>
              <select
                value={selectedDropdownVendorId}
                onChange={(e) => setSelectedDropdownVendorId(e.target.value)}
                className="w-full px-3 py-2.5 bg-teal-50/50 border border-teal-300 rounded-xl text-xs font-bold text-navy-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="">-- Choose a PM Surya Ghar Vendor to View Full Contact & Details --</option>
                {filteredVendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} — {v.registeredCity} (★{v.rating} | {v.rooftopProjectsCompleted} installs | {v.phone})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Search input + District Quick Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={vendorSearchQuery}
                onChange={(e) => setVendorSearchQuery(e.target.value)}
                placeholder="Search vendor name, contact person, or city..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['ALL', 'Chennai', 'Coimbatore', 'Hyderabad', 'Puducherry'].map((dist) => (
                <button
                  key={dist}
                  onClick={() => {
                    setSelectedDistrictFilter(dist);
                    setSelectedDropdownVendorId('');
                  }}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition border ${
                    selectedDistrictFilter === dist
                      ? 'bg-navy-900 text-white border-navy-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {dist === 'ALL' ? 'All Hubs' : dist}
                </button>
              ))}
            </div>
          </div>

          {/* Selected Vendor Instant Details Card (when chosen from dropdown) */}
          {selectedDropdownVendor && (
            <div className="mt-4 bg-gradient-to-br from-slate-900 via-navy-900 to-teal-950 text-white rounded-2xl p-5 border border-teal-500/40 shadow-lg space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded uppercase">
                      PM Surya Ghar Registered
                    </span>
                    <span className="text-[11px] text-amber-300 font-bold">
                      ★ {selectedDropdownVendor.rating}/5 ({selectedDropdownVendor.reviewCount} reviews)
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-white mt-1">{selectedDropdownVendor.name}</h3>
                  <p className="text-xs text-teal-300">
                    Contact Representative: <strong className="text-white">{selectedDropdownVendor.contactPerson || selectedDropdownVendor.tradeName}</strong>
                  </p>
                </div>

                <button
                  onClick={() => {
                    setSelectedVendorForProposal(selectedDropdownVendor.id);
                    setShowProposalModal(true);
                  }}
                  className="px-4 py-2.5 bg-teal-500 hover:bg-teal-400 text-navy-950 font-extrabold rounded-xl text-xs transition flex items-center space-x-1.5 shadow-sm"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>Request Quote from This Vendor</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Phone Number</span>
                  <a href={`tel:${selectedDropdownVendor.phone}`} className="text-sm font-bold text-teal-300 hover:underline flex items-center space-x-1.5 mt-0.5">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{selectedDropdownVendor.phone}</span>
                  </a>
                </div>

                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Email Address</span>
                  <a href={`mailto:${selectedDropdownVendor.contactEmail}`} className="text-xs font-bold text-white hover:text-teal-300 break-all flex items-center space-x-1.5 mt-1">
                    <Mail className="w-3.5 h-3.5 flex-shrink-0 text-teal-400" />
                    <span>{selectedDropdownVendor.contactEmail}</span>
                  </a>
                </div>

                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Registered Hub / Location</span>
                  <span className="text-xs font-semibold text-slate-200 flex items-start space-x-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-teal-400 mt-0.5" />
                    <span>{selectedDropdownVendor.headquarters}</span>
                  </span>
                </div>

                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">PM Surya Ghar Track Record</span>
                  <div className="text-xs font-bold text-white mt-1">
                    {selectedDropdownVendor.rooftopProjectsCompleted} Installations ({selectedDropdownVendor.installedCapacityKwp || Math.round(selectedDropdownVendor.totalInstalledCapacityMw * 1000)} kWp)
                  </div>
                </div>
              </div>

              {selectedDropdownVendor.brands && selectedDropdownVendor.brands.length > 0 && (
                <div className="text-[11px] text-slate-300 flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-slate-400 font-semibold">Registered Brands:</span>
                  {selectedDropdownVendor.brands.map((b, i) => (
                    <span key={i} className="bg-slate-800 border border-slate-700 text-teal-300 px-2 py-0.5 rounded font-semibold">
                      {b}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Vendors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVendors.map((vendor) => (
            <div 
              key={vendor.id}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
            >
              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                      {vendor.registeredCity} • {vendor.state || 'Tamil Nadu'}
                    </span>
                    <h3 className="font-extrabold text-base text-slate-900 mt-1 leading-snug">
                      {vendor.name}
                    </h3>
                    <span className="text-xs font-semibold text-slate-500">
                      Contact: <strong className="text-slate-800">{vendor.contactPerson || vendor.tradeName}</strong>
                    </span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="inline-flex items-center space-x-1 bg-amber-50 text-amber-800 px-2 py-0.5 rounded border border-amber-200 font-bold text-xs">
                      <span>★</span>
                      <span>{vendor.rating}</span>
                      <span className="text-slate-400 font-normal">({vendor.reviewCount})</span>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-mono">
                  {vendor.badge}
                </div>

                {/* Direct Contact & Registered Location Box */}
                <div className="bg-teal-50/40 border border-teal-100 rounded-xl p-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <a href={`tel:${vendor.phone}`} className="font-bold text-teal-800 hover:underline flex items-center space-x-1.5">
                      <Phone className="w-3.5 h-3.5 text-teal-600" />
                      <span>{vendor.phone}</span>
                    </a>
                    <span className="text-[10px] bg-white border border-teal-200 text-teal-700 px-1.5 py-0.5 rounded font-semibold">
                      MNRE Verified
                    </span>
                  </div>
                  <div className="flex items-center space-x-1.5 text-[11px] text-slate-700 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <a href={`mailto:${vendor.contactEmail}`} className="hover:text-teal-700 truncate">
                      {vendor.contactEmail}
                    </a>
                  </div>
                  <div className="flex items-start space-x-1.5 text-[11px] text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{vendor.headquarters}</span>
                  </div>
                </div>

                {/* Vendor Stats */}
                <div className="grid grid-cols-3 gap-2 text-center py-2 border-y border-slate-100">
                  <div>
                    <div className="text-sm font-bold text-slate-800">{vendor.experienceYears}+ Yrs</div>
                    <div className="text-[10px] text-slate-400 uppercase">Experience</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">{vendor.rooftopProjectsCompleted}+</div>
                    <div className="text-[10px] text-slate-400 uppercase">Installs</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-teal-700">
                      {vendor.installedCapacityKwp ? `${vendor.installedCapacityKwp} kWp` : `${vendor.totalInstalledCapacityMw} MW`}
                    </div>
                    <div className="text-[10px] text-slate-400 uppercase">Installed</div>
                  </div>
                </div>

                {/* Covered Districts */}
                <div className="text-xs space-y-1">
                  <div className="text-slate-400 text-[11px] font-medium">Covered Districts:</div>
                  <div className="flex flex-wrap gap-1">
                    {(vendor.coveredDistricts || []).map((d, i) => (
                      <span key={i} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Pricing & Warranties */}
                <div className="text-[11px] bg-slate-50 p-3 rounded-xl border border-slate-200/60 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Benchmark Turnkey Rate:</span>
                    <span className="font-bold text-slate-800">₹{vendor.turnkeyRatePerWattInr}/Wp (₹{vendor.turnkeyRatePerWattInr * 1000}/kW)</span>
                  </div>
                  <div className="text-slate-600 text-[10px] leading-tight pt-1 border-t border-slate-200/50">
                    <strong className="text-slate-700">Warranty:</strong> {vendor.warrantyOffered}
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0">
                <button
                  onClick={() => {
                    setSelectedVendorForProposal(vendor.id);
                    setShowProposalModal(true);
                  }}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  <span>Request Quote from {vendor.tradeName}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* TANGEDCO Net Metering & Feasibility Workflow Guide */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-black text-slate-900">
              Tamil Nadu Rooftop Solar & TANGEDCO Net Metering Process
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Electricity Bazaar coordinates the complete end-to-end liaison with TANGEDCO and CEIG for smooth approval.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
              <div className="w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center font-black text-xs">
                1
              </div>
              <h4 className="font-bold text-sm text-slate-900">Feasibility & TFR Filing</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Empanelled EPC inspects roof orientation, sanctions load check, and files online Technical Feasibility Report (TFR) with TANGEDCO.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
              <div className="w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center font-black text-xs">
                2
              </div>
              <h4 className="font-bold text-sm text-slate-900">EPC Turnkey Installation</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Supply of DCR compliant ALMM mono-PERC / bifacial solar modules, Tier-1 inverters, wind-resistant aluminium mounting structures, and AC/DC protection.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
              <div className="w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center font-black text-xs">
                3
              </div>
              <h4 className="font-bold text-sm text-slate-900">CEIG & Bi-directional Net Meter</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                CEIG safety clearance inspection (for systems &gt;10 kW), synchronization test, and replacement of existing meter with TANGEDCO bi-directional net meter.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
              <div className="w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center font-black text-xs">
                4
              </div>
              <h4 className="font-bold text-sm text-slate-900">Direct Subsidy Disbursement</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Commissioning certificate uploaded to the National Portal. PM Surya Ghar DBT subsidy (up to ₹78,000 / ₹18,000/kW) disbursed directly to consumer bank account.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PROPOSAL MODAL */}
      {showProposalModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8">
            <button
              onClick={() => {
                setShowProposalModal(false);
                setSubmittedProposalResult(null);
              }}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 text-lg font-bold"
            >
              ✕
            </button>

            {submittedProposalResult ? (
              <div className="space-y-6 py-2">
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">
                    Application Dossier Generated & Forwarded!
                  </h3>
                  <div className="inline-block bg-slate-100 text-slate-800 font-mono text-xs px-3.5 py-1 rounded-full font-bold">
                    Proposal Code: {submittedProposalResult.proposal.proposalCode}
                  </div>
                </div>

                {/* EPC Application Dossier Breakdown Card */}
                {submittedProposalResult.proposal.dossierForEpc && (
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div className="flex items-center space-x-2">
                        <FileSpreadsheet className="w-5 h-5 text-teal-600" />
                        <span className="font-extrabold text-sm text-slate-900">
                          PM Surya Ghar & TANGEDCO Portal Filing Dossier
                        </span>
                      </div>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                        Ready for Portal Filing
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Consumer Name</span>
                        <span className="font-bold text-slate-800">{submittedProposalResult.proposal.dossierForEpc.consumerName}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Service Connection No.</span>
                        <span className="font-mono font-bold text-slate-800">{submittedProposalResult.proposal.dossierForEpc.consumerNumber}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Sanctioned Load</span>
                        <span className="font-bold text-teal-700">{submittedProposalResult.proposal.dossierForEpc.sanctionedLoadKw} kW</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Proposed Capacity</span>
                        <span className="font-bold text-amber-700">{submittedProposalResult.proposal.dossierForEpc.proposedPlantCapacityKw} kWp</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Central Subsidy</span>
                        <span className="font-bold text-emerald-700">₹{submittedProposalResult.proposal.dossierForEpc.applicableCentralSubsidyInr.toLocaleString('en-IN')}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Bill Attachment</span>
                        <span className="font-bold text-slate-700 flex items-center space-x-1">
                          <Paperclip className="w-3 h-3 text-teal-600" />
                          <span className="truncate">{submittedProposalResult.proposal.dossierForEpc.billFileName || 'Verified'}</span>
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1.5">
                        Portal Filing Checklist Dispatched to Empanelled EPC:
                      </span>
                      <div className="space-y-1">
                        {submittedProposalResult.proposal.dossierForEpc.filingChecklist.map((item, idx) => (
                          <div key={idx} className="flex items-start space-x-1.5 text-[11px] text-slate-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="bg-white rounded-xl p-4 text-left text-xs space-y-2 border border-slate-200 shadow-sm">
                  <div className="font-bold text-slate-800">Assigned Empanelled EPC Contractor(s):</div>
                  {submittedProposalResult.forwardedVendors.map(v => (
                    <div key={v.id} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                      <div>
                        <div className="font-bold text-slate-900">{v.name} ({v.tradeName})</div>
                        <div className="text-[11px] text-slate-500">{v.registeredCity} • {v.phone} • {v.contactEmail}</div>
                      </div>
                      <span className="text-[10px] bg-teal-50 text-teal-700 font-bold px-2 py-0.5 rounded border border-teal-200">
                        Dossier Dispatched
                      </span>
                    </div>
                  ))}
                </div>

                <div className="text-xs text-slate-500 leading-relaxed text-center">
                  The EPC engineer will review your terrace feasibility and file the technical feasibility report (TFR) on the TANGEDCO Portal within 48 hours.
                </div>

                <button
                  onClick={() => {
                    setShowProposalModal(false);
                    setSubmittedProposalResult(null);
                  }}
                  className="w-full bg-navy-900 hover:bg-navy-800 text-white font-bold py-3 rounded-xl text-sm transition shadow-sm"
                >
                  Close & View Dashboard
                </button>
              </div>
            ) : (
              <form onSubmit={handleProposalSubmit} className="space-y-4">
                <div>
                  <span className="text-[11px] font-mono uppercase text-teal-600 font-bold">
                    {selectedVendorForProposal 
                      ? `Empanelled EPC: ${vendors.find(v => v.id === selectedVendorForProposal)?.tradeName}` 
                      : 'Request Site Survey & Fast-Track Subsidy Filing'}
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mt-0.5">
                    {applicantType === 'APARTMENT_RWA' ? 'Apartment RWA Proposal & EPC Subsidy Dossier' : 'Rooftop Solar Proposal Submission'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    System Sizing: <strong className="text-slate-800">{economics?.capacityKw} kWp</strong> • City: <strong className="text-slate-800">{city}</strong>
                  </p>
                </div>

                {/* Attached Bill Notice */}
                {(uploadedBillFileName || extractedBill) && (
                  <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      <Paperclip className="w-4 h-4 text-emerald-700" />
                      <span className="text-emerald-900 font-bold">
                        Attached Bill: {uploadedBillFileName || `TANGEDCO_${extractedBill?.consumerNumber}.pdf`}
                      </span>
                    </div>
                    <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded">
                      Verified
                    </span>
                  </div>
                )}

                <div className="space-y-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Preferred PM Surya Ghar Registered Vendor (Optional)
                    </label>
                    <select
                      value={selectedVendorForProposal || ''}
                      onChange={(e) => setSelectedVendorForProposal(e.target.value || null)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-slate-50 font-semibold text-slate-800 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    >
                      <option value="">Auto-Match Top 3 MNRE Empanelled Vendors in {city}</option>
                      {vendors.map(v => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.registeredCity}, {v.state || 'TN'}) — {v.phone}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name of Applicant / RWA Secretary *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. S. Ramanathan / President RWA"
                      value={proposalFormData.fullName}
                      onChange={(e) => setProposalFormData({ ...proposalFormData, fullName: e.target.value })}
                      className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Contact Phone *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98401 XXXXX"
                        value={proposalFormData.phone}
                        onChange={(e) => setProposalFormData({ ...proposalFormData, phone: e.target.value })}
                        className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="secretary@apartment.demo"
                        value={proposalFormData.email}
                        onChange={(e) => setProposalFormData({ ...proposalFormData, email: e.target.value })}
                        className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {applicantType === 'APARTMENT_RWA' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Apartment / Society Name
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Greenwood Heights"
                          value={proposalFormData.apartmentName}
                          onChange={(e) => setProposalFormData({ ...proposalFormData, apartmentName: e.target.value })}
                          className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Number of Flats / Units
                        </label>
                        <input
                          type="number"
                          value={proposalFormData.numberOfFlats}
                          onChange={(e) => setProposalFormData({ ...proposalFormData, numberOfFlats: Number(e.target.value) })}
                          className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        TANGEDCO EB Service Connection No.
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 03-125-004-981"
                        value={proposalFormData.ebConsumerNumber}
                        onChange={(e) => setProposalFormData({ ...proposalFormData, ebConsumerNumber: e.target.value })}
                        className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Sanctioned Connected Load (kW)
                      </label>
                      <input
                        type="number"
                        placeholder="e.g. 45"
                        value={proposalFormData.sanctionedLoadKw}
                        onChange={(e) => setProposalFormData({ ...proposalFormData, sanctionedLoadKw: Number(e.target.value) })}
                        className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Commercial Financing Model
                      </label>
                      <select
                        value={proposalFormData.preferredModel}
                        onChange={(e) => setProposalFormData({ ...proposalFormData, preferredModel: e.target.value as any })}
                        className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none bg-white font-medium"
                      >
                        <option value="CAPEX">Direct CAPEX (Own Asset & Claim Central DBT Subsidy)</option>
                        <option value="RESCO_OPEX">Zero-Capex RESCO (PPA at ~₹5.50/unit, ₹0 Investment)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Distribution Utility
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={proposalFormData.discomName}
                        className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-100 text-slate-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Additional Notes / Special Roof Requirements
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Elevated super-structure needed to keep terrace usable for residents."
                      value={proposalFormData.notes}
                      onChange={(e) => setProposalFormData({ ...proposalFormData, notes: e.target.value })}
                      className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmittingProposal}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 transition shadow-md shadow-teal-600/20 disabled:opacity-50"
                  >
                    {isSubmittingProposal ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Submit & Forward Application Dossier to Verified EPCs</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                  <p className="text-[10px] text-slate-500 text-center mt-2">
                    Empanelled EPC will use these verified parameters to file your application on PM Surya Ghar and TANGEDCO portals.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* CAMPAIGN SIGNUP MODAL */}
      {showCampaignModal && selectedCampaign && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative my-8">
            <button
              onClick={() => {
                setShowCampaignModal(false);
                setCampaignSuccessMsg(null);
              }}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 text-lg font-bold"
            >
              ✕
            </button>

            {campaignSuccessMsg ? (
              <div className="space-y-4 text-center py-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-slate-900">Campaign Registration Confirmed!</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{campaignSuccessMsg}</p>
                <button
                  onClick={() => {
                    setShowCampaignModal(false);
                    setCampaignSuccessMsg(null);
                  }}
                  className="w-full bg-navy-900 text-white font-bold py-2.5 rounded-xl text-sm"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleCampaignSignup} className="space-y-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-teal-50 text-teal-700 px-2.5 py-0.5 rounded border border-teal-200">
                    Community Aggregation
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mt-1">{selectedCampaign.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedCampaign.tagline}</p>
                </div>

                <div className="space-y-3 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Apartment / Residential Society Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Orchid Springs RWA, Anna Nagar"
                      value={campaignFormData.societyName}
                      onChange={(e) => setCampaignFormData({ ...campaignFormData, societyName: e.target.value })}
                      className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Society Reg. No (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. TN/CHN/2019/412"
                        value={campaignFormData.associationRegNumber}
                        onChange={(e) => setCampaignFormData({ ...campaignFormData, associationRegNumber: e.target.value })}
                        className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        City / District *
                      </label>
                      <select
                        value={campaignFormData.city}
                        onChange={(e) => setCampaignFormData({ ...campaignFormData, city: e.target.value })}
                        className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      >
                        <option value="Chennai">Chennai</option>
                        <option value="Coimbatore">Coimbatore</option>
                        <option value="Madurai">Madurai</option>
                        <option value="Trichy">Trichy</option>
                        <option value="Salem">Salem</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Secretary / President Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. K. Sundaram"
                        value={campaignFormData.secretaryName}
                        onChange={(e) => setCampaignFormData({ ...campaignFormData, secretaryName: e.target.value })}
                        className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Contact Phone *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 94440 XXXXX"
                        value={campaignFormData.contactPhone}
                        onChange={(e) => setCampaignFormData({ ...campaignFormData, contactPhone: e.target.value })}
                        className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Number of Flats / Units
                      </label>
                      <input
                        type="number"
                        value={campaignFormData.numberOfUnits}
                        onChange={(e) => setCampaignFormData({ ...campaignFormData, numberOfUnits: Number(e.target.value) })}
                        className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Common Load (kW approx)
                      </label>
                      <input
                        type="number"
                        value={campaignFormData.estimatedCommonAreaLoadKw}
                        onChange={(e) => setCampaignFormData({ ...campaignFormData, estimatedCommonAreaLoadKw: Number(e.target.value) })}
                        className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmittingCampaign}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 transition shadow-md shadow-teal-600/20 disabled:opacity-50"
                  >
                    {isSubmittingCampaign ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Register Society for 15% Group Discount</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
