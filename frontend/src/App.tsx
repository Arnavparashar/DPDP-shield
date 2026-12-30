import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import type { AppState, AppPage, ScanResult } from './types';
import UploadPage from './pages/UploadPage';
import ScanPage from './pages/ScanPage';
import DashboardPage from './pages/DashboardPage';
import RecordViewPage from './pages/RecordViewPage';
import DownloadPage from './pages/DownloadPage';
import AccuracyPage from './pages/AccuracyPage';

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [page, setPage] = useState<AppPage>('upload');
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [inputText, setInputText] = useState<string>('');
  const [inputFileName, setInputFileName] = useState<string | null>(null);

  const runMockScan = useCallback(async (text: string, fileName: string | null, file: File | null = null) => {
    setInputText(text);
    setInputFileName(fileName);
    setPage('scan');

    try {
      const response = file
        ? await fetch('/api/scan/file', {
            method: 'POST',
            body: (() => {
              const form = new FormData();
              form.append('file', file);
              return form;
            })(),
          })
        : await fetch('/api/scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, fileName }),
          });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Scan failed' }));
        throw new Error(error.detail || 'Scan failed');
      }

      const result = await response.json() as ScanResult;
      setScanResult(result);
      setPage('dashboard');
    } catch (error) {
      setPage('upload');
      window.alert(error instanceof Error ? error.message : 'Unable to scan the input');
    }
  }, []);

  const value: AppState = {
    page,
    setPage,
    scanResult,
    setScanResult,
    selectedRecordId,
    setSelectedRecordId,
    inputText,
    setInputText,
    inputFileName,
    setInputFileName,
    runMockScan,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

function PageRouter() {
  const { page } = useApp();
  switch (page) {
    case 'upload':
      return <UploadPage />;
    case 'scan':
      return <ScanPage />;
    case 'dashboard':
      return <DashboardPage />;
    case 'record':
      return <RecordViewPage />;
    case 'download':
      return <DownloadPage />;
    case 'accuracy':
      return <AccuracyPage />;
    default:
      return <UploadPage />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <PageRouter />
      </div>
    </AppProvider>
  );
}