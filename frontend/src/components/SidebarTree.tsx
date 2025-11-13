import { useWorkspaceStore } from '@/features/workspace/store'
import { FileNode } from '@/features/workspace/types'
import { File, Folder, FolderOpen, CheckCircle2, Edit2, AlertCircle } from 'lucide-react'
import { useState } from 'react'

function normalizePath(path: string): string {
  return path.replace(/\\/g, '/')
}

function FileIcon({ name }: { name: string }) {
  const ext = name.split('.').pop()?.toLowerCase()
  const colors: Record<string, string> = {
    'md': 'text-green-400',
    'mmd': 'text-blue-400',
    'yaml': 'text-orange-400',
    'yml': 'text-orange-400',
    'adr': 'text-purple-400',
  }
  return <File size={16} className={colors[ext || ''] || 'text-gray-400'} />
}

function StateBadge({ state }: { state?: string }) {
  if (!state) return null
  
  const icons = {
    generated: <CheckCircle2 size={12} className="text-green-400" />,
    edited: <Edit2 size={12} className="text-blue-400" />,
    outdated: <AlertCircle size={12} className="text-yellow-400" />,
    draft: <div className="w-2 h-2 rounded-full bg-gray-400" />
  }
  
  return <span className="ml-1">{icons[state as keyof typeof icons]}</span>
}

function TreeNode({ node, path = '', level = 0 }: { node: FileNode; path?: string; level?: number }) {
  const { selectedFile, setSelectedFile, fileStates } = useWorkspaceStore()
  const [expanded, setExpanded] = useState(level < 2)
  const fullPath = normalizePath(path ? `${path}/${node.name}` : node.name)
  const isSelected = normalizePath(selectedFile || '') === fullPath
  const state = fileStates[fullPath]

  if (node.type === 'directory') {
    const children = Object.values(node.children || {})
    return (
      <div>
        <div
          className={`flex items-center gap-1 px-2 py-1 cursor-pointer hover:bg-secondary/50 ${
            isSelected ? 'bg-secondary' : ''
          }`}
          style={{ paddingLeft: `${level * 12 + 8}px` }}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <FolderOpen size={16} /> : <Folder size={16} />}
          <span className="text-sm">{node.name}</span>
        </div>
        {expanded && children.map((child) => (
          <TreeNode key={child.name} node={child} path={fullPath} level={level + 1} />
        ))}
      </div>
    )
  }

  return (
    <div
      className={`flex items-center gap-1 px-2 py-1 cursor-pointer hover:bg-secondary/50 ${
        isSelected ? 'bg-secondary' : ''
      }`}
      style={{ paddingLeft: `${level * 12 + 8}px` }}
      onClick={() => setSelectedFile(fullPath)}
    >
      <FileIcon name={node.name} />
      <span className="text-sm flex-1">{node.name}</span>
      <StateBadge state={state} />
    </div>
  )
}

export default function SidebarTree() {
  const { files } = useWorkspaceStore()

  const renderTree = (tree: FileNode, path = '') => {
    return Object.values(tree).map((node) => (
      <TreeNode key={node.name} node={node} path={path} />
    ))
  }

  return (
    <div className="w-64 border-r border-border bg-secondary/20 overflow-y-auto">
      <div className="p-2 font-semibold text-sm border-b border-border">Workspace</div>
      
      <div className="p-2">
        <div className="text-xs font-semibold text-muted-foreground mb-1">Prerequisitos (Inputs)</div>
        {files.inputs && renderTree(files.inputs, 'inputs')}
      </div>
      
      <div className="p-2">
        <div className="text-xs font-semibold text-muted-foreground mb-1">Artefactos generados</div>
        {files.artifacts && renderTree(files.artifacts, 'artifacts')}
      </div>
    </div>
  )
}

