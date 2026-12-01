from pathlib import Path
import os
import tempfile
import numpy as np
from model.model_def import NeuroRAGModel, load_eeg_file, EEGInputError

BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_DIR = Path(os.getenv("NEURORAG_MODEL_DIR", BASE_DIR / "model"))
_model = None

def get_model():
    global _model
    if _model is None:
        device = os.getenv("NEURORAG_DEVICE") or None
        _model = NeuroRAGModel.from_dir(MODEL_DIR, device=device)
    return _model

def predict_file(filename: str, content: bytes, k: int = 5):
    suffix = Path(filename).suffix.lower()
    if suffix not in {".csv", ".npy"}:
        raise EEGInputError("INVALID_FORMAT", "Upload a .csv or .npy EEG file.")
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(content)
        temp_path = tmp.name
    try:
        x = load_eeg_file(temp_path)
        out = get_model().predict(x, k=k)
    finally:
        Path(temp_path).unlink(missing_ok=True)

    # Convert NumPy values into JSON-safe Python values.
    out.pop("embedding", None)
    return out
