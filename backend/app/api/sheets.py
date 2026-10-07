from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..services.sheets import export_to_sheet, SheetsNotConfigured

router = APIRouter(prefix="/v1/sheets", tags=["sheets"])


class SheetExportRequest(BaseModel):
    structured_data: dict
    spreadsheet_id: Optional[str] = None
    title: Optional[str] = "ScrapeFlow export"


@router.post("/export")
def export_endpoint(req: SheetExportRequest):
    """Append structured data to a Google Sheet (service account)."""
    try:
        result = export_to_sheet(
            req.structured_data,
            spreadsheet_id=req.spreadsheet_id,
            title=req.title or "ScrapeFlow export",
        )
        return {"success": True, **result}
    except SheetsNotConfigured as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Sheets export failed: {e}")
