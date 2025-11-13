from typing import List
from models.schemas import AiPatch, TextChange

def apply_patch(content: str, patch: AiPatch) -> str:
    """Aplica un patch a un contenido"""
    result = content
    changes = sorted(patch.changes, key=lambda c: c.start or 0, reverse=True)
    
    for change in changes:
        if change.op == "insert":
            pos = change.start or 0
            result = result[:pos] + (change.text or "") + result[pos:]
        elif change.op == "delete":
            start = change.start or 0
            end = change.end or len(result)
            result = result[:start] + result[end:]
        elif change.op == "replace":
            start = change.start or 0
            end = change.end or len(result)
            result = result[:start] + (change.text or "") + result[end:]
    
    return result


