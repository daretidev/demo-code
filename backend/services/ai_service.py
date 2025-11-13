import os
import uuid
from datetime import datetime
from typing import List, Optional
from models.schemas import AiAction, AiPlan, AiPatch, TextChange, SourceRef, Gap, Assumption

WORKSPACE_DIR = os.getenv("WORKSPACE_DIR", "./workspace")
KNOWLEDGE_DIR = os.path.join(WORKSPACE_DIR, "knowledge")

def _read_file_if_exists(path: str) -> Optional[str]:
    full_path = os.path.join(WORKSPACE_DIR, path)
    if os.path.exists(full_path):
        with open(full_path, "r", encoding="utf-8") as f:
            return f.read()
    return None

def _list_files_in_dir(rel_path: str) -> List[str]:
    full_path = os.path.join(WORKSPACE_DIR, rel_path)
    if not os.path.exists(full_path):
        return []
    return [f for f in os.listdir(full_path) if os.path.isfile(os.path.join(full_path, f))]

def analizar_insumos() -> AiAction:
    """Analiza los insumos disponibles y detecta gaps"""
    gaps = []
    confidence = 90
    
    # Verificar presencia de archivos
    contexto_files = _list_files_in_dir("inputs/contexto")
    casos_uso_files = _list_files_in_dir("inputs/casos_uso")
    nfr_files = _list_files_in_dir("inputs/nfr")
    
    if not contexto_files:
        gaps.append(Gap(
            id="gap-1",
            question="¿Cuál es el contexto del sistema y dominio de negocio?",
            priority=1,
            relatedInputs=["inputs/contexto"]
        ))
        confidence -= 20
    
    if not casos_uso_files:
        gaps.append(Gap(
            id="gap-2",
            question="¿Cuáles son los casos de uso principales?",
            priority=1,
            relatedInputs=["inputs/casos_uso"]
        ))
        confidence -= 20
    
    if not nfr_files:
        gaps.append(Gap(
            id="gap-3",
            question="¿Cuáles son los requisitos no funcionales?",
            priority=2,
            relatedInputs=["inputs/nfr"]
        ))
        confidence -= 10
    
    citations = [
        SourceRef(
            id="naming",
            title="Guía de Naming",
            type="standard",
            excerpt="Usar nombres descriptivos y consistentes para entidades y operaciones"
        )
    ]
    
    plan = AiPlan(
        steps=[
            "Analizar contexto del sistema",
            "Identificar casos de uso principales",
            "Detectar requisitos no funcionales",
            "Validar completitud de insumos"
        ],
        affectedFiles=[],
        citations=citations
    )
    
    return AiAction(
        id=str(uuid.uuid4()),
        command="analizar_insumos",
        plan=plan,
        patches=[],
        confidence=max(30, confidence),
        gaps=gaps if gaps else None,
        assumptions=None,
        createdAt=datetime.now().isoformat()
    )

def proponer_entidades() -> AiAction:
    """Propone entidades basadas en casos de uso"""
    casos_uso = _read_file_if_exists("inputs/casos_uso/crear_pago.md")
    
    assumptions = []
    if not casos_uso:
        assumptions.append(Assumption(
            id="assum-1",
            text="Asumiendo que el sistema maneja pagos y usuarios basado en el contexto",
            basis=None,
            impact=["entidades/Usuario.md", "entidades/Pago.md"]
        ))
    
    # Generar contenido de entidades
    entidades_content = """# Entidades del Sistema

## Usuario
| Atributo | Tipo | Descripción |
|----------|------|-------------|
| id | UUID | Identificador único |
| nombre | String | Nombre completo |
| email | String | Correo electrónico |
| rol | Enum | Rol del usuario |

## Pago
| Atributo | Tipo | Descripción |
|----------|------|-------------|
| id | UUID | Identificador único |
| monto | Decimal | Monto del pago |
| moneda | String | Código de moneda (ISO 4217) |
| estado | Enum | Estado del pago |
| fechaCreacion | DateTime | Fecha de creación |
| usuarioId | UUID | Referencia al usuario |
"""
    
    patches = [
        AiPatch(
            targetPath="artifacts/entidades/entidades.md",
            description="Crear documento de entidades principales",
            changes=[
                TextChange(op="insert", start=0, text=entidades_content)
            ]
        )
    ]
    
    plan = AiPlan(
        steps=[
            "Analizar casos de uso para identificar entidades",
            "Definir atributos y tipos",
            "Establecer relaciones entre entidades",
            "Generar documento de entidades"
        ],
        affectedFiles=["artifacts/entidades/entidades.md"],
        citations=[
            SourceRef(
                id="naming",
                title="Guía de Naming",
                type="standard",
                excerpt="Entidades en PascalCase, atributos en camelCase"
            )
        ]
    )
    
    return AiAction(
        id=str(uuid.uuid4()),
        command="proponer_entidades",
        plan=plan,
        patches=patches,
        confidence=85,
        gaps=None,
        assumptions=assumptions if assumptions else None,
        createdAt=datetime.now().isoformat()
    )

