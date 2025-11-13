import { AiAction } from '@/features/ai/types'
import { FileText, AlertTriangle, Lightbulb } from 'lucide-react'

interface EvidencePanelProps {
  action?: AiAction
}

export default function EvidencePanel({ action }: EvidencePanelProps) {
  if (!action) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
        No hay evidencias para mostrar
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      {/* Citas */}
      {action.plan.citations.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2 text-sm font-semibold">
            <FileText size={16} />
            Evidencias & Citas
          </div>
          <div className="space-y-2">
            {action.plan.citations.map((cite) => (
              <div key={cite.id} className="bg-secondary/50 rounded p-3 text-sm">
                <div className="font-medium">{cite.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{cite.type}</div>
                {cite.excerpt && (
                  <div className="text-xs mt-2 text-muted-foreground italic">
                    "{cite.excerpt}"
                  </div>
                )}
                <button className="text-xs text-primary mt-2 hover:underline">
                  Ver fuente
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gaps */}
      {action.gaps && action.gaps.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2 text-sm font-semibold">
            <AlertTriangle size={16} />
            Alertas & Faltantes
          </div>
          <div className="space-y-2">
            {action.gaps.map((gap) => (
              <div 
                key={gap.id} 
                className={`rounded p-3 text-sm border-l-4 ${
                  gap.priority === 1 ? 'border-red-500 bg-red-500/10' :
                  gap.priority === 2 ? 'border-orange-500 bg-orange-500/10' :
                  'border-gray-500 bg-gray-500/10'
                }`}
              >
                <div className="font-medium">{gap.question}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Prioridad: {gap.priority}
                </div>
                <input
                  type="text"
                  placeholder="Respuesta rápida..."
                  className="mt-2 w-full bg-background border border-border rounded px-2 py-1 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Assumptions */}
      {action.assumptions && action.assumptions.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2 text-sm font-semibold">
            <Lightbulb size={16} />
            Supuestos / ADRs automáticos
          </div>
          <div className="space-y-2">
            {action.assumptions.map((assum) => (
              <div key={assum.id} className="bg-secondary/50 rounded p-3 text-sm">
                <div>{assum.text}</div>
                {assum.impact && assum.impact.length > 0 && (
                  <div className="text-xs text-muted-foreground mt-1">
                    Impacto: {assum.impact.join(', ')}
                  </div>
                )}
                <button className="text-xs text-primary mt-2 hover:underline">
                  Abrir ADR
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}


