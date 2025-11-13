from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import ai, artifacts, export

app = FastAPI(title="Asistente de Diseño API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ai.router, prefix="/api/ai", tags=["ai"])
app.include_router(artifacts.router, prefix="/api/artifacts", tags=["artifacts"])
app.include_router(export.router, prefix="/api/export", tags=["export"])

@app.get("/api/health")
async def health():
    return {"status": "ok"}


