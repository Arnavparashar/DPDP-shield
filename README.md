<div align="center">

# DPDP Shield

**See the personal data. Keep the rest private.**

A local-first detection aid for Indian personal data in prompts, logs, and text files.

![React](https://img.shields.io/badge/React-18-27241f)
![FastAPI](https://img.shields.io/badge/FastAPI-Python-27241f)
![TypeScript](https://img.shields.io/badge/TypeScript-Vite-27241f)

[Run it](#run-it) &nbsp;•&nbsp; [How it works](#how-it-works) &nbsp;•&nbsp; [Current limits](#current-limits)

</div>

DPDP Shield helps teams inspect text for Aadhaar, PAN, Indian mobile numbers, email
addresses, UPI IDs, IFSC codes, bank accounts, card numbers, and person names. It
creates a consistently masked copy and explains the heuristic risk assigned to each
record.

> [!IMPORTANT]
> This is a detection aid, not a compliance tool or legal advice. It does not make
> anyone DPDP compliant. Risk scores are this tool's own heuristic, not legal categories
> under the DPDP Act.

## Try the flow

1. Paste text or load the sample data.
2. Run a scan.
3. Review total records, personal-data counts, findings by type, and highest-risk records.
4. Open a record to compare original and masked text.
5. Download the masked output and a summary report.

Text is processed in memory. The current application does not use a database, login,
LLM API, or persistent storage, and does not intentionally log raw input.

## How it works

```mermaid
flowchart LR
    UI["React + TypeScript"] -->|"JSON"| API["FastAPI"]
    API --> detector["Detection and masking"]
    detector --> result["Findings, records and risk"]
    result --> UI
```

The backend currently uses deterministic, local rules with checksum checks for Aadhaar
and card numbers. Masking is consistent within a scan, for example:

```text
Name: Aarav Sharma
Email: aarav@example.com

Name: <NAME_1>
Email: <EMAIL_1>
```

<table>
  <tr><th align="left" width="260">Layer</th><th align="left">Built with</th></tr>
  <tr><td>Frontend</td><td>React, TypeScript, Vite, Tailwind CSS, Recharts, Lucide</td></tr>
  <tr><td>Backend</td><td>Python, FastAPI, Pydantic, Uvicorn</td></tr>
  <tr><td>Detection</td><td>Local deterministic recognizers and checksum validation</td></tr>
  <tr><td>Tests</td><td>pytest</td></tr>
</table>

## Run it

You need Python 3.10+ and Node.js 18+.

### 1. Start the backend

Windows PowerShell:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

The API is available at <http://127.0.0.1:8000>. Interactive API documentation is at
<http://127.0.0.1:8000/docs>.

### 2. Start the frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open <http://127.0.0.1:5173>.

The Vite development server proxies `/api` requests to the backend on port 8000.

## API

### `GET /health`

Health check.

```json
{"status": "ok"}
```

### `POST /api/scan`

Scan pasted text.

```json
{
  "text": "Email: aarav@example.com",
  "fileName": "optional-name.txt"
}
```

The response includes `totalRecords`, `recordsWithPII`, `countsByType`, `records`,
and `highestRiskRecords`.

### `POST /api/scan/file`

Upload a UTF-8 text file using `multipart/form-data`.

## Checks

Backend:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m pytest
```

Frontend:

```powershell
cd frontend
npm run build
```

## Project layout

```text
backend/
  app/
    main.py
    routers/scan.py
    schemas/scan.py
    services/detection.py
  tests/
frontend/
  src/
    App.tsx
    components/
    pages/
    types/
    utils/
```

## Detection and masking

The current recognizers cover:

- Aadhaar numbers with Verhoeff checksum validation
- PAN format
- Indian mobile numbers
- Email addresses
- UPI IDs
- IFSC codes
- Bank account numbers with nearby context words
- Card numbers with Luhn validation
- Person names using labelled/name-context patterns

The masking manager assigns stable tokens within a scan. The frontend and API use
camel-case field names.

## Risk score

Risk is a simple heuristic:

- **High:** Aadhaar, PAN, card number, or bank account
- **Medium:** phone, UPI ID, or email
- **Low:** name or IFSC alone

The reason for every record's score is returned by the API. This score is not a legal
classification under DPDP.

## Current limits

This is a prototype with work still in progress:

- Presidio custom recognizers and spaCy name recognition are not yet fully integrated.
- CSV and JSONL are not yet parsed as structured records.
- The frontend currently sends pasted/uploaded content through the text endpoint.
- Record selection and finding highlighting need completion.
- Synthetic test-data generation and accuracy reporting are not yet implemented.
- Synthetic or local test results must not be presented as real-world accuracy.
- CORS and deployment settings need production hardening.
- No hosting provider has been selected yet.

## Privacy statement

The intended processing model is in memory only. Raw input is not stored in a database
and must not be written to application logs. Users should still avoid uploading real
personal data to an untrusted or unfinished deployment.

## Disclaimer

DPDP Shield is a detection aid. It does not establish legal compliance, and it does not
replace legal, privacy, security, or risk review.
