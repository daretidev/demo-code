import { create } from 'zustand'
import { WorkspaceState, WorkspaceTree } from './types'

interface WorkspaceStore extends WorkspaceState {
  setApplication: (app: string) => void
  setInitiative: (init: string) => void
  setAutoRun: (enabled: boolean) => void
  setConfidenceThreshold: (threshold: number) => void
  setFiles: (files: WorkspaceTree) => void
  setSelectedFile: (path: string | null) => void
  setFileState: (path: string, state: WorkspaceState['fileStates'][string]) => void
}

export const useWorkspaceStore = create<WorkspaceStore>((set) => ({
  application: "",
  initiative: "",
  autoRun: true,
  confidenceThreshold: 70,
  files: {},
  selectedFile: null,
  fileStates: {},
  setApplication: (app) => set({ application: app }),
  setInitiative: (init) => set({ initiative: init }),
  setAutoRun: (enabled) => set({ autoRun: enabled }),
  setConfidenceThreshold: (threshold) => set({ confidenceThreshold: threshold }),
  setFiles: (files) => set({ files }),
  setSelectedFile: (path) => set({ selectedFile: path }),
  setFileState: (path, state) => set((prev) => ({
    fileStates: { ...prev.fileStates, [path]: state }
  })),
}))

