from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel
from typing import Dict, List, Literal, Optional


class ApiModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class ScanRequest(ApiModel):
    text: str
    file_name: Optional[str] = None


class Finding(ApiModel):
    id: str
    type: str
    text: str
    start: int
    end: int
    masked: str
    confidence: float


class Record(ApiModel):
    id: str
    original: str
    masked: str
    findings: List[Finding]
    risk_score: Literal["High", "Medium", "Low"]
    risk_reasons: List[str]


class ScanResult(ApiModel):
    total_records: int
    records_with_pii: int = Field(alias="recordsWithPII")
    counts_by_type: Dict[str, int]
    records: List[Record]
    highest_risk_records: List[Record]
