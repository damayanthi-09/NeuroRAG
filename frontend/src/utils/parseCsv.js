
import Papa from 'papaparse'

export function parseCsv(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows = results.data

          if (!rows.length) {
            throw new Error('EMPTY_FILE')
          }

          // If the first row contains text, treat it as a header.
          const firstRowIsNumeric = rows[0].every(
            (value) => String(value).trim() !== '' &&
              Number.isFinite(Number(value))
          )

          const dataRows = firstRowIsNumeric ? rows : rows.slice(1)

          const matrix = dataRows.map((row) =>
            row.map((value) => Number(value))
          )

          resolve(matrix)
        } catch (error) {
          reject(error)
        }
      },
      error: (error) => reject(error),
    })
  })
}
