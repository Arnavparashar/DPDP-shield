import { Loader2 } from 'lucide-react';

const DISCLAIMER =
  'DPDP Shield is a detection aid only. Results are heuristic and do not establish DPDP compliance.';

export default function ScanPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 rounded-full bg-brand-100 flex items-center justify-center mb-6 animate-pulse">
        <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Scanning for personal data...</h2>
      <p className="text-gray-600 mb-8">Detecting Aadhaar, PAN, phone, email, UPI, IFSC, bank accounts, cards, and names.</p>
      <p className="text-sm text-red-600 font-medium">{DISCLAIMER}</p>
    </div>
  );
}