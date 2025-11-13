from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

class SourceRef(BaseModel):
    id: str
    title: str
    type: str  # "policy" | "standard" | "pattern" | "example" | "adr_previos"
    excerpt: Optional[str] = None

class TextChange(BaseModel):
    op: str  # "insert" | "delete" | "replace"
    start: Optional[int] = None
    end: Optional[int] = None
    text: Optional[str] = None

class AiPatch(BaseModel):
    targetPath: str
    description: str
    changes: List[TextChange]

class AiPlan(BaseModel):
    steps: List[str]
    affectedFiles: List[str]
    citations: List[SourceRef]

class Gap(BaseModel):
    id: str
    question: str
    priority: int  # 1 | 2 | 3
    relatedInputs: Optional[List[str]] = None

class Assumption(BaseModel):
    id: str
    text: str
    basis: Optional[List[SourceRef]] = None
    impact: Optional[List[str]] = None

class AiAction(BaseModel):
    id: str
    command: str
    plan: AiPlan
    patches: List[AiPatch]
    confidence: int
    gaps: Optional[List[Gap]] = None
    assumptions: Optional[List[Assumption]] = None
    createdAt: str

class FileContent(BaseModel):
    content: str
    meta: Optional[dict] = None

class FileSave(BaseModel):
    path: str
    content: str

class ApplyPatchRequest(BaseModel):
    patches: List[AiPatch]

class ApplyPatchResponse(BaseModel):
    ok: bool
    updatedFiles: List[str]


