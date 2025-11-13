import mermaid from 'mermaid'

let initialized = false

export async function initializeMermaid() {
  if (initialized) return
  
  mermaid.initialize({
    startOnLoad: false,
    theme: 'dark',
    securityLevel: 'loose',
  })
  
  initialized = true
}

export async function renderMermaid(diagram: string, containerId: string): Promise<string> {
  await initializeMermaid()
  
  const { svg } = await mermaid.render(`${containerId}-svg`, diagram)
  return svg
}


