
import { useRef, useState } from 'react'
import { UploadCloud, File, X } from 'lucide-react'
import toast from 'react-hot-toast'

function FileDropzone({ onFileSelect }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)

  function handleFile(file) {
    if (!file) return

    const extension = file.name
      .slice(file.name.lastIndexOf('.'))
      .toLowerCase()

    if (!['.csv', '.npy'].includes(extension)) {
      toast.error('Only CSV and NPY files are supported.')
      return
    }

    if (file.size > 50 * 1024 * 1024) {
      toast.error('File size must be below 50 MB.')
      return
    }

    setSelectedFile(file)
    onFileSelect(file)
  }

  function removeFile() {
    setSelectedFile(null)
    onFileSelect(null)

    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        handleFile(e.dataTransfer.files[0])
      }}
      className={`rounded-3xl border-2 border-dashed p-10 text-center transition ${
        dragging
          ? 'border-[#607B61] bg-[#E3EBDD]'
          : 'border-[#C8D8C0] bg-[#FBF9F3]'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.npy"
        className="hidden"
        onChange={(e) => handleFile(e.target.files[0])}
      />

      {selectedFile ? (
        <div className="flex items-center justify-center gap-4">
          <File size={30} className="text-[#607B61]" />

          <div className="text-left">
            <p className="font-semibold text-[#405343]">
              {selectedFile.name}
            </p>
            <p className="text-sm text-[#879285]">
              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>

          <button
            type="button"
            onClick={removeFile}
            aria-label="Remove selected file"
            className="rounded-full p-2 hover:bg-[#E9E4EF]"
          >
            <X size={19} />
          </button>
        </div>
      ) : (
        <>
          <UploadCloud
            size={45}
            className="mx-auto text-[#789078]"
          />

          <h3 className="mt-5 text-xl font-semibold text-[#405343]">
            Upload your EEG file
          </h3>

          <p className="mt-3 text-[#879285]">
            Drag and drop your file here, or browse your computer.
          </p>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-6 rounded-full bg-[#607B61] px-7 py-3 font-semibold text-white hover:bg-[#49664F]"
          >
            Browse files
          </button>

          <p className="mt-5 text-xs text-[#92998C]">
            Supported formats: .CSV and .NPY · Maximum size: 50 MB
          </p>
        </>
      )}
    </div>
  )
}

export default FileDropzone
