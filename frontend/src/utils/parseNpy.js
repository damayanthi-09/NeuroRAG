
export async function parseNpy(file) {
  const buffer = await file.arrayBuffer()
  const view = new DataView(buffer)

  // 1. Check NumPy magic bytes
  const magic = [0x93, 0x4e, 0x55, 0x4d, 0x50, 0x59]

  if (
    buffer.byteLength < 10 ||
    !magic.every((byte, index) => view.getUint8(index) === byte)
  ) {
    throw new Error('INVALID_NPY_FILE')
  }

  // 2. Read NumPy version
  const major = view.getUint8(6)

  let headerLength
  let headerStart

  if (major === 1) {
    headerLength = view.getUint16(8, true)
    headerStart = 10
  } else if (major === 2 || major === 3) {
    if (buffer.byteLength < 12) {
      throw new Error('INVALID_NPY_HEADER')
    }

    headerLength = view.getUint32(8, true)
    headerStart = 12
  } else {
    throw new Error('UNSUPPORTED_NPY_VERSION')
  }

  const dataStart = headerStart + headerLength

  if (dataStart > buffer.byteLength) {
    throw new Error('INVALID_NPY_HEADER')
  }

  // 3. Read header text
  const headerBytes = new Uint8Array(
    buffer,
    headerStart,
    headerLength
  )

  const header = new TextDecoder().decode(headerBytes)

  const descrMatch = header.match(/'descr'\s*:\s*'([^']+)'/)
  const orderMatch = header.match(/'fortran_order'\s*:\s*(True|False)/)
  const shapeMatch = header.match(/'shape'\s*:\s*\(([^)]*)\)/)

  if (!descrMatch || !orderMatch || !shapeMatch) {
    throw new Error('INVALID_NPY_HEADER')
  }

  const descr = descrMatch[1]
  const fortranOrder = orderMatch[1] === 'True'

  // 4. Extract matrix shape
  const shape = shapeMatch[1]
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
    .map(Number)

  if (
    shape.length !== 2 ||
    shape.some((value) => !Number.isSafeInteger(value) || value <= 0)
  ) {
    throw new Error('INVALID_SHAPE')
  }

  const [rows, columns] = shape

  // 5. Support float32 and float64
  const dtypeMatch = descr.match(/^([<>=|])f(4|8)$/)

  if (!dtypeMatch) {
    throw new Error('UNSUPPORTED_NPY_DTYPE')
  }

  const endian = dtypeMatch[1]
  const bytesPerValue = Number(dtypeMatch[2])
  const littleEndian = endian === '<' || endian === '|' || endian === '='

  // 6. Check data length
  const expectedBytes = rows * columns * bytesPerValue

  if (buffer.byteLength - dataStart !== expectedBytes) {
    throw new Error('INVALID_NPY_DATA_LENGTH')
  }

  // 7. Convert binary values into a JavaScript matrix
  const matrix = []

  for (let row = 0; row < rows; row++) {
    const currentRow = []

    for (let column = 0; column < columns; column++) {
      const index = fortranOrder
        ? column * rows + row
        : row * columns + column

      const offset = dataStart + index * bytesPerValue

      const value =
        bytesPerValue === 4
          ? view.getFloat32(offset, littleEndian)
          : view.getFloat64(offset, littleEndian)

      currentRow.push(value)
    }

    matrix.push(currentRow)
  }

  return matrix
}
