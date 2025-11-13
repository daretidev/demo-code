# 🚀 Codegen Prompt — Asistente de Diseño de Software (Demo)

> Objetivo: Generar **código ejecutable** para un MVP de *Asistente de Diseño de Software* (chat‑first, auto‑run) que analiza insumos de diseño, propone artefactos (entidades, operaciones, secuencias, ADRs, OpenAPI draft), muestra **plan+patch+citas**, y permite **diff y aplicar cambios**. Stack simple, fácil de mantener. **Listo para correr en local.**

---

## 📦 Stack elegido (simple)

- **Frontend**: React + Vite, TypeScript, Tailwind + shadcn/ui, **Monaco Editor**, **Mermaid (WASM)**, **SwaggerUI React**, Zustand (estado UI), React Query (data), JSZip (export), i18next (ES).
- **Backend**: **FastAPI (Python)** con uvicorn. Rutas REST simples; **mock IA** (respuestas deterministas) para demo; CORS habilitado.
- **Storage (demo)**: filesystem temporal en `./workspace/` + SQLite opcional para historial (no obligatorio).
- **Testing**: Vitest + React Testing Library (frontend), pytest (backend).
- **Tooling**: ruff/black (Python), eslint/prettier (TS).

> *Si no hay Python disponible, permitir un modo **frontend-only** con mocks en el cliente (flag `VITE_MOCK=true`).*

---

## 🗂️ Estructura del repo

```
asistente-diseno-demo/
├─ frontend/
│  ├─ src/
│  │  ├─ components/ (AppShell, SidebarTree, ChatPanel, EditorPanel, DiagramView, DiffPanel, EvidencePanel, AlertsPanel, MetadataPanel, UploadModal, MetricBar)
│  │  ├─ features/
│  │  │  ├─ workspace/ (store.ts, actions.ts, validators.ts, types.ts)
│  │  │  └─ ai/ (commands.ts, adapters.ts, types.ts)
│  │  ├─ pages/ (Home.tsx, Studio.tsx)
│  │  ├─ lib/ (mermaid.ts, openapi.ts, zip.ts)
│  │  └─ main.tsx, app.css
│  ├─ index.html, vite.config.ts, tailwind.config.ts
│  └─ package.json
├─ backend/
│  ├─ main.py
│  ├─ routers/ (ai.py, artifacts.py, render.py)
│  ├─ services/ (ai_service.py, diff_service.py, render_service.py, knowledge_service.py)
│  ├─ models/ (schemas.py)
│  ├─ workspace/ (inputs/, artifacts/)
│  └─ requirements.txt
├─ README.md
└─ .env.example
```

---

## ✅ Requisitos funcionales (Frontend)

1. **Home/Selector**: elegir *Aplicación* y *Iniciativa*. Botones: *Subir insumos*, *Guardar draft*, *Export ZIP*. Toggle **Auto-Run** y *Umbral de confianza*.
2. **Sidebar** con secciones:
   - *Prerequisitos (inputs)*: `contexto/`, `casos_uso/`, `hu/`, `contratos/`, `nfr/`.
   - *Artefactos generados*: `entidades/`, `operaciones/`, `diagramas/`, `adrs/`, `openapi/`.
3. **Chat IA**: acepta comandos y muestra **Plan + Patches + Citas + Confianza + Supuestos** con botones *Ver diff*, *Aplicar cambios*, *Generar ADR*.
4. **Código**: editor Monaco para MD/YAML/JSON/Mermaid. Acciones: *Validar*, *Prettify*, *Aplicar Patch*.
5. **Vista**: render **Mermaid** con zoom/pan; **SwaggerUI** read-only para `openapi.yaml`.
6. **Diff** textual (Monaco differ) y vista previa render (si es diagrama).
7. **Evidence & Alerts (panel derecho)**: citas clicables (preview), preguntas/faltantes con prioridad, supuestos y ADRs provisionales.
8. **Auto-Run**: al subir insumos, ejecutar `/analizar_insumos` → si pasa umbral, encadenar `/proponer_entidades` → `/proponer_operaciones` → `/secuencia` → `/openapi_draft`; pausar si *confianza* < umbral o hay gaps.
9. **Persistencia demo**: autosave en `localStorage`/IndexedDB; *Guardar draft* a backend; **Export ZIP** con `/inputs`, `/artifacts`, `workspace.json`, `metrics.json`.

---

## 🔌 API Backend (FastAPI)

Base URL: `http://localhost:8000/api`

- `POST /ai/analizar_insumos` → `AiAction`
- `POST /ai/proponer_entidades` → `AiAction`
- `POST /ai/proponer_operaciones` → `AiAction`
- `POST /ai/secuencia` → `AiAction`
- `POST /ai/openapi_draft` → `AiAction`
- `POST /ai/revisar_contra_guias` → `AiAction`
- `POST /artifacts/apply_patch` → `{ok, updatedFiles[]}` (aplica cambios en workspace)
- `GET  /artifacts/tree` → árbol `inputs/` y `artifacts/`
- `GET  /artifacts/file?path=...` → `{content, meta}`
- `POST /artifacts/file` → guarda texto `{path, content}`
- `POST /export/zip` → devuelve ZIP

