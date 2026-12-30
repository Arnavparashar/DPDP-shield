import { useState, useCallback } from 'react';
import { useApp } from '@/App';
import UploadZone from '@/components/UploadZone';
import ScanButton from '@/components/ScanButton';
import { ArrowDown, ArrowRight, ArrowUpIcon, ScanLine, ShieldCheck, SlidersHorizontal } from 'lucide-react';

const DISCLAIMER =
  'DPDP Shield is a detection aid only. It does not make you DPDP compliant and does not provide legal advice.';

export default function UploadPage() {
  const { runMockScan } = useApp();
  const [text, setText] = useState<string>('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleTextChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    setSelectedFile(null);
  }, []);

  const handleLoadSample = useCallback(() => {
    const sample = `User Aadhaar number is 9876 5432 1011, please verify.
PAN card: ABCDE1234F. Kindly update records.
Contact me at +91 98765 43210 for any queries.
Send logs to support.user@example.co.in and admin@company.org
UPI ID: rahul.sharma@paytm, please send the refund.
IFSC code for the branch is HDFC0001234.
Bank account number 1234567890 has been credited.
Card ending 4532 0123 4567 8901 was used.
The employee name is Priya Sharma and she joined last week.
Order ID ORD-9876543210 was shipped on Monday.`;
    setText(sample);
    setFileName('sample-data.txt');
    setSelectedFile(null);
  }, []);

  const handleScan = useCallback(() => {
    const t = text.trim();
    if (!t) return;
    runMockScan(t, fileName, selectedFile);
  }, [text, fileName, selectedFile, runMockScan]);

  const canScan = text.trim().length > 0 || selectedFile !== null;
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="w-full max-w-none mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 py-7">
        <header className="flex items-center justify-between border-b border-gray-800 pb-5 mb-16">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-brand-600 text-on-accent flex items-center justify-center font-black">D</div>
            <span className="text-xl font-bold tracking-tight">DPDP Shield</span>
          </div>
          <nav className="hidden md:flex items-center gap-7 text-sm text-gray-500">
            <button onClick={() => scrollTo('how-it-works')} className="hover:text-gray-900">How it works</button>
            <button onClick={() => scrollTo('detected-types')} className="hover:text-gray-900">Detected data</button>
            <button onClick={() => scrollTo('scanner')} className="text-brand-600 font-semibold hover:text-brand-500">Open scanner</button>
          </nav>
        </header>

        <section className="grid lg:grid-cols-[1.15fr_0.85fr] gap-12 xl:gap-20 items-center pt-10 pb-24 min-h-[52vh]">
          <div>
            <p className="text-brand-600 text-sm font-semibold tracking-[0.18em] uppercase mb-5">Private data deserves a clear view</p>
            <h1 className="text-5xl sm:text-7xl lg:text-[clamp(5rem,8vw,8.5rem)] font-black leading-[0.92] tracking-tight text-gray-900">
              Find the data.<br />
              <span className="text-gray-500">Keep the rest.</span>
            </h1>
          </div>
          <div className="lg:pt-12">
            <p className="text-lg leading-relaxed text-gray-600 max-w-md">
              DPDP Shield scans Indian personal data in prompts and logs, explains what it found, and creates a consistently masked copy.
            </p>
            <p className="text-sm text-orange-300 mt-5 font-medium max-w-md">{DISCLAIMER}</p>
            <div className="flex flex-wrap gap-3 mt-8">
              <button onClick={() => scrollTo('scanner')} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-bold text-on-accent hover:bg-brand-500">
                Open the scanner <ArrowRight className="w-4 h-4" />
              </button>
              <button onClick={() => scrollTo('how-it-works')} className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-5 py-3 text-sm font-semibold text-gray-700 hover:border-brand-500 hover:text-brand-600">
                See how it works <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="grid md:grid-cols-3 gap-px overflow-hidden rounded-xl border border-gray-800 bg-gray-800 mb-20">
          {[
            [ScanLine, '01. Scan', 'Paste text or upload .txt, .csv, or .jsonl input.'],
            [SlidersHorizontal, '02. Understand', 'Review detected types, positions, confidence, and heuristic risk.'],
            [ShieldCheck, '03. Mask', 'Download a consistently masked copy for safer handling.'],
          ].map(([Icon, title, description]) => {
            const StepIcon = Icon as typeof ScanLine;
            return (
              <article key={String(title)} className="bg-panel p-6 sm:p-7">
                <StepIcon className="w-5 h-5 text-brand-600 mb-8" />
                <h2 className="font-bold text-gray-900 mb-2">{String(title)}</h2>
                <p className="text-sm leading-relaxed text-gray-500">{String(description)}</p>
              </article>
            );
          })}
        </section>

        <section id="detected-types" className="mb-20">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-brand-600 font-semibold mb-2">Coverage</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">Built for Indian data formats</h2>
            </div>
            <p className="text-sm text-gray-500 max-w-sm">Detection includes validation-aware checks where applicable and contextual checks for bank accounts.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {['Aadhaar', 'PAN', 'Mobile', 'Email', 'UPI ID', 'IFSC', 'Bank account', 'Card', 'Person name', 'More formats'].map((label) => (
              <div key={label} className="rounded-lg border border-gray-800 bg-panel px-4 py-4 text-sm font-medium text-gray-700">{label}</div>
            ))}
          </div>
        </section>

        <section id="scanner" className="scroll-mt-6 theme-card p-5 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-gray-800 pb-6 mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-brand-600 font-semibold mb-2">Scanner</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Check text or a file</h2>
            </div>
            <p className="text-xs text-gray-500">Processed in memory; raw input is not stored or logged.</p>
          </div>
          <div className="flex flex-col gap-5">
            <div>
              <h2 className="text-sm font-semibold text-gray-700 mb-2">1. Input</h2>
              <p className="text-xs text-gray-500 mb-3">
                Upload a .txt, .csv or .jsonl file, paste text, or load sample data.
              </p>
              <UploadZone onFileChange={(name, content, file) => {
                setFileName(name);
                setText(content);
                setSelectedFile(file);
              }} />
              <div className="mt-4">
                <label className="block text-xs font-medium text-gray-700 mb-1">Or paste text directly</label>
                <textarea
                  className="w-full h-48 rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-colors"
                  value={text}
                  onChange={handleTextChange}
                  placeholder="Paste LLM prompts, logs, or text to scan..."
                />
              </div>
              <button
                onClick={handleLoadSample}
                className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-brand-600 hover:text-brand-500 transition-colors"
              >
                <ArrowUpIcon className="w-4 h-4" /> Load sample data
              </button>
            </div>

            <div className="pt-5 border-t border-gray-800">
              <ScanButton
                label="2. Scan for personal data"
                disabled={!canScan}
                onClick={handleScan}
              />
              <p className="text-xs text-gray-500 mt-2">
                Input is sent to the local backend for detection and masking.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}