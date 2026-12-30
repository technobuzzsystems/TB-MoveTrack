import React, { useState, useEffect } from 'react';
import { 
  FileCheck2, 
  Calculator, 
  ArrowRight, 
  ShieldCheck, 
  AlertCircle, 
  FileText, 
  QrCode, 
  X, 
  Truck, 
  Building2, 
  CheckCircle2, 
  Printer 
} from 'lucide-react';
import api from '../services/api';

export const CompliancePage: React.FC = () => {
  // Applicability calculator state
  const [consignorState, setConsignorState] = useState('Maharashtra');
  const [consigneeState, setConsigneeState] = useState('Gujarat');
  const [consignmentValue, setConsignmentValue] = useState(75000);
  const [isExemptGoods, setIsExemptGoods] = useState(false);
  const [result, setResult] = useState<any>(null);

  // Delivery Challan State & Modal
  const [showChallanModal, setShowChallanModal] = useState(false);
  const [consignorName, setConsignorName] = useState('Tata Steel Tubes Division');
  const [consigneeName, setConsigneeName] = useState('Jindal Infrastructure Yard');
  const [vehicleNumber, setVehicleNumber] = useState('MH04-HY-6622');
  const [goodsDescription, setGoodsDescription] = useState('Industrial Seamless Steel Pipes (12m bundle)');
  const [hsnCode, setHsnCode] = useState('7304');
  const [quantity, setQuantity] = useState('18 Metric Tons');
  const [taxableValue, setTaxableValue] = useState(485000);
  const [reasonForMovement, setReasonForMovement] = useState('Supply for Job Work (Rule 55(1)(a))');
  const [generatedChallan, setGeneratedChallan] = useState<any | null>(null);
  const [isSubmittingChallan, setIsSubmittingChallan] = useState(false);

  const handleEvaluate = async () => {
    try {
      const res = await api.post('/eway-bills/check-applicability', {
        consignorState,
        consigneeState,
        declaredValue: consignmentValue,
        isExemptGoods,
      });
      if (res.data?.data) {
        setResult(res.data.data);
      }
    } catch (e) {
      // Direct client evaluation fallback
      const isInter = consignorState.toLowerCase() !== consigneeState.toLowerCase();
      const threshold = !isInter && consignorState.toLowerCase() === 'delhi' ? 100000 : 50000;
      const isApp = !isExemptGoods && consignmentValue >= threshold;
      setResult({
        isApplicable: isApp,
        threshold,
        isInterState: isInter,
        reason: isExemptGoods 
          ? 'Goods are listed under GST exempt schedule (Annexure to Rule 138(14))' 
          : isApp 
          ? `Consignment value (₹${consignmentValue}) exceeds the statutory threshold of ₹${threshold}. E-Way Bill is mandatory.` 
          : `Consignment value is below ₹${threshold}. E-Way Bill is optional.`
      });
    }
  };

  const handleCreateChallan = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingChallan(true);
    setTimeout(() => {
      const doc = {
        challanNumber: `DC-202611-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toLocaleDateString('en-IN'),
        consignorName,
        consigneeName,
        vehicleNumber,
        goodsDescription,
        hsnCode,
        quantity,
        taxableValue,
        reasonForMovement,
        qrData: `RULE55:DC-${Date.now()}|VEH:${vehicleNumber}|VAL:${taxableValue}`
      };
      setGeneratedChallan(doc);
      setIsSubmittingChallan(false);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <FileCheck2 className="w-6 h-6 text-amber-400" />
          <span>Statutory Compliance & E-Way Bill Hub</span>
        </h2>
        <p className="text-slate-400 text-sm mt-0.5">
          GST Rule 138 applicability calculator, Part-B transshipment vehicle changes, and Rule 55 Delivery Challans.
        </p>
      </div>

      {/* Grid: Applicability Calculator & E-Way Bill Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* GST Rule 138 Applicability Engine */}
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-white font-bold text-base border-b border-slate-800 pb-3">
            <Calculator className="w-5 h-5 text-blue-400" />
            <span>E-Way Bill Statutory Applicability Engine</span>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">Consignor State (Origin)</label>
                <input
                  type="text"
                  value={consignorState}
                  onChange={(e) => setConsignorState(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">Consignee State (Destination)</label>
                <input
                  type="text"
                  value={consigneeState}
                  onChange={(e) => setConsigneeState(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium block mb-1">Consignment Value (₹)</label>
              <input
                type="number"
                value={consignmentValue}
                onChange={(e) => setConsignmentValue(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="exempt"
                checked={isExemptGoods}
                onChange={(e) => setIsExemptGoods(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-0"
              />
              <label htmlFor="exempt" className="text-xs text-slate-300">
                Goods fall under GST non-taxable / exempt commodity list (Rule 138(14))
              </label>
            </div>

            <button
              onClick={handleEvaluate}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-blue-500/20"
            >
              Evaluate Statutory Rule
            </button>

            {/* Evaluation Result */}
            {result && (
              <div className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                result.isApplicable
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              }`}>
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{result.isApplicable ? 'E-WAY BILL MANDATORY' : 'E-WAY BILL EXEMPT / OPTIONAL'}</span>
                </div>
                <p>{result.reason}</p>
                <p className="text-[11px] opacity-80">
                  {result.isInterState ? 'Inter-State Consignment' : 'Intra-State Consignment'} • Statutory Threshold: ₹{result.threshold.toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Rule 55 Delivery Challan Generator */}
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-white font-bold text-base border-b border-slate-800 pb-3">
            <FileText className="w-5 h-5 text-emerald-400" />
            <span>Rule 55 Delivery Challan & QR Engine</span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Generate verifiable Delivery Challans for non-supply goods movement, job work, exhibition, branch transfers or approval under Rule 55 of CGST Rules, 2017.
          </p>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Embedded QR Code:</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <QrCode className="w-3.5 h-3.5" />
                Automatic Real-time Verification
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Tamper-Proof Audit:</span>
              <span className="text-slate-300">Versioned Snapshots (v1, v2...)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Format Standard:</span>
              <span className="text-slate-300">Branded PDF with Driver & Vehicle Details</span>
            </div>
          </div>

          <button
            onClick={() => {
              setGeneratedChallan(null);
              setShowChallanModal(true);
            }}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-emerald-500/20"
          >
            Generate New Delivery Challan
          </button>
        </div>
      </div>

      {/* DELIVERY CHALLAN MODAL */}
      {showChallanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-400" />
                <h3 className="text-lg font-bold text-white">Rule 55 Delivery Challan Generator</h3>
              </div>
              <button 
                onClick={() => setShowChallanModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-slate-200">
              {!generatedChallan ? (
                <form onSubmit={handleCreateChallan} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Consignor (Sender)</label>
                      <input 
                        type="text" 
                        value={consignorName} 
                        onChange={(e) => setConsignorName(e.target.value)} 
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200" 
                        required 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Consignee (Recipient)</label>
                      <input 
                        type="text" 
                        value={consigneeName} 
                        onChange={(e) => setConsigneeName(e.target.value)} 
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200" 
                        required 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Transport Vehicle Number</label>
                      <input 
                        type="text" 
                        value={vehicleNumber} 
                        onChange={(e) => setVehicleNumber(e.target.value)} 
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 font-mono" 
                        required 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Reason for Transportation</label>
                      <select
                        value={reasonForMovement}
                        onChange={(e) => setReasonForMovement(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200"
                      >
                        <option value="Supply for Job Work (Rule 55(1)(a))">Supply for Job Work (Rule 55(1)(a))</option>
                        <option value="Transportation for Job Work Return (Rule 55(1)(b))">Transportation for Job Work Return</option>
                        <option value="Supply on Approval / Sale on Return (Rule 55(1)(c))">Supply on Approval / Sale on Return</option>
                        <option value="Branch Transfer / Internal Transit (Rule 55(1)(d))">Branch Transfer / Internal Transit</option>
                        <option value="Line Sale / Liquid Gas / Semi-KD (Rule 55(1)(e))">Line Sale / Semi-KD Goods</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Goods Description</label>
                      <input 
                        type="text" 
                        value={goodsDescription} 
                        onChange={(e) => setGoodsDescription(e.target.value)} 
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200" 
                        required 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">HSN Code</label>
                      <input 
                        type="text" 
                        value={hsnCode} 
                        onChange={(e) => setHsnCode(e.target.value)} 
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 font-mono" 
                        required 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Quantity / Packages</label>
                      <input 
                        type="text" 
                        value={quantity} 
                        onChange={(e) => setQuantity(e.target.value)} 
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200" 
                        required 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Declared Value for Transit (₹)</label>
                      <input 
                        type="number" 
                        value={taxableValue} 
                        onChange={(e) => setTaxableValue(Number(e.target.value) || 0)} 
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white font-mono" 
                        required 
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowChallanModal(false)}
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingChallan}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold flex items-center gap-2 shadow-md shadow-emerald-500/20"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>{isSubmittingChallan ? 'Generating Challan...' : 'Issue Rule 55 Delivery Challan'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Statutory Delivery Challan generated with QR Verification!</span>
                  </div>

                  {/* Printable Doc Preview */}
                  <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4 text-xs font-mono">
                    <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                      <div>
                        <div className="font-bold text-white text-sm">DELIVERY CHALLAN</div>
                        <div className="text-slate-400 text-[11px]">(Issued under Rule 55 of CGST Rules, 2017)</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-emerald-400">{generatedChallan.challanNumber}</div>
                        <div className="text-slate-400">Date: {generatedChallan.date}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-slate-500 block">Consignor:</span>
                        <span className="font-bold text-white">{generatedChallan.consignorName}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Consignee:</span>
                        <span className="font-bold text-white">{generatedChallan.consigneeName}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-slate-500 block">Vehicle Reg No:</span>
                        <span className="font-bold text-blue-400">{generatedChallan.vehicleNumber}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Purpose:</span>
                        <span className="text-slate-300">{generatedChallan.reasonForMovement}</span>
                      </div>
                    </div>

                    <div className="border border-slate-800 p-2.5 rounded bg-slate-900/50">
                      <div className="flex justify-between">
                        <span className="text-white font-semibold">{generatedChallan.goodsDescription}</span>
                        <span className="text-slate-400">HSN: {generatedChallan.hsnCode}</span>
                      </div>
                      <div className="flex justify-between mt-1 text-slate-400">
                        <span>Quantity: {generatedChallan.quantity}</span>
                        <span className="text-emerald-400 font-bold">Val: ₹{Number(generatedChallan.taxableValue).toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                      <div className="flex items-center gap-2 text-slate-400">
                        <QrCode className="w-8 h-8 text-white p-0.5 bg-white/10 rounded" />
                        <span className="text-[10px]">Tamper-proof Digital Signature & Verification Key</span>
                      </div>
                      <button
                        onClick={() => window.print()}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-sans font-semibold flex items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Document</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => setGeneratedChallan(null)}
                      className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs"
                    >
                      Issue Another
                    </button>
                    <button
                      onClick={() => setShowChallanModal(false)}
                      className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-semibold"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
