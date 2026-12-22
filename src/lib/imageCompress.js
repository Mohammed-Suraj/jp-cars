const MAX_WIDTH = 1600
const MAX_BYTES = 5 * 1024 * 1024

/**
 * Compresses an image File in the browser to <= 1600px wide JPEG before upload.
 * Rejects non-images or files that still exceed 5 MB.
 */
export async function compressCarImage(file) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Only image files (JPEG, PNG, WebP) are allowed.')
  }

  const bitmap = await createImageBitmap(file)
  const scale = bitmap.width > MAX_WIDTH ? MAX_WIDTH / bitmap.width : 1
  const targetWidth = Math.round(bitmap.width * scale)
  const targetHeight = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight
  const ctx = canvas.getContext('2d')
  ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight)
  bitmap.close()

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.84)
  )

  if (!blob) {
    throw new Error('Could not compress image.')
  }
  if (blob.size > MAX_BYTES) {
    throw new Error('Compressed image exceeds the 5 MB limit.')
  }

  const safeName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_')
  return new File([blob], `${safeName}.jpg`, { type: 'image/jpeg' })
}
