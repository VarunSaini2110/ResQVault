/**
 * Reads an uploaded diagnostic scan image or PDF safely for browser storage and cloud sync.
 * Compresses raster images to keep payloads lightweight and prevent localStorage quota crashes.
 */
export async function readMedicalScanFile(
  file: File
): Promise<{ dataUrl: string; error?: string }> {
  if (file.type === 'application/pdf') {
    if (file.size > 2.5 * 1024 * 1024) {
      return {
        dataUrl: '',
        error: 'PDF is larger than 2.5 MB. Please upload a smaller PDF or image scan.'
      }
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = ev => resolve((ev.target?.result as string) || '')
      reader.onerror = () => reject(new Error('Failed to read PDF file'))
      reader.readAsDataURL(file)
    })
    return { dataUrl }
  }

  if (file.type.startsWith('image/') && file.type !== 'image/svg+xml') {
    try {
      const objectUrl = URL.createObjectURL(file)
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image()
        image.onload = () => resolve(image)
        image.onerror = () => reject(new Error('Invalid image file'))
        image.src = objectUrl
      })

      const maxDim = 1200
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(img.width * scale))
      canvas.height = Math.max(1, Math.round(img.height * scale))
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        URL.revokeObjectURL(objectUrl)
        return { dataUrl: canvas.toDataURL('image/jpeg', 0.82) }
      }
      URL.revokeObjectURL(objectUrl)
    } catch (_e) {
      // Fall back to direct DataURL read below
    }
  }

  const fallbackUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = ev => resolve((ev.target?.result as string) || '')
    reader.onerror = () => reject(new Error('Failed to read uploaded file'))
    reader.readAsDataURL(file)
  })
  return { dataUrl: fallbackUrl }
}
