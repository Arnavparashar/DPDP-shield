"""Generate deterministic synthetic records with labelled personal-data spans."""

import json
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "backend" / "data" / "synthetic_records.jsonl"

NAMES = ["Aarav Sharma", "Priya Singh", "Rohan Mehta", "Neha Patel", "Kabir Rao"]
EMAILS = ["aarav@example.com", "priya.singh@example.in", "rohan@demo.in"]
PHONES = ["9876543210", "09876543210", "+91 98765-43210", "91 98765 43210"]
PANS = ["ABCDE1234F", "PQRSX9876N", "LMNOP4567Q"]
UPIS = ["aarav@okaxis", "priya@paytm", "rohan.yadav@upi"]
IFSCS = ["HDFC0001234", "SBIN0000456", "ICIC0004321"]
ACCOUNTS = ["123456789012", "987654321098", "456789012345"]
CARDS = ["4532012345678901", "4111 1111 1111 1111"]


def verhoeff_check_digit(digits: str) -> str:
    mul = (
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
    perm = (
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
        check = mul[check][perm[index % 8][int(digit)]]
    for digit in "0123456789":
        candidate = check
        candidate = mul[candidate][perm[0][int(digit)]]
        if candidate == 0:
            return digit
    raise AssertionError


def make_aadhaar(index: int) -> str:
    base = f"{index % 90000000000:011d}"
    return base + verhoeff_check_digit(base)


def make_record(index: int) -> dict:
    name = NAMES[index % len(NAMES)]
    email = EMAILS[index % len(EMAILS)]
    phone = PHONES[index % len(PHONES)]
    pan = PANS[index % len(PANS)]
    upi = UPIS[index % len(UPIS)]
    ifsc = IFSCS[index % len(IFSCS)]
    account = ACCOUNTS[index % len(ACCOUNTS)]
    card = CARDS[index % len(CARDS)]
    aadhaar = make_aadhaar(23456789012 + index)
    labels = []

    if index % 10 == 0:
        text = f"Please call {name} at {phone}; the email on file is {email}."
        labels = [("NAME", name), ("PHONE", phone), ("EMAIL", email)]
    elif index % 10 == 1:
        text = f"PAN {pan} belongs to {name}, aur UPI {upi} hai."
        labels = [("PAN", pan), ("NAME", name), ("UPI", upi)]
    elif index % 10 == 2:
        text = f"Account no {account}, IFSC {ifsc}; number should be verified."
        labels = [("BANK_ACCOUNT", account), ("IFSC", ifsc)]
    elif index % 10 == 3:
        text = f"Card {card} was used by {name} for the payment."
        labels = [("CARD", card), ("NAME", name)]
    elif index % 10 == 4:
        text = f"Kripya Aadhaar {aadhaar} aur mobile {phone} update karein."
        labels = [("AADHAAR", aadhaar), ("PHONE", phone)]
    elif index % 10 == 5:
        text = f"{name} ka email hai {email.lower()} aur UPI {upi}."
        labels = [("NAME", name), ("EMAIL", email), ("UPI", upi)]
    elif index % 10 == 6:
        text = f"Shipment for {name} is with {email}; order ID ORD-{458700 + index}."
        labels = [("NAME", name), ("EMAIL", email)]
    elif index % 10 == 7:
        text = f"Bank balance for account {account} is INR 2400."
        labels = [("BANK_ACCOUNT", account)]
    elif index % 10 == 8:
        text = f"Contact {name} on {phone.replace(' ', '-')} regarding ticket TKT-{458700 + index}."
        labels = [("NAME", name), ("PHONE", phone.replace(" ", "-"))]
    else:
        text = f"Order ORD-{458700 + index}, ticket 4587, and PIN 1234 are not personal data."
        labels = []

    labelled = []
    for entity_type, value in labels:
        start = text.find(value)
        labelled.append({"type": entity_type, "text": value, "start": start, "end": start + len(value)})
    return {"id": f"synthetic-{index + 1}", "text": text, "labels": labelled}


def main() -> None:
    random.seed(7)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    records = [make_record(index) for index in range(300)]
    OUTPUT.write_text(
        "".join(json.dumps(record, ensure_ascii=False) + "\n" for record in records),
        encoding="utf-8",
    )
    print(f"Wrote {len(records)} records to {OUTPUT}")


if __name__ == "__main__":
    main()
