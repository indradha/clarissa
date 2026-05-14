'use server'

import fs from 'fs/promises'
import path from 'path'
import sharp from 'sharp'

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads')
const SIZE_THRESHOLD = 300 * 1024 // 300KB

export type UploadState = {
  status: 'idle' | 'success' | 'error'
  filename?: string
  markdown?: string
  message?: string
  originalSize?: number
  finalSize?: number
}

export async function uploadImage(
  _prev: UploadState,
  formData: FormData
): Promise<UploadState> {
  const file = formData.get('file') as File | null
  const customName = (formData.get('name') as string | null)?.trim()

  if (!file || file.size === 0) {
    return { status: 'error', message: 'No file selected.' }
  }

  if (!file.type.startsWith('image/')) {
    return { status: 'error', message: 'Only image files are supported.' }
  }

  const originalSize = file.size
  const buffer = Buffer.from(await file.arrayBuffer())

  const base = customName
    ? customName.replace(/\.[^.]+$/, '').replace(/[^a-z0-9_-]/gi, '-').toLowerCase()
    : path.basename(file.name, path.extname(file.name)).replace(/[^a-z0-9_-]/gi, '-').toLowerCase()

  const filename = `${base}.webp`
  await fs.mkdir(UPLOADS_DIR, { recursive: true })
  const dest = path.join(UPLOADS_DIR, filename)

  let finalBuffer: Buffer
  if (originalSize > SIZE_THRESHOLD) {
    finalBuffer = await sharp(buffer)
      .webp({ quality: 82 })
      .resize({ width: 1600, withoutEnlargement: true })
      .toBuffer()

    // If still over threshold after first pass, reduce quality further
    if (finalBuffer.length > SIZE_THRESHOLD) {
      finalBuffer = await sharp(buffer)
        .webp({ quality: 65 })
        .resize({ width: 1200, withoutEnlargement: true })
        .toBuffer()
    }
  } else {
    finalBuffer = await sharp(buffer).webp({ quality: 90 }).toBuffer()
  }

  await fs.writeFile(dest, finalBuffer)

  return {
    status: 'success',
    filename,
    markdown: `![${base}](/uploads/${filename})`,
    originalSize,
    finalSize: finalBuffer.length,
  }
}
