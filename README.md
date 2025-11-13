# 🚀 Asistente de Diseño de Software

MVP de un asistente basado en IA que analiza insumos de diseño y genera artefactos de diseño automáticamente (entidades, operaciones, secuencias, ADRs, OpenAPI drafts).

## 📦 Stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS + Monaco Editor + Mermaid + SwaggerUI
- **Backend**: FastAPI (Python) con endpoints mock
- **Storage**: Filesystem temporal en `./workspace/`

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+ y pnpm (o npm/yarn)
- Python 3.10+

### Backend

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# Linux/Mac
source .venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

El backend estará disponible en `http://localhost:8000`

### Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

El frontend estará disponible en `http://localhost:5173`

### Modo Frontend-Only (Mock)

Si no tienes Python o prefieres probar solo el frontend:

```bash
cd frontend
echo "VITE_MOCK=true" > .env
pnpm dev
```

## 📁 Estructura del Proyecto

```
asistente-diseno-demo/
├── frontend/
│   ├── src/
│   │   ├── components/     # Componentes UI
│   │   ├── features/       # Lógica de negocio
│   │   ├── pages/          # Páginas
│   │   └── lib/            # Utilidades
│   └── package.json
├── backend/
│   ├── main.py             # FastAPI app
│   ├── routers/            # Endpoints
│   ├── services/           # Lógica de negocio
│   ├── models/             # Schemas Pydantic
│   └── workspace/          # Archivos del workspace
└── README.md
```

## 🎯 Funcionalidades

### 1. Análisis de Insumos
- Sube archivos de contexto, casos de uso, NFRs
- Detecta gaps y preguntas faltantes
- Calcula nivel de confianza

### 2. Generación Automática
- **Entidades**: Tablas con atributos y tipos
- **Operaciones**: Comandos y queries con I/O
- **Diagramas**: Secuencias en Mermaid
- **OpenAPI**: Drafts de especificación

### 3. Auto-Run
- Ejecuta pipeline automáticamente al subir insumos
- Pausa si confianza < umbral o hay gaps
- Encadena: analizar → entidades → operaciones → secuencia → openapi

### 4. Edición y Diff
- Editor Monaco para MD/YAML/JSON/Mermaid
- Vista de diferencias antes de aplicar
- Aplicar patches automáticamente

### 5. Evidencias y Citas
- Referencias a guías y lineamientos
- Alertas de gaps con prioridad
- Supuestos detectados con ADRs provisionales

## 🔌 API Endpoints

### AI
- `POST /api/ai/analizar_insumos` - Analiza insumos disponibles
- `POST /api/ai/proponer_entidades` - Propone entidades
- `POST /api/ai/proponer_operaciones` - Propone operaciones
- `POST /api/ai/secuencia` - Genera diagrama de secuencia
- `POST /api/ai/openapi_draft` - Genera draft OpenAPI
- `POST /api/ai/revisar_contra_guias` - Revisa contra guías

### Artifacts
- `GET /api/artifacts/tree` - Árbol de archivos
- `GET /api/artifacts/file?path=...` - Lee archivo
- `POST /api/artifacts/file` - Guarda archivo
- `POST /api/artifacts/apply_patch` - Aplica patches

### Export
- `POST /api/export/zip` - Exporta workspace como ZIP

## 🧪 Datos de Ejemplo

El workspace incluye datos semilla en `backend/workspace/`:
- `inputs/contexto/contexto.md`
- `inputs/casos_uso/crear_pago.md`
- `inputs/nfr/nfr.md`
- `knowledge/naming.md`
- `knowledge/openapi_guidelines.md`

## 🎨 Comandos de Desarrollo

### Frontend
```bash
pnpm dev      # Desarrollo
pnpm build    # Build producción
pnpm test     # Tests
pnpm lint     # Linter
```

### Backend
```bash
uvicorn main:app --reload    # Desarrollo
pytest                        # Tests (cuando se implementen)
```

## 📝 Variables de Entorno

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:8000/api
VITE_MOCK=false  # true para modo mock sin backend
```

### Backend (.env opcional)
```
WORKSPACE_DIR=./workspace
```

## 🧩 Uso

1. **Inicio**: Selecciona Aplicación e Iniciativa
2. **Subir Insumos**: Arrastra archivos o usa el botón
3. **Auto-Run**: Se ejecuta automáticamente si está habilitado
4. **Revisar**: Ve el plan, patches y citas en el chat
5. **Aplicar**: Aplica cambios o edita manualmente
6. **Exportar**: Descarga el workspace completo como ZIP

## 🧹 Calidad

- TypeScript estricto
- ESLint + Prettier
- Manejo de errores con toasts
- UI accesible

## 📚 Próximos Pasos

- [ ] Integración con LLM real (OpenAI, Anthropic, etc.)
- [ ] Persistencia en base de datos
- [ ] Tests unitarios y E2E
- [ ] Autenticación y multi-usuario
- [ ] Historial de cambios y versionado
- [ ] Exportación a formatos adicionales

## 📄 Licencia

MIT


