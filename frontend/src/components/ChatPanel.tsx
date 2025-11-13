import { useState } from 'react'
import { AiAction } from '@/features/ai/types'
import { callAiCommand, applyPatches } from '@/features/ai/adapters'
import { useWorkspaceStore } from '@/features/workspace/store'
import { toast } from 'sonner'
import { Send, Eye, Check, FileText } from 'lucide-react'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  action?: AiAction
}

export default function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const { setFileState } = useWorkspaceStore()

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage: ChatMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const command = input.split(' ')[0].replace('/', '')
      const action = await callAiCommand(command)
      
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: `Ejecutado: ${action.command}`,
        action
      }
      
      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      toast.error('Error al ejecutar comando')
    } finally {
      setLoading(false)
    }
  }

  const handleApplyPatch = async (action: AiAction) => {
    try {
      const result = await applyPatches(action.patches)
      if (result.ok) {
        action.patches.forEach(patch => {
          setFileState(patch.targetPath, 'generated')
        })
        toast.success('Cambios aplicados')
      }
    } catch (error) {
      toast.error('Error al aplicar cambios')
    }
  }

  const handleViewDiff = (action: AiAction) => {
    // Navigate to diff view
    toast.info('Ver diff (implementar navegación)')
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-lg p-3 ${
              msg.role === 'user' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-secondary text-secondary-foreground'
            }`}>
              <div className="text-sm">{msg.content}</div>
              
              {msg.action && (
                <div className="mt-3 space-y-2 text-xs">
                  <div className="font-semibold">Plan:</div>
                  <ol className="list-decimal list-inside space-y-1">
                    {msg.action.plan.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                  
                  <div className="flex items-center gap-2 mt-2">
                    <span>Confianza: {msg.action.confidence}%</span>
                  </div>
                  
                  {msg.action.plan.citations.length > 0 && (
                    <div className="mt-2">
                      <div className="font-semibold mb-1">Citas:</div>
                      <div className="flex flex-wrap gap-1">
                        {msg.action.plan.citations.map((cite) => (
                          <span key={cite.id} className="px-2 py-1 bg-background/50 rounded text-xs">
                            {cite.title}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {msg.action.patches.length > 0 && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => handleViewDiff(msg.action!)}
                        className="flex items-center gap-1 px-2 py-1 bg-background/50 rounded text-xs hover:bg-background/70"
                      >
                        <Eye size={14} />
                        Ver diff
                      </button>
                      <button
                        onClick={() => handleApplyPatch(msg.action!)}
                        className="flex items-center gap-1 px-2 py-1 bg-primary text-primary-foreground rounded text-xs hover:bg-primary/90"
                      >
                        <Check size={14} />
                        Aplicar cambios
                      </button>
                      <button className="flex items-center gap-1 px-2 py-1 bg-background/50 rounded text-xs hover:bg-background/70">
                        <FileText size={14} />
                        Generar ADR
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="border-t border-border p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="/analizar_insumos, /proponer_entidades, ..."
            className="flex-1 bg-background border border-border rounded px-3 py-2 text-sm"
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}


