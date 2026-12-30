import accuracy from '@/data/accuracy.json';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '@/App';

const LABELS: Record<string, string> = {
  AADHAAR: 'Aadhaar',
  PAN: 'PAN',
  PHONE: 'Phone',
  EMAIL: 'Email',
  UPI: 'UPI ID',
  IFSC: 'IFSC',
  BANK_ACCOUNT: 'Bank account',
  CARD: 'Card',
  NAME: 'Person name',
};

export default function AccuracyPage() {
  const { setPage } = useApp();
  return (
    <main className="min-h-screen bg-gray-50 px-5 sm:px-8 py-8">
      <div className="max-w-6xl mx-auto">
        <button onClick={() => setPage('dashboard')} className="flex items-center gap-2 text-sm text-brand-600 hover:text-brand-500 mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </button>
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.18em] text-brand-600 font-semibold mb-2">Synthetic evaluation</p>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-gray-900">Accuracy</h1>
          <p className="text-gray-600 mt-4 max-w-3xl">
            Precision and recall measured against {accuracy.recordCount} labelled synthetic records.
            These results are not representative of real-world accuracy and are not a claim of
            detection reliability.
          </p>
        </div>

        <section className="theme-card overflow-hidden mb-10">
          <div className="grid grid-cols-[1.4fr_repeat(2,minmax(90px,1fr))] sm:grid-cols-[1.4fr_repeat(4,minmax(100px,1fr))] gap-px bg-gray-800">
            <div className="bg-panel px-4 py-3 text-xs font-semibold text-gray-500">Type</div>
            <div className="bg-panel px-4 py-3 text-xs font-semibold text-gray-500">Precision</div>
            <div className="bg-panel px-4 py-3 text-xs font-semibold text-gray-500">Recall</div>
            <div className="hidden sm:block bg-panel px-4 py-3 text-xs font-semibold text-gray-500">TP</div>
            <div className="hidden sm:block bg-panel px-4 py-3 text-xs font-semibold text-gray-500">FP / FN</div>
            {Object.entries(accuracy.types).map(([type, metric]) => (
              <div key={type} className="contents">
                <div className="bg-panel px-4 py-4 text-sm font-medium text-gray-900">{LABELS[type] || type}</div>
                <div className="bg-panel px-4 py-4 text-sm text-gray-700">{metric.precision.toFixed(3)}</div>
                <div className="bg-panel px-4 py-4 text-sm text-gray-700">{metric.recall.toFixed(3)}</div>
                <div className="hidden sm:block bg-panel px-4 py-4 text-sm text-gray-700">{metric.truePositives}</div>
                <div className="hidden sm:block bg-panel px-4 py-4 text-sm text-gray-700">{metric.falsePositives} / {metric.falseNegatives}</div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Examples of misses</h2>
          <p className="text-sm text-gray-500 mb-5">
            These are current-rule misses from the synthetic set, not exhaustive real-world examples.
          </p>
          <div className="grid gap-4">
            {accuracy.misses.map((item) => (
              <article key={item.id} className="theme-card p-5">
                <p className="text-xs text-gray-500 mb-2">{item.id}</p>
                <p className="font-mono text-sm text-gray-700 whitespace-pre-wrap break-words">{item.text}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  {item.missed.map((miss) => (
                    <span key={`${miss.type}-${miss.text}`} className="rounded-full border border-orange-700 bg-orange-950/40 px-3 py-1 text-xs text-orange-300">
                      Missed {miss.type}: {miss.text}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
