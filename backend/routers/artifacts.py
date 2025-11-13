import os
from fastapi import APIRouter, Query, HTTPException
from models.schemas import FileContent, FileSave, ApplyPatchRequest, ApplyPatchResponse
from services import diff_service

router = APIRouter()
WORKSPACE_DIR = os.getenv("WORKSPACE_DIR", "./workspace")

def _ensure_dir(path: str):
    os.makedirs(os.path.dirname(path), exist_ok=True)

@router.get("/tree")
async def get_tree():
    """Retorna el árbol de archivos del workspace"""
    def build_tree(dir_path: str, rel_path: str = ""):
        tree = {}
        if not os.path.exists(dir_path):
            return tree
        
        for item in os.listdir(dir_path):
            item_path = os.path.join(dir_path, item)
            item_rel = os.path.join(rel_path, item) if rel_path else item
            
            if os.path.isdir(item_path):
                children = build_tree(item_path, item_rel)
                tree[item] = {
                    "name": item,
                    "type": "directory",
                    "children": children
                }
            else:
                tree[item] = {
                    "name": item,
                    "type": "file"
                }
        
        return tree
    
    # Separar inputs y artifacts
    result = {}
    inputs_dir = os.path.join(WORKSPACE_DIR, "inputs")
    artifacts_dir = os.path.join(WORKSPACE_DIR, "artifacts")
    
    if os.path.exists(inputs_dir):
        result["inputs"] = build_tree(inputs_dir, "inputs")
    
    if os.path.exists(artifacts_dir):
        result["artifacts"] = build_tree(artifacts_dir, "artifacts")
    
    return result

@router.get("/file")
async def get_file(path: str = Query(...)):
    """Lee un archivo del workspace"""
    full_path = os.path.join(WORKSPACE_DIR, path)
    
    if not os.path.exists(full_path):
        raise HTTPException(status_code=404, detail="File not found")
    
    if not os.path.isfile(full_path):
        raise HTTPException(status_code=400, detail="Path is not a file")
    
    with open(full_path, "r", encoding="utf-8") as f:
        content = f.read()
    
    return FileContent(
        content=content,
        meta={"path": path, "size": len(content)}
    )

@router.post("/file")
async def save_file(file: FileSave):
    """Guarda un archivo en el workspace"""
    full_path = os.path.join(WORKSPACE_DIR, file.path)
    _ensure_dir(full_path)
    
    with open(full_path, "w", encoding="utf-8") as f:
        f.write(file.content)
    
    return {"ok": True, "path": file.path}

@router.post("/apply_patch", response_model=ApplyPatchResponse)
async def apply_patch(request: ApplyPatchRequest):
    """Aplica patches a archivos"""
    updated_files = []
    
    for patch in request.patches:
        full_path = os.path.join(WORKSPACE_DIR, patch.targetPath)
        
        # Leer contenido actual o usar vacío
        current_content = ""
        if os.path.exists(full_path):
            with open(full_path, "r", encoding="utf-8") as f:
                current_content = f.read()
        
        # Aplicar patch
        new_content = diff_service.apply_patch(current_content, patch)
        
        # Guardar
        _ensure_dir(full_path)
        with open(full_path, "w", encoding="utf-8") as f:
            f.write(new_content)
        
        updated_files.append(patch.targetPath)
    
    return ApplyPatchResponse(ok=True, updatedFiles=updated_files)

