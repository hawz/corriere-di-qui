// Reading an image file, for the validator of the content and for `verify:deploy`.
import { imageMeta } from 'image-meta'

/** The format, as image-meta names it, and the width the image is seen at; `undefined` if the file is not an image. */
export function readImageFile(file: Uint8Array): { format?: string, width: number } | undefined {
  try {
    const { type, width = 0, height = 0, orientation = 1 } = imageMeta(file)
    // With an EXIF orientation from 5 to 8 the photo is seen turned by 90°.
    return { format: type, width: orientation >= 5 ? height : width }
  }
  catch {
    return undefined
  }
}
