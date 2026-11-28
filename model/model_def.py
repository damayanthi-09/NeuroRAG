"""NeuroRAG model definition + inference helpers (written by the training notebook).
Usage:
    from model_def import NeuroRAGModel, load_eeg_file
    m = NeuroRAGModel.from_dir(".")                      # folder with config.json, encoder_*.pt, norm_stats.npz, ...
    out = m.predict(load_eeg_file("eeg_001.csv"), k=5)   # dict with domain, retrieved sentences, embedding
"""
import json
from pathlib import Path
import numpy as np
import pandas as pd
from scipy.signal import resample

N_CHANNELS, TARGET_LENGTH, EPS = 105, 512, 1e-6
DOMAINS = ["movie_review", "wikipedia"]          # index 0 = SR task, 1 = NR task


class EEGInputError(ValueError):
    def __init__(self, code, message):
        super().__init__(f"{code}: {message}")
        self.code, self.message = code, message


def load_eeg_file(path):
    """.npy -> (105,T) or (T,105); .csv -> T rows x 105 columns, optional header row. Returns float32 (105, T)."""
    path = Path(path)
    ext = path.suffix.lower()
    try:
        if ext == ".npy":
            arr = np.load(path, allow_pickle=False)
        elif ext == ".csv":
            df = pd.read_csv(path, header=None)
            if pd.to_numeric(df.iloc[0], errors="coerce").isna().any():      # first row is a header
                df = df.iloc[1:]
            arr = df.apply(pd.to_numeric, errors="coerce").to_numpy(dtype=float)
        else:
            raise EEGInputError("INVALID_FORMAT", f"unsupported extension {ext!r} (use .npy or .csv)")
    except EEGInputError:
        raise
    except Exception as e:
        raise EEGInputError("INVALID_FORMAT", f"could not read file: {e}")
    arr = np.asarray(arr)
    if arr.ndim != 2 or arr.size == 0:
        raise EEGInputError("INVALID_SHAPE", f"expected a 2-D matrix, got shape {arr.shape}")
    if not np.isfinite(arr.astype(float)).all():
        raise EEGInputError("HAS_NAN", "file contains NaN or inf values")
    if arr.shape[0] == N_CHANNELS:
        x = arr
    elif arr.shape[1] == N_CHANNELS:
        x = arr.T
    else:
        raise EEGInputError("INVALID_SHAPE", f"one dimension must be {N_CHANNELS}, got {arr.shape}")
    if x.shape[1] < 2:
        raise EEGInputError("INVALID_SHAPE", "need at least 2 time samples")
    return x.astype(np.float32)


def preprocess_eeg(x):
    """(105, T) raw -> (105, 512): resample the whole recording to 512 samples, then z-score each channel."""
    x = resample(np.asarray(x, dtype=np.float32), TARGET_LENGTH, axis=1).astype(np.float32)
    m, s = x.mean(1, keepdims=True), x.std(1, keepdims=True)
    return ((x - m) / np.maximum(s, EPS)).astype(np.float32)


def l2n(a):
    a = np.asarray(a, dtype=np.float32)
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)


def apply_whitener(T, mu, top):
    """text-space whitening used for the training targets (remove mean + top principal directions)"""
    Z = T - mu
    Z = Z - (Z @ top.T) @ top
    return l2n(Z)


def softmax(z, temperature=1.0):
    z = (np.asarray(z, dtype=np.float64) - np.max(z)) / temperature
    e = np.exp(z)
    return e / e.sum()


# ---- torch model ----
import torch
import torch.nn as nn
import torch.nn.functional as F


class SentModel(nn.Module):
    """Conv1d projection -> Transformer encoder -> mean pool -> text-embedding head + domain head"""
    def __init__(self, out_dim, n_channels=105, d=128, heads=4, layers=2, drop=0.2, n_dom=2):
        super().__init__()
        self.proj = nn.Conv1d(n_channels, d, 7, stride=2, padding=3)
        self.norm = nn.LayerNorm(d)
        layer = nn.TransformerEncoderLayer(d, heads, 4 * d, drop, activation="gelu",
                                           batch_first=True, norm_first=True)
        self.enc = nn.TransformerEncoder(layer, layers, enable_nested_tensor=False)
        self.to_text = nn.Sequential(nn.Linear(d, 256), nn.GELU(), nn.Dropout(drop), nn.Linear(256, out_dim))
        self.dom_head = nn.Linear(d, n_dom)

    def forward(self, x):                                    # x: (B, 105, 512) -> (B, out_dim) unit vectors, (B, 2) logits
        h = self.enc(self.norm(self.proj(x).transpose(1, 2))).mean(1)
        return F.normalize(self.to_text(h), dim=1), self.dom_head(h)


class NeuroRAGModel:
    def __init__(self, model, cfg, stats, pool_emb, pool_df, device):
        self.model, self.cfg, self.stats, self.device = model, cfg, stats, device
        self.pool_emb = np.asarray(pool_emb, dtype=np.float32)
        self.pool_sent = pool_df["sentence"].tolist()
        self.pool_dom = pool_df["domain"].tolist()
        self.pool_dom_idx = np.array([DOMAINS.index(d) for d in self.pool_dom])
        self.temperature = float(stats["temperature"])

    @classmethod
    def from_dir(cls, path, device=None):
        path = Path(path)
        cfg = json.load(open(path / "config.json"))
        device = torch.device(device or ("cuda" if torch.cuda.is_available() else "cpu"))
        model = SentModel(out_dim=cfg["text_dim"], **cfg["model_hparams"])
        model.load_state_dict(torch.load(path / cfg["checkpoint"], map_location="cpu"))
        model.to(device).eval()
        stats = dict(np.load(path / "norm_stats.npz"))
        return cls(model, cfg, stats, np.load(path / "train_text_embeddings.npy"),
                   pd.read_csv(path / "train_sentences_unique.csv"), device)

    def prepare(self, x, subject=None):
        """raw (105,T) -> model input (105,512). Euclidean Alignment (if used in training) uses the subject's
        matrix when known, otherwise the average matrix of the training subjects (less reliable)."""
        x = preprocess_eeg(x)
        if self.cfg["use_ea"]:
            W = self.stats.get(f"ea_{subject}", self.stats["ea_mean"]) if subject else self.stats["ea_mean"]
            x = np.einsum("ij,jt->it", W, x).astype(np.float32)
        return x

    @torch.no_grad()
    def predict(self, x, subject=None, k=5, rerank_beta=0.0):
        xin = self.prepare(x, subject)
        e, dl = self.model(torch.from_numpy(xin)[None].to(self.device))
        emb = l2n(e.cpu().numpy())[0]
        p = softmax(dl.cpu().numpy()[0], self.temperature)
        sims = self.pool_emb @ emb
        if rerank_beta:
            sims = sims + rerank_beta * np.log(p[self.pool_dom_idx] + 1e-6)
        order = np.argsort(-sims)[:k]
        return {
            "model_version": self.cfg["version"],
            "domain": {"label": DOMAINS[int(p.argmax())], "confidence": float(p.max())},
            "retrieved": [{"rank": r + 1, "sentence": self.pool_sent[i], "score": float(sims[i]),
                           "domain": self.pool_dom[i]} for r, i in enumerate(order)],
            "score_margin": float(np.sort(sims)[-1] - np.sort(sims)[-2]),
            "embedding": emb,
        }
