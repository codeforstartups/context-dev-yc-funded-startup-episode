"""Google Sheets export via a service account.

Lazily imports gspread so the backend runs even when Sheets isn't set up.
Setup:
  pip install gspread google-auth
  Create a service account, download its JSON key, set
  GOOGLE_SERVICE_ACCOUNT_JSON to the file path (or the raw JSON).
  Share the target spreadsheet with the service account's client_email.
"""
import json
import os

from ..config import get_settings


class SheetsNotConfigured(RuntimeError):
    pass


def _rows_from_structured(data: dict) -> list[list]:
    """Flatten structured_data into rows (header + values), like the CSV export."""
    if not isinstance(data, dict):
        return [["value"], [str(data)]]

    entities = data.get("entities")
    if isinstance(entities, list) and entities:
        headers: list[str] = []
        for e in entities:
            for k in (e or {}).keys():
                if k not in headers:
                    headers.append(k)
        rows = [headers]
        for e in entities:
            rows.append([
                json.dumps(e.get(h)) if isinstance(e.get(h), (dict, list)) else e.get(h, "")
                for h in headers
            ])
        return rows

    rows = [["field", "value"]]
    for k, v in data.items():
        if k in ("@context", "entities"):
            continue
        rows.append([k, json.dumps(v) if isinstance(v, (dict, list)) else v])
    return rows


def _client():
    s = get_settings()
    if not s.sheets_configured:
        raise SheetsNotConfigured("GOOGLE_SERVICE_ACCOUNT_JSON is not set.")
    try:
        import gspread
        from google.oauth2.service_account import Credentials
    except ImportError as e:
        raise SheetsNotConfigured(
            "gspread not installed. Run: pip install gspread google-auth"
        ) from e

    raw = s.google_service_account_json
    info = json.loads(raw) if raw.strip().startswith("{") else json.load(open(raw))
    scopes = [
        "https://www.googleapis.com/auth/spreadsheets",
        "https://www.googleapis.com/auth/drive",
    ]
    creds = Credentials.from_service_account_info(info, scopes=scopes)
    return gspread.authorize(creds)


def export_to_sheet(structured_data: dict, spreadsheet_id: str | None = None,
                    title: str = "ScrapeFlow export") -> dict:
    s = get_settings()
    gc = _client()
    rows = _rows_from_structured(structured_data)

    sid = spreadsheet_id or s.google_default_sheet_id
    if sid:
        sh = gc.open_by_key(sid)
    else:
        sh = gc.create(title)  # owned by the service account; share as needed

    ws = sh.sheet1
    ws.append_rows(rows, value_input_option="RAW")
    return {
        "spreadsheet_id": sh.id,
        "url": f"https://docs.google.com/spreadsheets/d/{sh.id}",
        "rows_appended": len(rows),
    }
