import { useState } from 'react'
import { useWorkspaceStore } from '@/features/workspace/store'
import { Upload, Save, Download, Settings } from 'lucide-react'
import { toast } from 'sonner'

export default function Topbar() {
  const { 
    application, 
    initiative, 
    autoRun, 
    confidenceThreshold,
    setApplication,
    setInitiative,
    setAutoRun,
    setConfidenceThreshold
  } = useWorkspaceStore()

  const handleUpload = () => {
    toast.info('Funcionalidad de subida de archivos')
  }

  const handleSave = () => {
    toast.success('Draft guardado')
  }

  const handleExport = async () => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
      const MOCK_MODE = import.meta.env.VITE_MOCK === 'true'
      
      if (MOCK_MODE) {
        toast.info('Modo mock: exportación simulada')
        return
      }

      const response = await fetch(`${API_BASE_URL}/export/zip`, {
        method: 'POST'
      })
      
      if (!response.ok) throw new Error('Error al exportar')
      
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'workspace-export.zip'
      a.click()
      URL.revokeObjectURL(url)
      
      toast.success('Workspace exportado')
    } catch (error) {
      toast.error('Error al exportar workspace')
    }
  }

  return (
    <div className="border-b border-border bg-secondary/50 px-4 py-2 flex items-center gap-4">
      <div className="font-semibold text-lg">Asistente de Diseño</div>
      
      <div className="flex items-center gap-2">
        <select
          value={application}
          onChange={(e) => setApplication(e.target.value)}
          className="bg-background border border-border rounded px-2 py-1 text-sm"
        >
          <option value="">Aplicación</option>
          <option value="app1">Aplicación 1</option>
          <option value="app2">Aplicación 2</option>
        </select>
        
        <select
          value={initiative}
          onChange={(e) => setInitiative(e.target.value)}
          className="bg-background border border-border rounded px-2 py-1 text-sm"
        >
          <option value="">Iniciativa</option>
          <option value="init1">Iniciativa 1</option>
          <option value="init2">Iniciativa 2</option>
        </select>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={autoRun}
            onChange={(e) => setAutoRun(e.target.checked)}
            className="rounded"
          />
          Auto-Run
        </label>
        
        <div className="flex items-center gap-2 text-sm">
          <span>Umbral:</span>
          <input
            type="range"
            min="0"
            max="100"
            value={confidenceThreshold}
            onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
            className="w-20"
          />
          <span className="w-10">{confidenceThreshold}%</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleUpload}
          className="flex items-center gap-1 px-3 py-1 bg-primary text-primary-foreground rounded text-sm hover:bg-primary/90"
        >
          <Upload size={16} />
          Subir insumos
        </button>
        
        <button
          onClick={handleSave}
          className="flex items-center gap-1 px-3 py-1 bg-secondary text-secondary-foreground rounded text-sm hover:bg-secondary/90"
        >
          <Save size={16} />
          Guardar draft
        </button>
        
        <button
          onClick={handleExport}
          className="flex items-center gap-1 px-3 py-1 bg-secondary text-secondary-foreground rounded text-sm hover:bg-secondary/90"
        >
          <Download size={16} />
          Export ZIP
        </button>
        
        <button className="p-1 hover:bg-secondary rounded">
          <Settings size={18} />
        </button>
      </div>
    </div>
  )
}


