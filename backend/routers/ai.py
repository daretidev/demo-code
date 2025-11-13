from fastapi import APIRouter
from services import ai_service
from models.schemas import AiAction

router = APIRouter()

@router.post("/analizar_insumos", response_model=AiAction)
async def analizar_insumos():
    return ai_service.analizar_insumos()

@router.post("/proponer_entidades", response_model=AiAction)
async def proponer_entidades():
    return ai_service.proponer_entidades()

@router.post("/proponer_operaciones", response_model=AiAction)
async def proponer_operaciones():
    return ai_service.proponer_operaciones()

@router.post("/secuencia", response_model=AiAction)
async def secuencia():
    return ai_service.secuencia()

@router.post("/openapi_draft", response_model=AiAction)
async def openapi_draft():
    return ai_service.openapi_draft()

@router.post("/revisar_contra_guias", response_model=AiAction)
async def revisar_contra_guias():
    return ai_service.revisar_contra_guias()


