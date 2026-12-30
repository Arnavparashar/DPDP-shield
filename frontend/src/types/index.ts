export type FindingType =
  | 'AADHAAR'
  | 'PAN'
  | 'PHONE'
  | 'EMAIL'
  | 'UPI'
  | 'IFSC'
  | 'BANK_ACCOUNT'
  | 'CARD'
  | 'NAME';

export interface Finding {
  id: string;
  type: FindingType;
  text: string;
  start: number;
  end: number;
  masked: string;
  confidence: number;
}

export interface DpdRecord {
  id: string;
  original: string;
  masked: string;
  findings: Finding[];
  riskScore: 'High' | 'Medium' | 'Low';
  riskReasons: string[];
}

export interface ScanResult {
  totalRecords: number;
  recordsWithPII: number;
  countsByType: Record<FindingType, number>;
  records: DpdRecord[];
  highestRiskRecords: DpdRecord[];
}

export type AppPage = 'upload' | 'scan' | 'dashboard' | 'record' | 'download' | 'accuracy';

export interface AppState {
  page: AppPage;
  scanResult: ScanResult | null;
  selectedRecordId: string | null;
  inputText: string;
  inputFileName: string | null;
  setPage: (page: AppPage) => void;
  setScanResult: (result: ScanResult | null) => void;
  setSelectedRecordId: (id: string | null) => void;
  setInputText: (text: string) => void;
  setInputFileName: (name: string | null) => void;
  runMockScan: (text: string, fileName: string | null, file?: File | null) => void;
}