> **Mock IA**: `services/ai_service.py` debe devolver contenidos deterministas y útiles, incluyendo **citations** a `knowledge/*.md` con excerpts.

### Esquemas (compartidos)
```ts
// frontend/src/features/ai/types.ts
export type SourceRef = { id:string; title:string; type:"policy"|"standard"|"pattern"|"example"|"adr_previos"; excerpt?:string };
export type TextChange = { op:"insert"|"delete"|"replace"; start?:number; end?:number; text?:string };
export type AiPatch = { targetPath:string; description:string; changes:TextChange[] };
export type AiPlan  = { steps:string[]; affectedFiles:string[]; citations:SourceRef[] };
export type Gap = { id:string; question:string; priority:1|2|3; relatedInputs?:string[] };
export type Assumption = { id:string; text:string; basis?:SourceRef[]; impact?:string[] };
export type AiAction = {
  id:string; command:string; plan:AiPlan; patches:AiPatch[];
  confidence:number; gaps?:Gap[]; assumptions?:Assumption[]; createdAt:string;
};
```

---

## 🧠 Mock IA (reglas mínimas)

- `/analizar_insumos`:
  - Detectar presencia/ausencia de: `inputs/contexto/*.md`, `inputs/casos_uso/*.md`, `inputs/nfr/*.md`.
  - Si faltan → `gaps[]` con prioridad (1 crítico).
  - `confidence = 30–90` según completitud.
  - `citations`: retornar 1–3 reglas desde `knowledge/`.
- `/proponer_entidades`:
  - Leer `casos_uso/` → crear `artifacts/entidades/*.md` con tablas (Entidad, Atributos, Descripción).
  - `assumptions[]` si infiere algo.
- `/proponer_operaciones`:
  - Crear `artifacts/operaciones/*.md` con comandos/queries + I/O.
- `/secuencia`:
  - Crear `artifacts/diagramas/<operacion>.mmd` (Mermaid sequence).
- `/openapi_draft`:
  - Generar `artifacts/openapi/openapi.yaml` con 1–3 endpoints de ejemplo, compatible con SwaggerUI.
- Todas retornan **plan + patches + citations (+confidence)**.

---

## 🧰 Comandos de desarrollo

### Frontend
```bash
cd frontend
pnpm i
pnpm dev         # http://localhost:5173
pnpm test
pnpm build
```

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Variables de entorno
```
# .env (frontend)
VITE_API_BASE_URL=http://localhost:8000/api
VITE_MOCK=false  # true = sin backend

# backend/.env (opcional)
WORKSPACE_DIR=./workspace
```

---

## 🧪 Criterios de aceptación (demo)

- Subo 3 insumos: `contexto.md`, `caso_uso_crear_pago.md`, `nfr.md` → **Auto-Run** ejecuta `/analizar_insumos`.
- Si hay *gaps*, veo **panel de preguntas** y el pipeline se pausa.
- Con datos suficientes, se encadenan: **entidades → operaciones → secuencia → openapi**.
- Puedo revisar **plan + diff** y **aplicar**; se crean/actualizan archivos en `artifacts/`.
- Puedo abrir **OpenAPI** en SwaggerUI y ver un **diagrama Mermaid** renderizado.
- Puedo **Export ZIP** con `/inputs`, `/artifacts`, `workspace.json`, `metrics.json`.
- Métricas mínimas: tiempo a primer artefacto, #patches, #lint.

---

## 🧹 Calidad y DX

- ESLint + Prettier + Husky (pre-commit).
- Tipado estricto TS (`"strict": true`).
- Manejar errores con toasts y mensajes claros.
- UI accesible (focus-visible, roles ARIA en árbol).
- No usar librerías pesadas extra; priorizar WASM local para Mermaid.

---

## 📝 Tareas de implementación (orden sugerido)

1. **Backend**: FastAPI base + CORS + endpoints `artifacts` (read/write/tree).
2. **Mock IA**: endpoints `/ai/*` con respuestas deterministas.
3. **Frontend**: AppShell + rutas + estado `workspace` + UploadModal.
4. Sidebar con **Inputs** y **Artefactos**; editor Monaco.
5. Chat IA (adaptador) + render de respuesta **Plan+Patch**.
6. **ApplyPatch** + DiffPanel + estados `generated/edited/outdated`.
7. MermaidView + SwaggerUI.
8. EvidencePanel + AlertsPanel + Auto-Run orchestrator.
9. Autosave + Export ZIP + métricas mínimas.
10. README con instrucciones claras.

---

## 🧪 Datos de ejemplo (semilla en backend/workspace)

```
inputs/contexto/contexto.md
inputs/casos_uso/crear_pago.md
inputs/nfr/nfr.md
knowledge/naming.md
knowledge/openapi_guidelines.md
```

- `knowledge/naming.md` → ejemplo de guía con 3–5 reglas simples.
- `knowledge/openapi_guidelines.md` → ejemplo de estructura de paths, versionado, errores estándar.

---

## 🏁 Entregables esperados

- Repos `frontend/` y `backend/` funcionales.
- Scripts `dev` en ambos.
- Workspace con datos semilla.
- Demo en video opcional: flujo feliz 3–5 min.

> **IMPORTANTE**: Mantener el código modular y pequeño; todo debe poder correrse **en local** sin credenciales externas.
