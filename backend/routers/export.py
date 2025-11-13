import os
import zipfile
import json
from fastapi import APIRouter
from fastapi.responses import Response
from datetime import datetime

router = APIRouter()
WORKSPACE_DIR = os.getenv("WORKSPACE_DIR", "./workspace")

@router.post("/zip")
async def export_zip():
    """Exporta el workspace como ZIP"""
    import io
    
    zip_buffer = io.BytesIO()
    
    with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
        # Agregar inputs
        inputs_dir = os.path.join(WORKSPACE_DIR, "inputs")
        if os.path.exists(inputs_dir):
            for root, dirs, files in os.walk(inputs_dir):
                for file in files:
                    file_path = os.path.join(root, file)
                    arcname = os.path.relpath(file_path, WORKSPACE_DIR)
                    zip_file.write(file_path, arcname)
        
        # Agregar artifacts
        artifacts_dir = os.path.join(WORKSPACE_DIR, "artifacts")
        if os.path.exists(artifacts_dir):
            for root, dirs, files in os.walk(artifacts_dir):
                for file in files:
                    file_path = os.path.join(root, file)
                    arcname = os.path.relpath(file_path, WORKSPACE_DIR)
                    zip_file.write(file_path, arcname)
        
        # Agregar workspace.json
        workspace_meta = {
            "exportedAt": datetime.now().isoformat(),
            "version": "1.0.0"
        }
        zip_file.writestr("workspace.json", json.dumps(workspace_meta, indent=2))
        
        # Agregar metrics.json (placeholder)
        metrics = {
            "timeToFirstArtifact": 0,
            "patchesApplied": 0,
            "lintViolations": 0,
            "documentsCited": 0
        }
        zip_file.writestr("metrics.json", json.dumps(metrics, indent=2))
    
    zip_buffer.seek(0)
    
    return Response(
        content=zip_buffer.getvalue(),
        media_type="application/zip",
        headers={"Content-Disposition": "attachment; filename=workspace-export.zip"}
    )


