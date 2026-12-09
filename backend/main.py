"""FastAPI composition entrypoint for Vaidrik API and SPA bundle serving."""
from __future__ import annotations

from contextlib import asynccontextmanager
import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from db import init_db
from extractor import close_http_client
from routes_cabinet import router as cabinet_router
from routes_verification import router as verification_router
from security import MAX_UPLOAD_BYTES, apply_security_headers


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield
    close_http_client()


app = FastAPI(title="Vaidrik API", version="1.0.0", lifespan=lifespan)

cors_origins = [
    origin.strip()
    for origin in os.environ.get(
        "BATCHPROOF_CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type"],
)
app.middleware("http")(apply_security_headers)

app.include_router(verification_router)
app.include_router(cabinet_router)


# Serve built frontend SPA when deployed as single Cloud Run / Render container
FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"
if FRONTEND_DIST.exists() and (FRONTEND_DIST / "index.html").exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            return JSONResponse(status_code=404, content={"error": {"code": "NOT_FOUND", "message": "API route not found"}})
        candidate = (FRONTEND_DIST / full_path).resolve()
        if candidate.is_file() and str(candidate).startswith(str(FRONTEND_DIST.resolve())):
            return FileResponse(str(candidate))
        return FileResponse(str(FRONTEND_DIST / "index.html"))


__all__ = ["MAX_UPLOAD_BYTES", "app"]
