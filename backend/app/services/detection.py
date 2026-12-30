"""In-memory detection and masking service for DPDP Shield.

The current implementation uses deterministic local rules. It is a detection
aid, not a legal-compliance or real-world accuracy guarantee.
"""

import re
from collections import Counter, OrderedDict
from typing import List, Set

from app.schemas.scan import Finding, Record, ScanResult


AADHAAR_PATTERN = re.compile(r"(?<!\d)(\d{4}[\s-]?){2}\d{4}(?!\d)")
PAN_PATTERN = re.compile(r"(?<![A-Z0-9])[A-Z]{5}[0-9]{4}[A-Z](?![A-Z0-9])", re.I)
PHONE_PATTERN = re.compile(
    r"(?<!\d)(?:\+91[\s-]*|91[\s-]*|0)?[6-9]\d{4}[\s-]?\d{5}(?!\d)"
)
EMAIL_PATTERN = re.compile(r"(?<![\w.+-])[\w.+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+(?![\w.-])", re.I)
UPI_PATTERN = re.compile(r"(?<![\w@])[\w.-]{2,}@[A-Za-z][A-Za-z0-9.-]{1,}(?![\w@])", re.I)
IFSC_PATTERN = re.compile(r"(?<![A-Z0-9])[A-Z]{4}0[A-Z0-9]{6}(?![A-Z0-9])", re.I)
CARD_PATTERN = re.compile(r"(?<!\d)(?:\d[ -]?){13,18}\d(?!\d)")
BANK_PATTERN = re.compile(r"(?<!\d)\d{9,18}(?!\d)")
NAME_PATTERN = re.compile(
    r"(?i:\b(?:name|naam|called)\s*[:=-]?\s+)"
    r"([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})"
    r"|(?i:\b(?:mr|mrs|ms|shri|smt)\.?[\s]+)"
    r"([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})"
)

BANK_CONTEXT_WORDS: Set[str] = {
    "account", "a/c", "ac", "ac no", "acno", "account no", "account number",
    "bank account", "bank a/c", "savings", "current account", "ifsc",
    "credited", "debited", "balance",
}

HIGH_TYPES = {"AADHAAR", "PAN", "CARD", "BANK_ACCOUNT"}
MEDIUM_TYPES = {"PHONE", "UPI", "EMAIL"}
LOW_TYPES = {"NAME", "IFSC"}


def _verhoeff_checksum(digits: str) -> bool:
    if len(digits) != 12 or not digits.isdigit():
        return False
    multiplication = (
        (0, 1, 2, 3, 4, 5, 6, 7, 8, 9),
        (1, 2, 3, 4, 0, 6, 7, 8, 9, 5),
        (2, 3, 4, 0, 1, 7, 8, 9, 5, 6),
        (3, 4, 0, 1, 2, 8, 9, 5, 6, 7),
        (4, 0, 1, 2, 3, 9, 5, 6, 7, 8),
        (5, 9, 8, 7, 6, 0, 1, 2, 3, 4),
        (6, 5, 9, 8, 7, 1, 0, 1, 2, 3),
        (7, 6, 5, 9, 8, 2, 1, 0, 1, 2),
        (8, 7, 6, 5, 9, 3, 2, 1, 0, 1),
        (9, 8, 7, 6, 5, 4, 3, 2, 1, 0),
    )
    permutation = (
        (0, 1, 2, 3, 4, 5, 6, 7, 8, 9),
        (1, 5, 7, 6, 2, 8, 3, 0, 9, 4),
        (5, 8, 0, 3, 7, 9, 6, 1, 4, 2),
        (8, 9, 1, 6, 0, 4, 3, 5, 2, 7),
        (9, 4, 5, 3, 1, 2, 6, 8, 7, 0),
        (4, 2, 8, 6, 5, 7, 3, 9, 0, 1),
        (2, 7, 9, 3, 8, 0, 6, 4, 1, 5),
        (7, 0, 4, 6, 9, 1, 3, 2, 5, 8),
    )
    check = 0
    for index, digit in enumerate(reversed(digits)):
        check = multiplication[check][permutation[index % 8][int(digit)]]
    return check == 0


def _luhn_checksum(value: str) -> bool:
    digits = [int(char) for char in value if char.isdigit()]
    if len(digits) < 13 or len(digits) > 19:
        return False
    total = 0
    for index, digit in enumerate(reversed(digits)):
        if index % 2:
            digit *= 2
            if digit > 9:
                digit -= 9
        total += digit
    return total % 10 == 0


def _has_bank_context(text: str, start: int, end: int, window: int = 40) -> bool:
    context = text[max(0, start - window): end + window].lower()
    return any(word in context for word in BANK_CONTEXT_WORDS)


