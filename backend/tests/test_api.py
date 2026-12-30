from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_scan_returns_masked_email_and_camel_case_fields():
    response = client.post("/api/scan", json={"text": "Email: aarav@example.com"})

    assert response.status_code == 200
    body = response.json()
    assert body["totalRecords"] == 1
    assert body["recordsWithPII"] == 1
    assert body["records"][0]["masked"] == "Email: <EMAIL_1>"
    assert body["records"][0]["findings"][0]["type"] == "EMAIL"


def test_scan_rejects_empty_text():
    response = client.post("/api/scan", json={"text": "   "})

    assert response.status_code == 400


def test_scan_detects_phone_formats_including_leading_zero_and_country_code():
    text = (
        "Phone 9876543210, alternate 09876543210, "
        "+91 98765-43210, 91 98765 43210"
    )

    response = client.post("/api/scan", json={"text": text})

    assert response.status_code == 200
    findings = response.json()["records"][0]["findings"]
    phone_findings = [finding for finding in findings if finding["type"] == "PHONE"]
    assert [finding["text"] for finding in phone_findings] == [
        "9876543210",
        "09876543210",
        "+91 98765-43210",
        "91 98765 43210",
    ]


def test_scan_counts_and_high_risk_records():
    text = "\n".join([
        "Email: one@example.com",
        "Phone: 9876543210",
        "PAN: ABCDE1234F",
        "Name: Aarav Sharma",
        "Order ID: 4587",
        "No personal data",
    ])

    response = client.post("/api/scan", json={"text": text})

    assert response.status_code == 200
    body = response.json()
    assert body["totalRecords"] == 6
    assert body["recordsWithPII"] == 4
    assert body["totalRecords"] - body["recordsWithPII"] == 2
    assert len(body["highestRiskRecords"]) == 1
    assert body["highestRiskRecords"][0]["riskScore"] == "High"


def test_csv_upload_scans_every_column_and_each_row_is_one_record():
    response = client.post(
        "/api/scan/file",
        files={"file": ("people.csv", b"name,email,phone\nAarav,a@example.com,9876543210\nPriya,p@example.com,09876543210", "text/csv")},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["totalRecords"] == 2
    assert body["countsByType"]["EMAIL"] == 2
    assert body["countsByType"]["PHONE"] == 2


def test_csv_name_header_is_used_as_detection_context():
    response = client.post(
        "/api/scan/file",
        files={"file": (
            "people.csv",
            b"name,email\nAarav Sharma,a@example.com\nPriya Singh,p@example.com",
            "text/csv",
        )},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["countsByType"]["NAME"] == 2


def test_jsonl_upload_scans_every_field_and_nested_value():
    content = (
        '{"name":"Aarav","contact":{"email":"a@example.com","phone":"9876543210"}}\n'
        '{"name":"Priya","upi":"priya@okaxis"}\n'
    )

    response = client.post(
        "/api/scan/file",
        files={"file": ("people.jsonl", content, "application/x-jsonlines")},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["totalRecords"] == 2
    assert body["countsByType"]["EMAIL"] == 1
    assert body["countsByType"]["PHONE"] == 1
    assert body["countsByType"]["UPI"] == 1


def test_jsonl_field_names_are_used_as_detection_context():
    content = (
        '{"user":{"name":"Aarav Sharma","contact":{"email":"a@example.com"}}}\n'
        '{"user":{"name":"Priya Singh","upi":"priya@okaxis"}}\n'
    )

    response = client.post(
        "/api/scan/file",
        files={"file": ("people.jsonl", content, "application/x-jsonlines")},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["countsByType"]["NAME"] == 2


def test_upload_rejects_empty_and_malformed_files():
    empty = client.post(
        "/api/scan/file",
        files={"file": ("empty.csv", b"", "text/csv")},
    )
    malformed = client.post(
        "/api/scan/file",
        files={"file": ("bad.jsonl", b'{"email":"a@example.com"}\nnot-json', "application/x-jsonlines")},
    )

    assert empty.status_code == 400
    assert "empty" in empty.json()["detail"].lower()
    assert malformed.status_code == 400
    assert "line 2" in malformed.json()["detail"].lower()
