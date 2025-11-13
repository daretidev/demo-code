import { useEffect, useRef, useState } from 'react'
import { useWorkspaceStore } from '@/features/workspace/store'
import SwaggerUI from 'swagger-ui-react'
import 'swagger-ui-react/swagger-ui.css'
import { toast } from 'sonner'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
const MOCK_MODE = import.meta.env.VITE_MOCK === 'true'

export default function SwaggerView() {
  const { selectedFile } = useWorkspaceStore()
  const [spec, setSpec] = useState<any>(null)
  const swaggerRef = useRef<any>(null)

  useEffect(() => {
    if (!selectedFile || (!selectedFile.endsWith('.yaml') && !selectedFile.endsWith('.yml'))) {
      setSpec(null)
      return
    }

    const loadSpec = async () => {
      try {
        let content = ''
        
        if (MOCK_MODE) {
          content = `openapi: 3.0.3
info:
  title: API de Ejemplo
  version: 1.0.0
paths:
  /pagos:
    get:
      summary: Listar pagos
      responses:
        '200':
          description: OK`
        } else {
          const response = await fetch(`${API_BASE_URL}/artifacts/file?path=${encodeURIComponent(selectedFile)}`)
          if (!response.ok) throw new Error('Error al cargar')
          const data = await response.json()
          content = data.content || ''
        }

        // Parse YAML (simplified - in production use a proper YAML parser)
        try {
          // Try to parse as JSON first
          const parsed = JSON.parse(content)
          setSpec(parsed)
        } catch {
          // If not JSON, assume it's YAML and pass as string
          // SwaggerUI can handle YAML strings
          setSpec(content)
        }
      } catch (error) {
        toast.error('Error al cargar especificación OpenAPI')
        setSpec(null)
      }
    }

    loadSpec()
  }, [selectedFile])

  if (!selectedFile || (!selectedFile.endsWith('.yaml') && !selectedFile.endsWith('.yml'))) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        Selecciona un archivo OpenAPI (.yaml/.yml) para ver la documentación
      </div>
    )
  }

  if (!spec) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        Cargando especificación...
      </div>
    )
  }

  return (
    <div className="h-full overflow-auto">
      <SwaggerUI spec={spec} />
    </div>
  )
}


