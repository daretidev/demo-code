export type SourceRef = {
  id: string
  title: string
  type: "policy" | "standard" | "pattern" | "example" | "adr_previos"
  excerpt?: string
}

export type TextChange = {
  op: "insert" | "delete" | "replace"
  start?: number
  end?: number
  text?: string
}

export type AiPatch = {
  targetPath: string
  description: string
  changes: TextChange[]
}

export type AiPlan = {
  steps: string[]
  affectedFiles: string[]
  citations: SourceRef[]
}

export type Gap = {
  id: string
  question: string
  priority: 1 | 2 | 3
  relatedInputs?: string[]
}

export type Assumption = {
  id: string
  text: string
  basis?: SourceRef[]
  impact?: string[]
}

export type AiAction = {
  id: string
  command: string
  plan: AiPlan
  patches: AiPatch[]
  confidence: number
  gaps?: Gap[]
  assumptions?: Assumption[]
  createdAt: string
}