class MaskTokenManager:
    def __init__(self) -> None:
        self._counters: dict[str, int] = {}
        self._mapping: OrderedDict[tuple[str, str], str] = OrderedDict()

    def reset(self) -> None:
        self._counters = {}
        self._mapping = OrderedDict()

    def token(self, entity_type: str, original_text: str) -> str:
        key = (entity_type, original_text)
        if key not in self._mapping:
            self._counters[entity_type] = self._counters.get(entity_type, 0) + 1
            self._mapping[key] = f"<{entity_type}_{self._counters[entity_type]}>"
        return self._mapping[key]


class DetectionService:
    def __init__(self) -> None:
        self._masker = MaskTokenManager()

    def scan(self, text: str, file_name: str | None = None) -> ScanResult:
        del file_name
        self._masker.reset()
        records = [self._scan_record(text_line, index) for index, text_line in enumerate(text.splitlines())]
        records = [record for record in records if record.original.strip()]
        counts = Counter(
            finding.type
            for record in records
            for finding in record.findings
        )
        all_types = ["AADHAAR", "PAN", "PHONE", "EMAIL", "UPI", "IFSC", "BANK_ACCOUNT", "CARD", "NAME"]
        ranked = sorted(
            (record for record in records if record.risk_score == "High"),
            key=lambda record: len(record.findings),
            reverse=True,
        )
        return ScanResult(
            total_records=len(records),
            records_with_pii=sum(bool(record.findings) for record in records),
            counts_by_type={entity_type: counts.get(entity_type, 0) for entity_type in all_types},
            records=records,
            highest_risk_records=ranked[:5],
        )

    def _scan_record(self, text: str, index: int) -> Record:
        candidates: list[tuple[int, int, str, float]] = []
        candidates.extend((match.start(), match.end(), "AADHAAR", 0.98)
                          for match in AADHAAR_PATTERN.finditer(text)
                          if _verhoeff_checksum(re.sub(r"\D", "", match.group())))
        candidates.extend((match.start(), match.end(), "PAN", 0.95)
                          for match in PAN_PATTERN.finditer(text))
        candidates.extend((match.start(), match.end(), "PHONE", 0.94)
                          for match in PHONE_PATTERN.finditer(text))
        candidates.extend((match.start(), match.end(), "EMAIL", 0.98)
                          for match in EMAIL_PATTERN.finditer(text))
        candidates.extend((match.start(), match.end(), "UPI", 0.90)
                          for match in UPI_PATTERN.finditer(text))
        candidates.extend((match.start(), match.end(), "IFSC", 0.97)
                          for match in IFSC_PATTERN.finditer(text))
        candidates.extend((match.start(), match.end(), "CARD", 0.98)
                          for match in CARD_PATTERN.finditer(text)
                          if _luhn_checksum(match.group()))
        candidates.extend((match.start(), match.end(), "BANK_ACCOUNT", 0.90)
                          for match in BANK_PATTERN.finditer(text)
                          if _has_bank_context(text, match.start(), match.end()))
        for match in NAME_PATTERN.finditer(text):
            name = next((group for group in match.groups() if group), match.group())
            start = match.start() + match.group().lower().find(name.lower())
            candidates.append((start, start + len(name), "NAME", 0.78))

        candidates = self._remove_overlaps(candidates)
        findings: List[Finding] = []
        masked = text
        for finding_index, (start, end, entity_type, confidence) in enumerate(candidates):
            original = text[start:end]
            mask = self._masker.token(entity_type, original)
            findings.append(Finding(
                id=f"record-{index + 1}-finding-{finding_index + 1}",
                type=entity_type,
                text=original,
                start=start,
                end=end,
                masked=mask,
                confidence=confidence,
            ))

        for finding in sorted(findings, key=lambda item: item.start, reverse=True):
            masked = masked[:finding.start] + finding.masked + masked[finding.end:]

        types = {finding.type for finding in findings}
        if types & HIGH_TYPES:
            risk_score, risk_reasons = "High", [f"Contains high-risk data: {', '.join(sorted(types & HIGH_TYPES))}"]
        elif types & MEDIUM_TYPES:
            risk_score, risk_reasons = "Medium", [f"Contains medium-risk data: {', '.join(sorted(types & MEDIUM_TYPES))}"]
        elif types:
            risk_score, risk_reasons = "Low", [f"Contains low-risk data: {', '.join(sorted(types & LOW_TYPES))}"]
        else:
            risk_score, risk_reasons = "Low", ["No detected personal data"]

        return Record(
            id=f"record-{index + 1}",
            original=text,
            masked=masked,
            findings=findings,
            risk_score=risk_score,
            risk_reasons=risk_reasons,
        )

    @staticmethod
    def _remove_overlaps(candidates: list[tuple[int, int, str, float]]) -> list[tuple[int, int, str, float]]:
        by_start = sorted(
            candidates,
            key=lambda item: (item[0], -(item[1] - item[0]), -item[3], item[2]),
        )
        accepted: list[tuple[int, int, str, float]] = []
        for candidate in by_start:
            if not accepted or candidate[0] >= accepted[-1][1]:
                accepted.append(candidate)
        return accepted
