import { useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'
import { useWorkspaceStore } from '@/features/workspace/store'
import { Check, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
const MOCK_MODE = import.meta.env.VITE_MOCK === 'true'

export default function EditorPanel() {
  const { selectedFile } = useWorkspaceStore()
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!selectedFile) {
      setContent('')
      return
    }

    const loadFile = async () => {
      setLoading(true)
      try {
        if (MOCK_MODE) {
          setContent('# Mock content\n\nSelecciona un archivo del workspace')
          return
        }

        const response = await fetch(`${API_BASE_URL}/artifacts/file?path=${encodeURIComponent(selectedFile)}`)
        if (!response.ok) throw new Error('Error al cargar archivo')
        
        const data = await response.json()
        setContent(data.content || '')
      } catch (error) {
        toast.error('Error al cargar archivo')
        setContent('')
      } finally {
        setLoading(false)
      }
    }

    loadFile()
  }, [selectedFile])

  const handleSave = async () => {
    if (!selectedFile) return

    try {
      if (MOCK_MODE) {
        toast.success('Modo mock: archivo guardado localmente')
        return
      }

      const response = await fetch(`${API_BASE_URL}/artifacts/file`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: selectedFile, content })
      })

      if (!response.ok) throw new Error('Error al guardar')
      
      toast.success('Archivo guardado')
    } catch (error) {
      toast.error('Error al guardar archivo')
    }
  }

  const getLanguage = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase()
    const langMap: Record<string, string> = {
      'md': 'markdown',
      'yaml': 'yaml',
      'yml': 'yaml',
      'json': 'json',
      'mmd': 'mermaid',
      'ts': 'typescript',
      'tsx': 'typescript',
      'js': 'javascript',
      'jsx': 'javascript',
    }
    return langMap[ext || ''] || 'plaintext'
  }

  if (!selectedFile) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        Selecciona un archivo para editar
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-border px-4 py-2 flex items-center justify-between">
        <div className="text-sm font-medium">{selectedFile}</div>
        <div className="flex gap-2">
          <button
            onClick={() => toast.info('Validar (implementar)')}
            className="px-3 py-1 bg-secondary text-secondary-foreground rounded text-xs hover:bg-secondary/90"
          >
            Validar
          </button>
          <button
            onClick={() => toast.info('Prettify (implementar)')}
            className="px-3 py-1 bg-secondary text-secondary-foreground rounded text-xs hover:bg-secondary/90"
          >
            <Sparkles size={14} className="inline mr-1" />
            Prettify
          </button>
          <button
            onClick={handleSave}
            className="px-3 py-1 bg-primary text-primary-foreground rounded text-xs hover:bg-primary/90 flex items-center gap-1"
          >
            <Check size={14} />
            Guardar
          </button>
        </div>
      </div>
      
      <div className="flex-1">
        <Editor
          height="100%"
          language={getLanguage(selectedFile)}
          value={content}
          onChange={(value) => setContent(value || '')}
          theme="vs-dark"
          options={{
            minimap: { enabled: true },
            fontSize: 14,
            wordWrap: 'on',
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  )
}


