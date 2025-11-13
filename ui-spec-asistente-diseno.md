# 🧩 Asistente de Diseño de Software – Definición de Interfaz (UI Spec)

## 🎯 Objetivo
Asistente web basado en IA que recibe **insumos de diseño de software** (contexto, casos de uso, contratos, NFRs), los analiza automáticamente y **genera artefactos de diseño** (entidades, operaciones, secuencias, ADRs, OpenAPI), citando **lineamientos y guías internas**.

---

## 🧭 Estructura General

**Diseño tipo IDE/Studio de Arquitectura**, con tres zonas principales:

```
┌────────────────────────────────────────────────────────────────────────────┐
│ Topbar (acciones globales)                                                 │
├────────────────────────────────────────────────────────────────────────────┤
│ Sidebar izquierdo (árbol de insumos y artefactos)  │ Área central (tabs)   │
│────────────────────────────────────────────────────┼───────────────────────│
│ [ Sección Inputs ]                                │ [ Chat IA ]           │
│ - Contexto del sistema                             │ [ Código / Vista ]    │
│ - Casos de uso                                     │ [ Diff / ADRs ]      │
│ - Historias de usuario                             │                       │
│ - Contratos existentes                              │                       │
│ - Requisitos no funcionales                         │                       │
│                                                     │                       │
│ [ Sección Artefactos generados ]                    │                       │
│ - Entidades                                         │ Panel derecho:        │
│ - Operaciones                                       │ Evidencias / Alertas  │
│ - Diagramas (Mermaid/PlantUML)                      │ Supuestos / ADRs     │
│ - ADRs                                              │                       │
│ - OpenAPI Drafts                                   │                       │
└────────────────────────────────────────────────────┴───────────────────────┘
```

---

## 🧱 Layout principal

### 1️⃣ **Topbar**
- Logo / Nombre del asistente
- Selectores:
  - **Aplicación** (Dropdown)
  - **Iniciativa** (Dropdown)
- Toggle: `Auto-Run [ON/OFF]`
- Slider: `Umbral de confianza [0–100]`
- Botones:
  - **Subir insumos**
  - **Guardar draft**
  - **Exportar ZIP**
  - ⚙️ Menú (idioma, tema oscuro)

---

### 2️⃣ **Sidebar izquierdo**
**Título:** “Workspace”
- **Sección: Prerequisitos (Inputs)**
  - Archivos por tipo (`contexto/`, `casos_uso/`, `hu/`, `contratos/`, `nfr/`)
  - Iconos por tipo de documento (🗒️, ⚙️, 🔗, ⚠️)
  - Estado (🟢 completo / 🟡 incompleto)
- **Sección: Artefactos generados**
  - `entidades/`, `operaciones/`, `diagramas/`, `adrs/`, `openapi/`
  - Cada elemento tiene badge de estado: `generated`, `edited`, `outdated`
  - Hover → preview rápido o diff resumido

---

### 3️⃣ **Área central (Tabs principales)**

#### 🧠 **Chat IA**
- Interfaz de chat tipo asistente conversacional
- Mensajes con roles diferenciados:
  - **Usuario (azul)**: instrucciones, respuestas
  - **IA (gris)**: resultados, “plan + patch + citas”
- Estructura de respuesta IA:
  - **Título**: acción ejecutada (/analizar_insumos, /proponer_entidades, etc.)
  - **Plan**: lista numerada de pasos
  - **Confianza (%)**
  - **Citas**: chips con íconos de tipo (📘policy, 🧱pattern, 🧩standard)
  - **Assumptions detectados**
  - Botones:
    - [Ver diff]  
    - [Aplicar cambios]  
    - [Generar ADR]

#### 📝 **Código**
- Editor Monaco
- Soporta:
  - Markdown (contexto, ADRs)
  - YAML/JSON (OpenAPI)
  - Mermaid/PUML (diagramas)
- Features:
  - Lint básico
  - Syntax highlight
  - Botones: `Validar`, `Prettify`, `Aplicar Patch`
  - Estado visible: *draft/edited/generated*

#### 🧭 **Vista (Render)**
- Render de diagramas (Mermaid/PlantUML)
- Controles: Zoom, Pan, Export SVG
- Botón: “Editar diagrama como código”
- Para OpenAPI: vista SwaggerUI read-only

#### 🔀 **Diff**
- Panel doble (izquierda: versión actual, derecha: patch propuesto)
- Highlight lineal o visual (para diagramas)
- Botones: [Aplicar], [Descartar], [Guardar snapshot]

#### 📜 **ADRs**
- Lista o vista única del ADR generado
- Campos visibles:
  - Contexto
  - Decisión
  - Consecuencias
  - Supuestos y evidencias
- Estado: `provisional` o `final`

---

### 4️⃣ **Panel derecho**
**Pestañas colapsables:**
- **Evidencias & Citas**  
  - Lista de documentos referenciados (con icono de tipo)
  - Botón “Ver fuente” (abre modal con preview)
