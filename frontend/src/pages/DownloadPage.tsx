import { useApp } from '@/App';
import { Download, FileText, ShieldCheck } from 'lucide-react';

const DISCLAIMER =
  'Downloaded masked files contain only masked tokens — no raw personal data. DPDP Shield is a detection aid only.';

export default function DownloadPage() {
  const { scanResult, inputFileName } = useApp();
  if (!scanResult) return null;

  const handleDownloadMasked = () => {
    const maskedContent = scanResult.records.map((r) => r.masked).join('\n');
    const ext = inputFileName?.endsWith('.csv') ? '.csv' : inputFileName?.endsWith('.jsonl') ? '.jsonl' : '.txt';
    downloadText(maskedContent, `masked-${inputFileName || 'output'}${ext}`);
  };

  const handleDownloadReport = () => {
    const report = generateReport(scanResult, inputFileName || 'unknown');
    downloadText(report, `report-${inputFileName || 'output'}.txt`);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Download</h1>
        <p className="text-gray-600">Download masked output and summary report</p>
        <p className="text-sm text-red-600 mt-3 font-medium">{DISCLAIMER}</p>
      </div>

      <div className="bg-white rounded-xl shadow border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-sm font-semibold text-gray-700">Masked file</h2>
            <p className="text-xs text-gray-500">All personal data replaced with consistent tokens</p>
          </div>
          <button
            onClick={handleDownloadMasked}
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-500 transition-colors"
          >
            <Download className="w-4 h-4" /> Download masked file
          </button>
        </div>
        <div className="bg-gray-50 rounded-lg p-4 font-mono text-xs text-gray-700 mb-4">
          {scanResult.records.map((r) => r.masked).join('\n')}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-sm font-semibold text-gray-700">Summary report</h2>
            <p className="text-xs text-gray-500">Scan statistics and risk breakdown</p>
          </div>
          <button
            onClick={handleDownloadReport}
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-500 transition-colors"
          >
            <FileText className="w-4 h-4" /> Download report
          </button>
        </div>
        <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700">
          <p><span className="font-semibold">Total records:</span> {scanResult.totalRecords}</p>
          <p><span className="font-semibold">Records with personal data:</span> {scanResult.recordsWithPII}</p>
          <p><span className="font-semibold">Records without PII:</span> {scanResult.totalRecords - scanResult.recordsWithPII}</p>
          <p className="mt-2"><span className="font-semibold">Findings by type:</span></p>
          <ul className="list-disc list-inside mt-1 text-xs text-gray-600">
            {Object.entries(scanResult.countsByType as Record<string, number>)
              .filter(([, c]) => c > 0)
              .map(([type, count]) => (
                <li key={type}>{type}: {count}</li>
              ))}
          </ul>
        </div>
      </div>

      <div className="mt-8 flex items-center gap-2 text-xs text-gray-400">
        <ShieldCheck className="w-4 h-4" />
        <span>No raw input is stored or logged. Processing happens in memory only.</span>
      </div>
    </div>
  );
}

function downloadText(content: string, fileName: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function generateReport(result: { totalRecords: number; recordsWithPII: number; countsByType: Record<string, number> }, fileName: string): string {
  const lines: string[] = [];
  lines.push('DPDP Shield — Scan Summary Report');
  lines.push('==================================');
  lines.push('');
  lines.push(`Source file: ${fileName}`);
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push('');
  lines.push(`Total records: ${result.totalRecords}`);
  lines.push(`Records with personal data: ${result.recordsWithPII}`);
  lines.push(`Records without PII: ${result.totalRecords - result.recordsWithPII}`);
  lines.push('');
  lines.push('Findings by type:');
  Object.entries(result.countsByType)
    .filter(([, c]) => c > 0)
    .forEach(([type, count]) => {
      lines.push(`  ${type}: ${count}`);
    });
  lines.push('');
  lines.push('IMPORTANT NOTICE');
  lines.push('---------------');
  lines.push('DPDP Shield is a detection aid only.');
  lines.push('It does not make you DPDP compliant.');
  lines.push('Risk scores are this tool’s own heuristic, not a legal category under DPDP.');
  lines.push('No raw input is stored or logged.');
  return lines.join('\n');
}