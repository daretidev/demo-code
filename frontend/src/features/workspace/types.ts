export type FileNode = {
  name: string
  type: "file" | "directory"
  path?: string
  children?: Record<string, FileNode>
}

export type WorkspaceTree = {
  inputs?: Record<string, FileNode>
  artifacts?: Record<string, FileNode>
}

export type WorkspaceState = {
  application: string
  initiative: string
  autoRun: boolean
  confidenceThreshold: number
  files: WorkspaceTree
  selectedFile: string | null
  fileStates: Record<string, "generated" | "edited" | "outdated" | "draft">
}

