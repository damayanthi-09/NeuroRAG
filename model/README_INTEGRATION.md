# NeuroRAG model package v1  (F. current best)

## What is in this folder
- encoder_v1.pt         PyTorch state_dict of the EEG encoder (721,666 parameters)
- model_def.py                 model class, preprocessing, file loader, and a ready-to-use NeuroRAGModel.predict()
- config.json / norm_stats.npz hyper-parameters, whitening matrices, domain temperature, alignment matrices (if used)
- train_text_embeddings.npy    650 unique TRAIN sentences in the encoder's output space (unit vectors) -> build FAISS from this
- train_sentences_unique.csv   sentence, domain (same row order as the .npy)
- metrics.json, training_results/   test numbers and experiment tables
- sample_signals/              20 held-out test EEG files (.npy and .csv, raw 105 x T) + ground_truth.csv

## Input format
- A matrix of 105 channels x T time samples (ZuCo recordings, 500 Hz). .npy: (105,T) or (T,105). .csv: T rows x 105 columns, optional header.
- load_eeg_file() detects the orientation and raises EEGInputError with codes INVALID_FORMAT, INVALID_SHAPE, HAS_NAN.
- Preprocessing (preprocess_eeg): resample the WHOLE recording to 512 samples, then z-score each channel. No alignment step.

## Output format
predict(x, subject=None, k=5) returns:
- domain: label (movie_review | wikipedia) and calibrated confidence (temperature 1.054)
- retrieved: top-k TRAIN sentences with rank, cosine score, domain
- score_margin: top-1 minus top-2 score (use with the domain confidence for confidence gating)
- embedding: the EEG embedding (unit vector, bart target space, whitened = True)

## Architecture
Conv1d(105->128, kernel 7, stride 2) -> LayerNorm -> 2 x TransformerEncoderLayer (4 heads, feed-forward 512, GELU, pre-norm, dropout 0.2)
-> mean over time -> text head (Linear 128->256, GELU, Dropout, Linear 256->768) and domain head (Linear 128->2).
Trained with soft-target InfoNCE against facebook/bart-base mean-pooled encoder states (768-d); domain loss weight 0.5; augmentation True; epochs 60.

## Training data and split
3 subjects (ZAB, ZDM, ZDN), SR + NR tasks. 1816 training recordings = 650 unique sentences; 50 held-out test sentences
(split by sentence; no test sentence is in training or in the index).

## Honest results (50 held-out sentences, one hit = 2 points)
- within-domain Top-1 0.120 / Top-5 0.300 / MRR 0.234  (chance 0.040 / 0.200 / 0.152)
- 50-way Top-1 0.100 / Top-5 0.220 / MRR 0.183
- domain accuracy 1.000. CAUTION: SR and NR were recorded in different sessions, so this may reflect session differences, not language.
- retrieved sentences minus pool-average similarity (same domain): +0.0122 (0 = no better than random)

## Limits (show these in the UI)
EEG here is recorded while people read known sentences. The platform must not claim to read private thoughts and is not a medical device.
Sentence-level retrieval is weak; the domain output is the more reliable signal, and even that needs the leave-one-subject-out check.
