"""Evaluate the existing detector against synthetic labels without tuning it."""

import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.services.detection import DetectionService

ROOT = Path(__file__).resolve().parents[2]
INPUT = ROOT / "backend" / "data" / "synthetic_records.jsonl"
OUTPUT = ROOT / "frontend" / "src" / "data" / "accuracy.json"
TYPES = ["AADHAAR", "PAN", "PHONE", "EMAIL", "UPI", "IFSC", "BANK_ACCOUNT", "CARD", "NAME"]


def main() -> None:
    detector = DetectionService()
    records = [json.loads(line) for line in INPUT.read_text(encoding="utf-8").splitlines()]
    metrics = {entity_type: {"tp": 0, "fp": 0, "fn": 0} for entity_type in TYPES}
    misses = []

    for record in records:
        result = detector.scan(record["text"], "synthetic.jsonl").records[0]
        predicted = {(finding.type, finding.text) for finding in result.findings}
        expected = {(label["type"], label["text"]) for label in record["labels"]}
        for entity_type in TYPES:
            expected_for_type = {text for kind, text in expected if kind == entity_type}
            predicted_for_type = {text for kind, text in predicted if kind == entity_type}
            metrics[entity_type]["tp"] += len(expected_for_type & predicted_for_type)
            metrics[entity_type]["fp"] += len(predicted_for_type - expected_for_type)
            metrics[entity_type]["fn"] += len(expected_for_type - predicted_for_type)
        missed = expected - predicted
        if missed and len(misses) < 12:
            misses.append({
                "id": record["id"],
                "text": record["text"],
                "missed": [{"type": kind, "text": text} for kind, text in sorted(missed)],
            })

    output = {"recordCount": len(records), "types": {}, "misses": misses}
    for entity_type, values in metrics.items():
        precision = values["tp"] / (values["tp"] + values["fp"]) if values["tp"] + values["fp"] else 0
        recall = values["tp"] / (values["tp"] + values["fn"]) if values["tp"] + values["fn"] else 0
        output["types"][entity_type] = {
            "precision": round(precision, 3),
            "recall": round(recall, 3),
            "truePositives": values["tp"],
            "falsePositives": values["fp"],
            "falseNegatives": values["fn"],
        }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(output, indent=2), encoding="utf-8")
    print(json.dumps(output, indent=2))


if __name__ == "__main__":
    main()
