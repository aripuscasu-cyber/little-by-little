/** Shrinks a picked photo so a whole board of them fits into localStorage. */
export async function shrink(file: File, size = 640) {
  const bmp = await createImageBitmap(file), k = Math.min(1, size / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas')
  c.width = bmp.width * k; c.height = bmp.height * k
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height)
  g.drawImage(bmp, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', .76)
}
