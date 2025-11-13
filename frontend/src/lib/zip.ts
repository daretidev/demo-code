import JSZip from 'jszip'

export async function downloadWorkspaceZip(blob: Blob, filename: string = 'workspace-export.zip') {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export async function createZipFromFiles(files: Record<string, string>): Promise<Blob> {
  const zip = new JSZip()
  
  for (const [path, content] of Object.entries(files)) {
    zip.file(path, content)
  }
  
  return zip.generateAsync({ type: 'blob' })
}