- **Alertas & Faltantes**
  - Preguntas generadas en `/analizar_insumos`
  - Prioridad visual (1 rojo, 2 naranja, 3 gris)
  - Campo de respuesta rápida
- **Supuestos / ADRs automáticos**
  - Lista de supuestos asumidos por IA
  - Botón “Abrir ADR” vinculado

---

### 5️⃣ **Modal: Subir Insumos**
- Drag & drop o “Elegir archivos”
- Soporta `.md`, `.yaml`, `.json`, `.txt`
- Selector de tipo: contexto / caso de uso / historia / contrato / NFR
- Preview + botón [Subir al workspace]

---

## ⚙️ Comportamientos interactivos

### 🔁 Auto-Run (modo automático)
- Se activa al subir insumos nuevos.
- Ejecución secuencial:
  1. `/analizar_insumos`
  2. `/proponer_entidades`
  3. `/proponer_operaciones`
  4. `/secuencia`
  5. `/openapi_draft`
- Si `confianza < umbral` o `faltantes > 0` → pausa + muestra preguntas en panel derecho.
- Si detecta supuestos → crea ADR provisional automáticamente.

### ✏️ Edición manual
- Cualquier artefacto editable desde el tab “Código”.
- Cambios locales → estado “edited” + badge 🔵
- Auto-save cada 15s o al perder foco.

### 💬 Generación de ADR automática
- Disparada por supuestos detectados.
- ADR provisional aparece en la lista de artefactos.
- Contiene:
  - Contexto (qué faltaba)
  - Decisión provisional
  - Consecuencias
  - Referencias a guías (citas)

### ⚠️ Alertas inteligentes
- Al editar un artefacto dependiente, alerta:  
  “Este cambio puede afectar ‘operaciones/crear_pago.md’”
- Colores:  
  - 🔴 crítico (faltante bloqueante)  
  - 🟠 revisión sugerida  
  - 🟢 validado  

### 💾 Exportación
- Botón “Export ZIP” → descarga estructura:
  ```
  /inputs/
  /artifacts/
  workspace.json
  metrics.json
  ```
- Incluye metadatos de citas, estado, y telemetría básica.

---

## 🎨 Estilo visual (referencia)
- **Tema oscuro** tipo VSCode
- Paleta: azul índigo + gris carbón
- Tipografía: Inter / JetBrains Mono
- Códigos coloreados por tipo de documento:
  - `.md` → verde
  - `.mmd` → azul
  - `.yaml` → naranja
  - `.adr` → violeta
- Badges de estado:
  - 🟢 generated
  - 🔵 edited
  - 🟡 outdated
  - ⚪ draft

---

## 📊 Métricas mostradas (inferior o modal)
- ⏱️ Tiempo a primer artefacto
- ⚙️ Acciones autoejecutadas
- ❓ Preguntas resueltas
- 💬 ADRs generados
- 🧩 Violaciones lint
- 📘 Documentos citados

---

## 🧩 Flujos clave (UX)

### 🎬 Flujo 1: Análisis automático
1. Usuario sube “Contexto”, “Caso de uso” y “Contrato”.
2. Auto-Run ejecuta `/analizar_insumos`.
3. Pregunta detectada → se muestra en panel derecho.
4. Usuario responde → pipeline continúa.
5. Se generan entidades, operaciones y diagrama.

### 💬 Flujo 2: Supuestos detectados
1. IA detecta ambigüedad (“plazo de liquidación no definido”).
2. Genera ADR “Supuestos de liquidación”.
3. ADR aparece en artefactos → editable.
4. Panel de Evidencias muestra cita al lineamiento de tiempos de proceso.

### ⚙️ Flujo 3: Edición manual
1. Usuario abre `operaciones/crear_pago.md`.
2. Edita parámetros → estado “edited”.
3. Chat IA detecta cambio → sugiere actualizar diagrama y OpenAPI.

---

## 🧩 Componentes clave (para prototipado)
- Topbar (selector, toggle, botones)
- SidebarTree (inputs + artifacts)
- ChatPanel (mensajes, plan, patch, citas)
- EditorPanel (Monaco)
- DiagramView (Mermaid render)
- DiffPanel (2-column diff)
- EvidencePanel (citas, alertas, ADRs)
- UploadModal (inputs)
- MetricBar (resumen inferior)

---

## 🧾 Notas para IA de diseño
- Mantener look & feel profesional (tema oscuro, interfaz de IDE)
- Flujo principal debe visualizarse en **modo conversación + generación progresiva**
- No incluir backend; toda la lógica simulada visualmente
- Mostrar el estado del sistema en tiempo real (badges, alertas, progresos)
- Incluir al menos un ejemplo visible de:
  - Chat IA con plan + patch
  - Diff con cambios resaltados
  - Panel derecho con citas a guías
