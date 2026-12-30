import { useApp } from '@/App';
import { ArrowLeft } from 'lucide-react';
import type { Finding } from '@/types';

const TYPE_COLORS: Record<string, string> = {
  AADHAAR: 'bg-red-50 text-red-700 border-red-200',
  PAN: 'bg-orange-50 text-orange-700 border-orange-200',
  PHONE: 'bg-amber-50 text-amber-700 border-amber-200',
  EMAIL: 'bg-blue-50 text-blue-700 border-blue-200',
  UPI: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  IFSC: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  BANK_ACCOUNT: 'bg-rose-50 text-rose-700 border-rose-200',
  CARD: 'bg-pink-50 text-pink-700 border-pink-200',
  NAME: 'bg-violet-50 text-violet-700 border-violet-200',
};

export default function RecordViewPage() {
  const { scanResult, selectedRecordId, setPage } = useApp();
  if (!scanResult) return null;

  const record = scanResult.records.find((item) => item.id === selectedRecordId)
    || scanResult.records[0];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setPage('dashboard')}
          className="flex items-center gap-2 text-sm text-brand-600 hover:text-brand-500"
        >
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Record view</h1>
          <p className="text-gray-600">Record #{record.id.replace('rec-', '')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Original */}
        <div className="bg-white rounded-xl shadow border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-gray-400" />
            <span className="text-sm font-medium text-gray-700">Original text</span>
          </div>
          <div className="font-mono text-sm text-gray-800 bg-gray-50 rounded-lg p-4 border border-gray-100 whitespace-pre-wrap break-words">
            <HighlightedText text={record.original} findings={record.findings} />
          </div>
        </div>

        {/* Masked */}
        <div className="bg-white rounded-xl shadow border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-green-400" />
            <span className="text-sm font-medium text-green-700">Masked text</span>
          </div>
          <div className="font-mono text-sm text-gray-800 bg-green-50 rounded-lg p-4 border border-green-100 whitespace-pre-wrap break-words">
            <MaskedHighlightedText text={record.masked} findings={record.findings} />
          </div>
        </div>
      </div>

      {/* Findings */}
      <div className="bg-white rounded-xl shadow border border-gray-200 p-6 mt-8">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Findings ({record.findings.length})</h2>
        {record.findings.length === 0 ? (
          <p className="text-gray-500 text-sm">No personal data detected in this record.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {record.findings.map((f) => (
              <div key={f.id} className={`finding-pill ${TYPE_COLORS[f.type]}`} title={f.text}>
                {f.type} {f.masked}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Risk score */}
      <div className="mt-6 bg-white rounded-xl shadow border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold text-gray-700">Risk score</h2>
            <p className="text-xs text-gray-500">This tool’s heuristic, not a DPDP legal category</p>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-bold ${
            record.riskScore === 'High' ? 'bg-red-100 text-red-700 border border-red-200' :
            record.riskScore === 'Medium' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
            'bg-green-100 text-green-700 border border-green-200'
          }`}>
            {record.riskScore}
          </div>
        </div>
        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
          {record.riskReasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-gray-400 text-center mt-6">
        DPDP Shield v1 — Detection aid. Not a compliance tool.
      </p>
    </div>
  );
}

function HighlightedText({ text, findings }: { text: string; findings: Finding[] }) {
  const sorted = [...findings].sort((a, b) => a.start - b.start);
  const parts: React.ReactNode[] = [];
  let cursor = 0;

  sorted.forEach((finding, index) => {
    if (finding.start < cursor || finding.start > text.length || finding.end > text.length) return;
    if (finding.start > cursor) parts.push(text.slice(cursor, finding.start));
    parts.push(
      <mark
        key={`${finding.id}-${index}`}
        className="rounded-sm bg-orange-300/25 text-inherit px-0.5 ring-1 ring-brand-500"
        title={`${finding.type}: ${finding.text}`}
      >
        {text.slice(finding.start, finding.end)}
      </mark>,
    );
    cursor = finding.end;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
}

function MaskedHighlightedText({ text, findings }: { text: string; findings: Finding[] }) {
  const parts: React.ReactNode[] = [];
  let cursor = 0;

  findings.forEach((finding, index) => {
    const tokenStart = text.indexOf(finding.masked, cursor);
    if (tokenStart === -1) return;
    if (tokenStart > cursor) parts.push(text.slice(cursor, tokenStart));
    parts.push(
      <mark
        key={`${finding.id}-${index}`}
        className="rounded-sm bg-green-300/20 text-inherit px-0.5 ring-1 ring-green-500"
        title={`${finding.type}: masked`}
      >
        {finding.masked}
      </mark>,
    );
    cursor = tokenStart + finding.masked.length;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
}