def proponer_operaciones() -> AiAction:
    """Propone operaciones basadas en casos de uso"""
    operaciones_content = """# Operaciones del Sistema

## CrearPago
**Tipo**: Comando
**Entrada**:
- monto: Decimal
- moneda: String
- usuarioId: UUID

**Salida**:
- pagoId: UUID
- estado: Enum

**Descripción**: Crea un nuevo pago asociado a un usuario.

## ConsultarPago
**Tipo**: Query
**Entrada**:
- pagoId: UUID

**Salida**:
- pago: Pago

**Descripción**: Consulta los detalles de un pago por su ID.
"""
    
    patches = [
        AiPatch(
            targetPath="artifacts/operaciones/operaciones.md",
            description="Crear documento de operaciones",
            changes=[
                TextChange(op="insert", start=0, text=operaciones_content)
            ]
        )
    ]
    
    plan = AiPlan(
        steps=[
            "Identificar comandos y queries necesarios",
            "Definir entrada y salida de cada operación",
            "Mapear operaciones a entidades",
            "Generar documento de operaciones"
        ],
        affectedFiles=["artifacts/operaciones/operaciones.md"],
        citations=[]
    )
    
    return AiAction(
        id=str(uuid.uuid4()),
        command="proponer_operaciones",
        plan=plan,
        patches=patches,
        confidence=80,
        gaps=None,
        assumptions=None,
        createdAt=datetime.now().isoformat()
    )

def secuencia() -> AiAction:
    """Genera diagrama de secuencia"""
    secuencia_content = """sequenceDiagram
    participant Usuario
    participant API
    participant ServicioPago
    participant BaseDatos
    
    Usuario->>API: POST /pagos
    API->>ServicioPago: crearPago(monto, moneda, usuarioId)
    ServicioPago->>BaseDatos: validarUsuario(usuarioId)
    BaseDatos-->>ServicioPago: usuario
    ServicioPago->>BaseDatos: guardarPago(pago)
    BaseDatos-->>ServicioPago: pagoId
    ServicioPago-->>API: pagoId
    API-->>Usuario: 201 Created {pagoId}
"""
    
    patches = [
        AiPatch(
            targetPath="artifacts/diagramas/crear_pago.mmd",
            description="Crear diagrama de secuencia para crear pago",
            changes=[
                TextChange(op="insert", start=0, text=secuencia_content)
            ]
        )
    ]
    
    plan = AiPlan(
        steps=[
            "Identificar operación a diagramar",
            "Mapear participantes",
            "Definir interacciones",
            "Generar diagrama Mermaid"
        ],
        affectedFiles=["artifacts/diagramas/crear_pago.mmd"],
        citations=[]
    )
    
    return AiAction(
        id=str(uuid.uuid4()),
        command="secuencia",
        plan=plan,
        patches=patches,
        confidence=75,
        gaps=None,
        assumptions=None,
        createdAt=datetime.now().isoformat()
    )

def openapi_draft() -> AiAction:
    """Genera draft de OpenAPI"""
    openapi_content = """openapi: 3.0.3
info:
  title: API de Pagos
  version: 1.0.0
  description: API para gestión de pagos

servers:
  - url: https://api.ejemplo.com/v1
    description: Servidor de producción

paths:
  /pagos:
    post:
      summary: Crear un nuevo pago
      operationId: crearPago
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - monto
                - moneda
                - usuarioId
              properties:
                monto:
                  type: number
                  format: decimal
                moneda:
                  type: string
                  example: "USD"
                usuarioId:
                  type: string
                  format: uuid
      responses:
        '201':
          description: Pago creado exitosamente
          content:
            application/json:
              schema:
                type: object
                properties:
                  pagoId:
                    type: string
                    format: uuid
                  estado:
                    type: string
                    enum: [pendiente, procesado, rechazado]
        '400':
          description: Solicitud inválida
        '404':
          description: Usuario no encontrado
  
  /pagos/{pagoId}:
    get:
      summary: Consultar un pago
      operationId: consultarPago
      parameters:
        - name: pagoId
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Detalles del pago
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Pago'
        '404':
          description: Pago no encontrado

components:
  schemas:
    Pago:
      type: object
      properties:
        id:
          type: string
          format: uuid
        monto:
          type: number
          format: decimal
        moneda:
          type: string
        estado:
          type: string
          enum: [pendiente, procesado, rechazado]
        fechaCreacion:
          type: string
          format: date-time
        usuarioId:
          type: string
          format: uuid
"""
    
    patches = [
        AiPatch(
            targetPath="artifacts/openapi/openapi.yaml",
            description="Crear draft de OpenAPI",
            changes=[
                TextChange(op="insert", start=0, text=openapi_content)
            ]
        )
    ]
    
    plan = AiPlan(
        steps=[
            "Definir estructura base de OpenAPI",
            "Mapear operaciones a endpoints",
            "Definir schemas de datos",
            "Aplicar lineamientos de versionado y errores"
        ],
        affectedFiles=["artifacts/openapi/openapi.yaml"],
        citations=[
            SourceRef(
                id="openapi_guidelines",
                title="Lineamientos OpenAPI",
                type="standard",
                excerpt="Usar versionado en URL, códigos de error estándar HTTP"
            )
        ]
    )
    
    return AiAction(
        id=str(uuid.uuid4()),
        command="openapi_draft",
        plan=plan,
        patches=patches,
        confidence=80,
        gaps=None,
        assumptions=None,
        createdAt=datetime.now().isoformat()
    )

def revisar_contra_guias() -> AiAction:
    """Revisa artefactos contra guías internas"""
    plan = AiPlan(
        steps=[
            "Cargar guías de conocimiento",
            "Validar naming conventions",
            "Verificar estructura de OpenAPI",
            "Revisar completitud de documentación"
        ],
        affectedFiles=[],
        citations=[
            SourceRef(
                id="naming",
                title="Guía de Naming",
                type="standard"
            ),
            SourceRef(
                id="openapi_guidelines",
                title="Lineamientos OpenAPI",
                type="standard"
            )
        ]
    )
    
    return AiAction(
        id=str(uuid.uuid4()),
        command="revisar_contra_guias",
        plan=plan,
        patches=[],
        confidence=90,
        gaps=None,
        assumptions=None,
        createdAt=datetime.now().isoformat()
    )


