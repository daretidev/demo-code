import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWorkspaceStore } from '@/features/workspace/store'
import { Play, Upload } from 'lucide-react'

export default function Home() {
  const navigate = useNavigate()
  const { setApplication, setInitiative } = useWorkspaceStore()
  const [app, setApp] = useState('')
  const [init, setInit] = useState('')

  const handleStart = () => {
    if (app && init) {
      setApplication(app)
      setInitiative(init)
      navigate('/studio')
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-full max-w-2xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold">Asistente de Diseño de Software</h1>
          <p className="text-muted-foreground">
            Analiza insumos y genera artefactos de diseño automáticamente
          </p>
        </div>

        <div className="bg-secondary/50 rounded-lg p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Aplicación</label>
            <select
              value={app}
              onChange={(e) => setApp(e.target.value)}
              className="w-full bg-background border border-border rounded px-3 py-2"
            >
              <option value="">Selecciona una aplicación</option>
              <option value="app1">Aplicación 1</option>
              <option value="app2">Aplicación 2</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Iniciativa</label>
            <select
              value={init}
              onChange={(e) => setInit(e.target.value)}
              className="w-full bg-background border border-border rounded px-3 py-2"
            >
              <option value="">Selecciona una iniciativa</option>
              <option value="init1">Iniciativa 1</option>
              <option value="init2">Iniciativa 2</option>
            </select>
          </div>

          <div className="flex gap-2 pt-4">
            <button
              onClick={() => {/* TODO: implementar upload */}}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded hover:bg-secondary/90"
            >
              <Upload size={18} />
              Subir insumos
            </button>
            <button
              onClick={handleStart}
              disabled={!app || !init}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50"
            >
              <Play size={18} />
              Iniciar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}


