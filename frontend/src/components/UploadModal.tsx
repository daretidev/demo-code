import { useState } from 'react'
import { X, Upload as UploadIcon } from 'lucide-react'
import { toast } from 'sonner'

interface UploadModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function UploadModal({ isOpen, onClose }: UploadModalProps) {
  const [files, setFiles] = useState<File[]>([])
  const [fileType, setFileType] = useState('contexto')

  if (!isOpen) return null

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const droppedFiles = Array.from(e.dataTransfer.files)
    setFiles(prev => [...prev, ...droppedFiles])
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)])
    }
  }

  const handleUpload = () => {
    toast.success(`${files.length} archivo(s) listo(s) para subir`)
    setFiles([])
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background border border-border rounded-lg w-full max-w-2xl">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold">Subir Insumos</h2>
          <button onClick={onClose} className="hover:bg-secondary rounded p-1">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-4 space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Tipo de archivo</label>
            <select
              value={fileType}
              onChange={(e) => setFileType(e.target.value)}
              className="w-full bg-background border border-border rounded px-3 py-2"
            >
              <option value="contexto">Contexto</option>
              <option value="casos_uso">Caso de uso</option>
              <option value="hu">Historia de usuario</option>
              <option value="contratos">Contrato</option>
              <option value="nfr">NFR</option>
            </select>
          </div>

          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors"
          >
            <UploadIcon size={48} className="mx-auto mb-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground mb-2">
              Arrastra archivos aquí o
            </p>
            <label className="text-primary cursor-pointer hover:underline">
              <input
                type="file"
                multiple
                accept=".md,.yaml,.yml,.json,.txt"
                onChange={handleFileSelect}
                className="hidden"
              />
              elige archivos
            </label>
          </div>

          {files.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium">Archivos seleccionados:</div>
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between bg-secondary/50 rounded p-2 text-sm">
                  <span>{file.name}</span>
                  <button
                    onClick={() => setFiles(prev => prev.filter((_, i) => i !== idx))}
                    className="text-destructive hover:underline"
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 p-4 border-t border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-secondary text-secondary-foreground rounded hover:bg-secondary/90"
          >
            Cancelar
          </button>
          <button
            onClick={handleUpload}
            disabled={files.length === 0}
            className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50"
          >
            Subir al workspace
          </button>
        </div>
      </div>
    </div>
  )
}


