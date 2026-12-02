
export function validateFile(file, matrix) {
  if (!file) {
    throw new Error('NO_FILE')
  }

  const allowedExtensions = ['.csv', '.npy']
  const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()

  if (!allowedExtensions.includes(extension)) {
    throw new Error('INVALID_FORMAT')
  }

  if (file.size > 50 * 1024 * 1024) {
    throw new Error('TOO_LARGE')
  }

  if (!Array.isArray(matrix) || matrix.length === 0) {
    throw new Error('EMPTY_FILE')
  }

  if (!Array.isArray(matrix[0]) || matrix[0].length === 0) {
    throw new Error('INVALID_SHAPE')
  }

  let signal = matrix

  // The expected format is channels × samples.
  if (matrix[0].length === 105) {
    signal = matrix[0].map((_, column) =>
      matrix.map((row) => row[column])
    )
  } else if (matrix.length !== 105) {
    throw new Error('INVALID_SHAPE')
  }

  for (const row of signal) {
    for (const value of row) {
      if (!Number.isFinite(value)) {
        throw new Error('HAS_NAN')
      }
    }
  }

  return signal
}
