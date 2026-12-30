import type { DpdRecord } from '@/types';
import { ShieldAlert } from 'lucide-react';

type Props = {
  records: DpdRecord[];
  onRecordClick?: (id: string) => void;
};

export default function RecordList({ records, onRecordClick }: Props) {
  return (
    <div className="space-y-3">
      {records.map((r) => (
        <div
          key={r.id}
          onClick={() => onRecordClick?.(r.id)}
          className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 bg-gray-50 cursor-pointer hover:bg-brand-50 transition-colors"
          role="button"
          tabIndex={0}
        >
          <ShieldAlert className="w-4 h-4 text-red-500" />
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900 truncate">{r.original}</p>
            <p className="text-xs text-gray-500">
              {r.findings.length} finding(s) • {r.riskScore} risk
            </p>
          </div>
          <span className={`text-xs font-bold ${
            r.riskScore === 'High' ? 'text-red-600' :
            r.riskScore === 'Medium' ? 'text-amber-600' :
            'text-green-600'
          }`}>
            {r.riskScore}
          </span>
        </div>
      ))}
    </div>
  );
}