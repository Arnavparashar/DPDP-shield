import csv
import json
from io import StringIO

from fastapi import APIRouter, UploadFile, File, HTTPException

from app.schemas.scan import ScanRequest, ScanResult
from app.services.detection import DetectionService

router = APIRouter()

detector = DetectionService()


def _flatten_json(value, path=""):
    if isinstance(value, dict):
        return " ".join(
            _flatten_json(item, f"{path}.{key}" if path else str(key))
            for key, item in value.items()
        )
    if isinstance(value, list):
        return " ".join(_flatten_json(item, path) for item in value)
    if value is None:
        return ""
    return f"{path} {value}" if path else str(value)


def _parse_file_records(content: str, file_name: str) -> str:
    extension = file_name.rsplit(".", 1)[-1].lower() if "." in file_name else ""
    if extension == "csv":
        try:
            rows = list(csv.reader(StringIO(content), strict=True))
        except csv.Error as error:
            raise HTTPException(status_code=400, detail=f"Invalid CSV file: {error}") from error
        if not rows:
            raise HTTPException(status_code=400, detail="The CSV file is empty")
        headers = [header.strip() for header in rows[0]]
        records = [
            " ".join(
                f"{header} {value}".strip()
                for header, value in zip(headers, row)
                if value.strip()
            )
            for row in rows[1:]
        ]
        records = [record for record in records if record.strip()]
        if not records:
            raise HTTPException(status_code=400, detail="The CSV file contains no values")
        return "\n".join(records)

    if extension == "jsonl":
        records = []
        for line_number, line in enumerate(content.splitlines(), start=1):
            if not line.strip():
                continue
            try:
                value = json.loads(line)
            except json.JSONDecodeError as error:
                raise HTTPException(
                    status_code=400,
                    detail=f"Invalid JSONL at line {line_number}: {error.msg}",
                ) from error
            flattened = _flatten_json(value)
            if flattened.strip():
                records.append(flattened)
        if not records:
            raise HTTPException(status_code=400, detail="The JSONL file is empty or contains no values")
        return "\n".join(records)

    if extension not in {"txt", "text"}:
        raise HTTPException(status_code=400, detail="Unsupported file type. Use .txt, .csv, or .jsonl")
    if not content.strip():
        raise HTTPException(status_code=400, detail="The text file is empty")
    return content


@router.post("/scan", response_model=ScanResult)
async def scan_text(req: ScanRequest):
    if not req.text or not req.text.strip():
        raise HTTPException(status_code=400, detail="No text provided")
    result = detector.scan(req.text, req.file_name)
    return result


@router.post("/scan/file", response_model=ScanResult)
async def scan_file(file: UploadFile = File(...)):
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded file is empty")
    try:
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="File must be UTF-8 encoded")
    text = _parse_file_records(text, file.filename or "")
    result = detector.scan(text, file.filename)
    return result