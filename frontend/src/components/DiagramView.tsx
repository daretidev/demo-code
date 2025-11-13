import { useEffect, useRef, useState } from 'react'
import { useWorkspaceStore } from '@/features/workspace/store'
import { renderMermaid } from '@/lib/mermaid'
import { ZoomIn, ZoomOut, Download } from 'lucide-react'
import { toast } from 'sonner'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
const MOCK_MODE = import.meta.env.VITE_MOCK === 'true'

export default function DiagramView() {
  const { selectedFile } = useWorkspaceStore()
  const [svg, setSvg] = useState<string>('')
  const [zoom, setZoom] = useState(1)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!selectedFile || !selectedFile.endsWith('.mmd')) {
      setSvg('')
      return
    }

    const loadAndRender = async () => {
      try {
        let content = ''
        
        if (MOCK_MODE) {
          content = `sequenceDiagram
    participant A
    participant B
    A->>B: Request
    B-->>A: Response`
        } else {
          const response = await fetch(`${API_BASE_URL}/artifacts/file?path=${encodeURIComponent(selectedFile)}`)
          if (!response.ok) throw new Error('Error al cargar')
          const data = await response.json()
          content = data.content || ''
        }

        if (content) {
          const rendered = await renderMermaid(content, `diagram-${selectedFile}`)
          setSvg(rendered)
        }
      } catch (error) {
        toast.error('Error al renderizar diagrama')
        setSvg('')
      }
    }

    loadAndRender()
  }, [selectedFile])

  if (!selectedFile || !selectedFile.endsWith('.mmd')) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        Selecciona un archivo .mmd para ver el diagrama
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-border px-4 py-2 flex items-center justify-between">
        <div className="text-sm font-medium">{selectedFile}</div>
        <div className="flex gap-2">
          <button
            onClick={() => setZoom(prev => Math.min(prev + 0.1, 2))}
            className="p-1 hover:bg-secondary rounded"
          >
            <ZoomIn size={18} />
          </button>
          <button
            onClick={() => setZoom(prev => Math.max(prev - 0.1, 0.5))}
            className="p-1 hover:bg-secondary rounded"
          >
            <ZoomOut size={18} />
          </button>
          <button
            onClick={() => {
              if (svg) {
                const blob = new Blob([svg], { type: 'image/svg+xml' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `${selectedFile.replace('.mmd', '')}.svg`
                a.click()
                URL.revokeObjectURL(url)
              }
            }}
            className="p-1 hover:bg-secondary rounded"
          >
            <Download size={18} />
          </button>
        </div>
      </div>
      
      <div 
        ref={containerRef}
        className="flex-1 overflow-auto bg-background p-4 flex items-center justify-center"
        style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
      >
        {svg ? (
          <div dangerouslySetInnerHTML={{ __html: svg }} />
        ) : (
          <div className="text-muted-foreground">Cargando diagrama...</div>
        )}
      </div>
    </div>
  )
}


