import type { ScanResult, DpdRecord, Finding, FindingType } from '@/types';

const tokenCounters: Record<FindingType, number> = {
  AADHAAR: 0,
  PAN: 0,
  PHONE: 0,
  EMAIL: 0,
  UPI: 0,
  IFSC: 0,
  BANK_ACCOUNT: 0,
  CARD: 0,
  NAME: 0,
};

function nextToken(type: FindingType): string {
  tokenCounters[type] += 1;
  return `<${type}_${tokenCounters[type]}>`;
}

function resetTokens() {
  for (const k of Object.keys(tokenCounters) as FindingType[]) {
    tokenCounters[k] = 0;
  }
}

type RiskScore = 'High' | 'Medium' | 'Low';

function scoreRecord(findings: Finding[]): { score: RiskScore; reasons: string[] } {
  const types = new Set(findings.map((f) => f.type));
  const reasons: string[] = [];

  const highTypes: FindingType[] = ['AADHAAR', 'PAN', 'CARD', 'BANK_ACCOUNT'];
  const mediumTypes: FindingType[] = ['PHONE', 'UPI', 'EMAIL'];
  const lowTypes: FindingType[] = ['NAME', 'IFSC'];

  let score: RiskScore = 'Low';

  for (const t of highTypes) {
    if (types.has(t)) {
      score = 'High';
      reasons.push(`${t} detected (highest risk category)`);
    }
  }
  if (score !== 'High') {
    for (const t of mediumTypes) {
      if (types.has(t)) {
        score = 'Medium';
        reasons.push(`${t} detected (medium risk category)`);
      }
    }
  }
  if (score === 'Low') {
    for (const t of lowTypes) {
      if (types.has(t)) {
        reasons.push(`${t} detected (lower risk category)`);
      }
    }
    if (reasons.length === 0) {
      reasons.push('No personal data detected');
    }
  }

  return { score, reasons };
}

function applyMasking(text: string, findings: Finding[]): string {
  const sorted = [...findings].sort((a, b) => b.start - a.start);
  let masked = text;
  for (const f of sorted) {
    masked = masked.slice(0, f.start) + f.masked + masked.slice(f.end);
  }
  return masked;
}

type RawItem = {
  text: string;
  findings: { type: FindingType; text: string }[];
};

const SYNTHETIC_RAW: RawItem[] = [
  { text: "User Aadhaar number is 9876 5432 1011, please verify.", findings: [{ type: 'AADHAAR', text: '9876 5432 1011' }] },
  { text: "PAN card: ABCDE1234F. Kindly update records.", findings: [{ type: 'PAN', text: 'ABCDE1234F' }] },
  { text: "Contact me at +91 98765 43210 for any queries.", findings: [{ type: 'PHONE', text: '+91 98765 43210' }] },
  { text: "Send logs to support.user@example.co.in and admin@company.org", findings: [{ type: 'EMAIL', text: 'support.user@example.co.in' }, { type: 'EMAIL', text: 'admin@company.org' }] },
  { text: "UPI ID: rahul.sharma@paytm, please send the refund.", findings: [{ type: 'UPI', text: 'rahul.sharma@paytm' }] },
  { text: "IFSC code for the branch is HDFC0001234.", findings: [{ type: 'IFSC', text: 'HDFC0001234' }] },
  { text: "Bank account number 1234567890 has been credited.", findings: [{ type: 'BANK_ACCOUNT', text: '1234567890' }] },
  { text: "Card ending 4532 0123 4567 8901 was used.", findings: [{ type: 'CARD', text: '4532 0123 4567 8901' }] },
  { text: "The employee name is Priya Sharma and she joined last week.", findings: [{ type: 'NAME', text: 'Priya Sharma' }] },
  { text: "Aadhaar: 987654321011 aur PAN ABCDE1234F dono jama kar diye hain.", findings: [{ type: 'AADHAAR', text: '987654321011' }, { type: 'PAN', text: 'ABCDE1234F' }] },
  { text: "Order ID ORD-9876543210 was shipped on Monday.", findings: [] },
  { text: "Reference number REF-ABCDE1234F is invalid for KYC.", findings: [] },
  { text: "Call 98765-43210 or 098765 43210 after 6pm.", findings: [{ type: 'PHONE', text: '98765-43210' }, { type: 'PHONE', text: '098765 43210' }] },
  { text: "reach us at hello.world@startup.in", findings: [{ type: 'EMAIL', text: 'hello.world@startup.in' }] },
  { text: "Send money to 9876543210@ybl via UPI.", findings: [] },
  { text: "Rahul Verma and Anita Reddy attended the meeting.", findings: [{ type: 'NAME', text: 'Rahul Verma' }, { type: 'NAME', text: 'Anita Reddy' }] },
  { text: "Customer ID 98765432101 is not an Aadhaar number.", findings: [] },
  { text: "A/c no. 0011223344 is now active.", findings: [{ type: 'BANK_ACCOUNT', text: '0011223344' }] },
  { text: "Loyalty card 1234 5678 9012 3456 is not a credit card.", findings: [] },
  { text: "Branch code HDFC-0001234 is not an IFSC.", findings: [] },
];

function buildRecords(): DpdRecord[] {
  resetTokens();
  const records: DpdRecord[] = [];

  SYNTHETIC_RAW.forEach((raw, idx) => {
    const findingsWithTokens: Finding[] = raw.findings.map((f, i) => {
      const token = nextToken(f.type);
      return { ...f, masked: token, start: raw.text.indexOf(f.text), end: raw.text.indexOf(f.text) + f.text.length, confidence: 0.95, id: `f-${idx}-${i}` };
    });

    const maskedText = applyMasking(raw.text, findingsWithTokens);
    const { score, reasons } = scoreRecord(findingsWithTokens);

    records.push({
      id: `rec-${idx + 1}`,
      original: raw.text,
      masked: maskedText,
      findings: findingsWithTokens,
      riskScore: score,
      riskReasons: reasons,
    });
  });

  return records;
}

export function generateMockScanResult(): ScanResult {
  const records = buildRecords();
  const countsByType: Record<FindingType, number> = {
    AADHAAR: 0,
    PAN: 0,
    PHONE: 0,
    EMAIL: 0,
    UPI: 0,
    IFSC: 0,
    BANK_ACCOUNT: 0,
    CARD: 0,
    NAME: 0,
  };

  let recordsWithPII = 0;
  for (const r of records) {
    if (r.findings.length > 0) {
      recordsWithPII += 1;
      for (const f of r.findings) {
        countsByType[f.type] += 1;
      }
    }
  }

  const highestRiskRecords = [...records]
    .filter((r) => r.riskScore === 'High')
    .slice(0, 5);

  return {
    totalRecords: records.length,
    recordsWithPII,
    countsByType,
    records,
    highestRiskRecords,
  };
}