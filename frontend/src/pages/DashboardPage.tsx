import { useApp } from '@/App';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { User, ShieldAlert, FileText, Clock } from 'lucide-react';
import RecordList from '@/components/RecordList';

const DISCLAIMER =
  'Risk scores are this tool’s own heuristic, not a legal category under DPDP. DPDP Shield is a detection aid only.';

const TYPE_LABELS: Record<string, string> = {
  AADHAAR: 'Aadhaar',
  PAN: 'PAN',
  PHONE: 'Phone',
  EMAIL: 'Email',
  UPI: 'UPI ID',
  IFSC: 'IFSC',
  BANK_ACCOUNT: 'Bank Account',
  CARD: 'Card Number',
  NAME: 'Person Name',
};

const TYPE_COLORS: Record<string, string> = {
  AADHAAR: '#ef4444',
  PAN: '#f97316',
  PHONE: '#f59e0b',
  EMAIL: '#3b82f6',
  UPI: '#6366f1',
  IFSC: '#10b981',
  BANK_ACCOUNT: '#f43f5e',
  CARD: '#ec4899',
  NAME: '#8b5cf6',
};

export default function DashboardPage() {
  const { scanResult, setPage, setSelectedRecordId } = useApp();
  if (!scanResult) return null;

  const openRecord = (id: string) => {
    setSelectedRecordId(id);
    setPage('record');
  };

  const data = Object.entries(scanResult.countsByType)
    .map(([type, count]) => ({
      type: TYPE_LABELS[type] || type,
      count,
      color: TYPE_COLORS[type] || '#94a3b8',
    } as { type: string; count: number; color: string }))
    .filter((d) => d.count > 0);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Scan results summary</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setPage('upload')}
            className="text-sm text-brand-600 hover:text-brand-500 flex items-center gap-1"
          >
            <FileText className="w-4 h-4" /> New scan
          </button>
          <button
            onClick={() => setPage('download')}
            className="text-sm text-brand-600 hover:text-brand-500 flex items-center gap-1"
          >
            <Clock className="w-4 h-4" /> Download
          </button>
          <button
            onClick={() => setPage('accuracy')}
            className="text-sm text-brand-600 hover:text-brand-500"
          >
            Accuracy
          </button>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 text-sm">
        <p className="text-amber-800 font-medium mb-1">⚠️ Important notice</p>
        <p className="text-amber-700">{DISCLAIMER}</p>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <MetricCard
          icon={<User className="w-5 h-5" />}
          label="Total records"
          value={scanResult.totalRecords}
          color="text-gray-600"
        />
        <MetricCard
          icon={<ShieldAlert className="w-5 h-5" />}
          label="Records with personal data"
          value={scanResult.recordsWithPII}
          color="text-red-600"
        />
        <MetricCard
          icon={<FileText className="w-5 h-5" />}
          label="Records without PII"
          value={scanResult.totalRecords - scanResult.recordsWithPII}
          color="text-green-600"
        />
        <MetricCard
          icon={<ShieldAlert className="w-5 h-5 text-red-600" />}
          label="High-risk records"
          value={scanResult.highestRiskRecords.length}
          color="text-red-600"
        />
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl shadow border border-gray-200 p-6 mb-8">
        <h2 className="text-sm font-semibold text-gray-700 mb-6">Findings by type</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="type" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#857c6f' }}
              />
              <Tooltip
                cursor={{ fill: '#27241f' }}
                contentStyle={{
                  backgroundColor: '#1c1a17',
                  border: '1px solid #37332c',
                  borderRadius: '8px',
                  color: '#f5f1ea',
                }}
                labelStyle={{ color: '#f5f1ea', fontWeight: 600 }}
                itemStyle={{ color: '#ff9142' }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {data.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Highest risk records */}
      <div className="bg-white rounded-xl shadow border border-gray-200 p-6 mb-8">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Highest-risk records</h2>
        {scanResult.highestRiskRecords.length === 0 ? (
          <p className="text-gray-500 text-sm">No high-risk records detected.</p>
        ) : (
          <RecordList records={scanResult.highestRiskRecords} onRecordClick={openRecord} />
        )}
      </div>

      <p className="text-xs text-gray-400 text-center">
        DPDP Shield v1 — Detection aid. Not a compliance tool.
      </p>
    </div>
  );
}

function MetricCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number | string; color: string }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded bg-gray-100 ${color}`}>{icon}</div>
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-lg font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}