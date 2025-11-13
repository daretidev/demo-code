import { useState, useEffect } from 'react'
import AppShell from '@/components/AppShell'
import ChatPanel from '@/components/ChatPanel'
import EditorPanel from '@/components/EditorPanel'
import DiagramView from '@/components/DiagramView'
import SwaggerView from '@/components/SwaggerView'
import DiffPanel from '@/components/DiffPanel'
import EvidencePanel from '@/components/EvidencePanel'
import { useWorkspaceStore } from '@/features/workspace/store'
import { WorkspaceTree } from '@/features/workspace/types'
import { AiAction } from '@/features/ai/types'
import { callAiCommand } from '@/features/ai/adapters'
import { toast } from 'sonner'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
const MOCK_MODE = import.meta.env.VITE_MOCK === 'true'

type Tab = 'chat' | 'code' | 'view' | 'diff'

export default function Studio() {
  const [activeTab, setActiveTab] = useState<Tab>('chat')
  const [currentAction, setCurrentAction] = useState<AiAction | null>(null)
  const { autoRun, confidenceThreshold, setFiles, setFileState, selectedFile } = useWorkspaceStore()

  useEffect(() => {
    const loadTree = async () => {
      try {
        if (MOCK_MODE) {
          setFiles({
            inputs: {
              contexto: {
                name: 'contexto',
                type: 'directory',
                children: {
                  'contexto.md': {
                    name: 'contexto.md',
                    type: 'file'
                  }
                }
              }
            },
            artifacts: {}
          })
          return
        }

        const response = await fetch(`${API_BASE_URL}/artifacts/tree`)
        if (!response.ok) throw new Error('Error al cargar árbol')
        
        const tree = await response.json()
        setFiles(tree as WorkspaceTree)
      } catch (error) {
        toast.error('Error al cargar workspace')
      }
    }

    loadTree()
  }, [])

  useEffect(() => {
    if (autoRun) {
      // Auto-run logic would go here
      // For now, just a placeholder
    }
  }, [autoRun])

  const handleAutoRun = async () => {
    if (!autoRun) return

    const commands = [
      'analizar_insumos',
      'proponer_entidades',
      'proponer_operaciones',
      'secuencia',
      'openapi_draft'
    ]

    for (const cmd of commands) {
      try {
        const action = await callAiCommand(cmd)
        
        if (action.confidence < confidenceThreshold) {
          toast.warning(`Confianza baja (${action.confidence}%) - pausando auto-run`)
          break
        }

        if (action.gaps && action.gaps.length > 0) {
          toast.warning('Gaps detectados - pausando auto-run')
          setCurrentAction(action)
          break
        }

        // Auto-apply if confidence is high enough
        if (action.confidence >= confidenceThreshold && action.patches.length > 0) {
          // Apply patches automatically
          action.patches.forEach(patch => {
            setFileState(patch.targetPath, 'generated')
          })
        }

        setCurrentAction(action)
      } catch (error) {
        toast.error(`Error en ${cmd}`)
        break
      }
    }
  }

  return (
    <AppShell>
      <div className="flex h-full">
        <div className="flex-1 flex flex-col">
          <div className="border-b border-border flex">
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-4 py-2 text-sm ${
                activeTab === 'chat' 
                  ? 'bg-secondary border-b-2 border-primary' 
                  : 'hover:bg-secondary/50'
              }`}
            >
              Chat IA
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`px-4 py-2 text-sm ${
                activeTab === 'code' 
                  ? 'bg-secondary border-b-2 border-primary' 
                  : 'hover:bg-secondary/50'
              }`}
            >
              Código
            </button>
            <button
              onClick={() => setActiveTab('view')}
              className={`px-4 py-2 text-sm ${
                activeTab === 'view' 
                  ? 'bg-secondary border-b-2 border-primary' 
                  : 'hover:bg-secondary/50'
              }`}
            >
              Vista
            </button>
            <button
              onClick={() => setActiveTab('diff')}
              className={`px-4 py-2 text-sm ${
                activeTab === 'diff' 
                  ? 'bg-secondary border-b-2 border-primary' 
                  : 'hover:bg-secondary/50'
              }`}
            >
              Diff
            </button>
          </div>

          <div className="flex-1 overflow-hidden">
            {activeTab === 'chat' && <ChatPanel />}
            {activeTab === 'code' && <EditorPanel />}
            {activeTab === 'view' && (
              <>
                {selectedFile?.endsWith('.mmd') && <DiagramView />}
                {(selectedFile?.endsWith('.yaml') || selectedFile?.endsWith('.yml')) && <SwaggerView />}
                {!selectedFile?.endsWith('.mmd') && 
                 !selectedFile?.endsWith('.yaml') &&
                 !selectedFile?.endsWith('.yml') && (
                  <div className="h-full flex items-center justify-center text-muted-foreground">
                    Selecciona un archivo .mmd o .yaml para ver la vista
                  </div>
                )}
              </>
            )}
            {activeTab === 'diff' && currentAction && (
              <DiffPanel 
                patches={currentAction.patches}
                onApply={() => toast.success('Cambios aplicados')}
                onDiscard={() => setCurrentAction(null)}
              />
            )}
          </div>
        </div>

        <div className="w-80 border-l border-border">
          <EvidencePanel action={currentAction || undefined} />
        </div>
      </div>
    </AppShell>
  )
}

