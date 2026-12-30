import { useState } from 'react';
import { Upload } from 'lucide-react';

type Props = {
  onFileChange: (fileName: string, content: string, file: File) => void;
};

export default function UploadZone({ onFileChange }: Props) {
  const [dragActive, setDragActive] = useState(false);

  const accept = '.txt,.csv,.jsonl,.json,.text';

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const files = e.dataTransfer.files;
    if (files.length) processFile(files[0]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  async function processFile(file: File) {
    const text = await file.text();
    onFileChange(file.name, text, file);
  }

  return (
    <div className="relative">
      <input type="file" accept={accept} className="sr-only" onChange={handleFileSelect} />
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          dragActive
            ? 'bg-brand-50 border-brand-500'
            : 'bg-gray-50 border-gray-300 hover:border-brand-400 hover:bg-brand-50'
        }`}
        onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
        onDrop={handleDrop}
        onClick={() => {
          const input = document.querySelector('input[type="file"]') as HTMLInputElement;
          input?.click();
        }}
        role="button"
        tabIndex={0}
      >
        <div className="flex flex-col items-center gap-2">
          <Upload className="w-8 h-8 text-gray-400" />
          <p className="text-sm font-medium text-gray-700">Upload .txt, .csv or .jsonl</p>
          <p className="text-xs text-gray-500">or drag and drop</p>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          Supported: <span className="font-mono">.txt</span> <span className="font-mono">.csv</span> <span className="font-mono">.jsonl</span>
        </p>
      </div>
    </div>
  );
}