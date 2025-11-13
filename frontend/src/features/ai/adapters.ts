import { AiAction } from './types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
const MOCK_MODE = import.meta.env.VITE_MOCK === 'true'

// Mock responses for frontend-only mode
const mockResponses: Record<string, () => AiAction> = {
  analizar_insumos: () => ({
    id: '1',
    command: 'analizar_insumos',
    plan: {
      steps: ['Analizar contexto', 'Identificar casos de uso', 'Validar completitud'],
      affectedFiles: [],
      citations: [{
        id: 'naming',
        title: 'Guía de Naming',
        type: 'standard',
        excerpt: 'Usar nombres descriptivos'
      }]
    },
    patches: [],
    confidence: 75,
    gaps: [{
      id: 'gap-1',
      question: '¿Cuál es el contexto del sistema?',
      priority: 1
    }],
    assumptions: [],
    createdAt: new Date().toISOString()
  }),
  proponer_entidades: () => ({
    id: '2',
    command: 'proponer_entidades',
    plan: {
      steps: ['Analizar casos de uso', 'Definir entidades', 'Generar documento'],
      affectedFiles: ['artifacts/entidades/entidades.md'],
      citations: []
    },
    patches: [{
      targetPath: 'artifacts/entidades/entidades.md',
      description: 'Crear entidades',
      changes: [{
        op: 'insert',
        start: 0,
        text: '# Entidades\n\n## Usuario\n| Atributo | Tipo |\n|----------|------|\n| id | UUID |\n'
      }]
    }],
    confidence: 85,
    gaps: [],
    assumptions: [],
    createdAt: new Date().toISOString()
  }),
  proponer_operaciones: () => ({
    id: '3',
    command: 'proponer_operaciones',
    plan: {
      steps: ['Identificar comandos', 'Definir I/O', 'Generar documento'],
      affectedFiles: ['artifacts/operaciones/operaciones.md'],
      citations: []
    },
    patches: [{
      targetPath: 'artifacts/operaciones/operaciones.md',
      description: 'Crear operaciones',
      changes: [{
        op: 'insert',
        start: 0,
        text: '# Operaciones\n\n## CrearPago\n**Tipo**: Comando\n'
      }]
    }],
    confidence: 80,
    gaps: [],
    assumptions: [],
    createdAt: new Date().toISOString()
  }),
  secuencia: () => ({
    id: '4',
    command: 'secuencia',
    plan: {
      steps: ['Identificar operación', 'Mapear participantes', 'Generar diagrama'],
      affectedFiles: ['artifacts/diagramas/crear_pago.mmd'],
      citations: []
    },
    patches: [{
      targetPath: 'artifacts/diagramas/crear_pago.mmd',
      description: 'Crear diagrama de secuencia',
      changes: [{
        op: 'insert',
        start: 0,
        text: 'sequenceDiagram\n    participant A\n    participant B\n    A->>B: Request\n'
      }]
    }],
    confidence: 75,
    gaps: [],
    assumptions: [],
    createdAt: new Date().toISOString()
  }),
  openapi_draft: () => ({
    id: '5',
    command: 'openapi_draft',
    plan: {
      steps: ['Definir estructura', 'Mapear endpoints', 'Aplicar lineamientos'],
      affectedFiles: ['artifacts/openapi/openapi.yaml'],
      citations: [{
        id: 'openapi_guidelines',
        title: 'Lineamientos OpenAPI',
        type: 'standard'
      }]
    },
    patches: [{
      targetPath: 'artifacts/openapi/openapi.yaml',
      description: 'Crear draft OpenAPI',
      changes: [{
        op: 'insert',
        start: 0,
        text: 'openapi: 3.0.3\ninfo:\n  title: API\n  version: 1.0.0\n'
      }]
    }],
    confidence: 80,
    gaps: [],
    assumptions: [],
    createdAt: new Date().toISOString()
  }),
  revisar_contra_guias: () => ({
    id: '6',
    command: 'revisar_contra_guias',
    plan: {
      steps: ['Cargar guías', 'Validar naming', 'Revisar estructura'],
      affectedFiles: [],
      citations: []
    },
    patches: [],
    confidence: 90,
    gaps: [],
    assumptions: [],
    createdAt: new Date().toISOString()
  })
}

export async function callAiCommand(command: string): Promise<AiAction> {
  if (MOCK_MODE) {
    const mockFn = mockResponses[command]
    if (mockFn) {
      return Promise.resolve(mockFn())
    }
    throw new Error(`Unknown command: ${command}`)
  }

  const response = await fetch(`${API_BASE_URL}/ai/${command}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  })

  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`)
  }

  return response.json()
}

export async function applyPatches(patches: AiAction['patches']): Promise<{ ok: boolean; updatedFiles: string[] }> {
  if (MOCK_MODE) {
    return Promise.resolve({
      ok: true,
      updatedFiles: patches.map(p => p.targetPath)
    })
  }

  const response = await fetch(`${API_BASE_URL}/artifacts/apply_patch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ patches })
  })

  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`)
  }

  return response.json()
}


