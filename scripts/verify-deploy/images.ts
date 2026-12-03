// What must come back when the site is asked for an image.
import { readImageFile } from '../image-file.ts'

export interface ExpectedImage {
  contentType: string
  /** The format read in the file, as image-meta names it. */
  format: string
  width: number
}

/** The first problem of a response, if there is one. */
export function responseProblem(response: Response, body: Uint8Array, expected: ExpectedImage): string | undefined {
  if (response.status !== 200) return `risponde con stato ${response.status}, atteso 200`
  const contentType = response.headers.get('content-type')?.split(';')[0]?.trim()
  if (contentType !== expected.contentType) {
    return `risponde ${contentType ?? 'senza Content-Type'}, atteso ${expected.contentType}`
  }
  const image = readImageFile(body)
  if (!image) return 'la risposta non è un’immagine riconosciuta'
  if (image.format !== expected.format) return `il file ricevuto è ${image.format}, atteso ${expected.format}`
  if (image.width !== expected.width) return `è larga ${image.width} px, attesi ${expected.width}`
  return undefined
}
