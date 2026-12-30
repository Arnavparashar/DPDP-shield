import { Scan, Loader2 } from 'lucide-react';

type Props = {
  label?: string;
  disabled?: boolean;
  onClick: () => void;
};

export default function ScanButton({ label = 'Scan', disabled = false, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full py-3 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${
        disabled
          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
          : 'bg-brand-600 text-white hover:bg-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-2'
      }`}
    >
      {disabled ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Scan className="w-4 h-4" />
      )}
      {label}
    </button>
  );
}