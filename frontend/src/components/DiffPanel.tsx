import { useState } from 'react'
import { AiPatch } from '@/features/ai/types'
import { Check, X } from 'lucide-react'
import { toast } from 'sonner'

interface DiffPanelProps {
  patches: AiPatch[]
  onApply?: () => void
  onDiscard?: () => void
}

export default function DiffPanel({ patches, onApply, onDiscard }: DiffPanelProps) {
  const [selectedPatch, setSelectedPatch] = useState(0)

  if (patches.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        No hay cambios para mostrar
      </div>
    )
  }

  const patch = patches[selectedPatch]

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-border px-4 py-2 flex items-center justify-between">
        <div className="text-sm font-medium">Diff: {patch.targetPath}</div>
        <div className="flex gap-2">
          <button
            onClick={onApply}
            className="flex items-center gap-1 px-3 py-1 bg-primary text-primary-foreground rounded text-xs hover:bg-primary/90"
          >
            <Check size={14} />
            Aplicar
          </button>
          <button
            onClick={onDiscard}
            className="flex items-center gap-1 px-3 py-1 bg-secondary text-secondary-foreground rounded text-xs hover:bg-secondary/90"
          >
            <X size={14} />
            Descartar
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-auto p-4">
        <div className="text-sm mb-2 text-muted-foreground">{patch.description}</div>
        <div className="bg-secondary/50 rounded p-4 font-mono text-xs space-y-2">
          {patch.changes.map((change, idx) => (
            <div key={idx} className="flex gap-4">
              <div className="w-32 text-muted-foreground">{change.op}</div>
              <div className="flex-1">
                {change.op === 'insert' && (
                  <div className="text-green-400">+ {change.text}</div>
                )}
                {change.op === 'delete' && (
                  <div className="text-red-400">- [líneas {change.start}-{change.end}]</div>
                )}
                {change.op === 'replace' && (
                  <div>
                    <div className="text-red-400">- [líneas {change.start}-{change.end}]</div>
                    <div className="text-green-400">+ {change.text}</div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}


