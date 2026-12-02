# NeuroRAG model card (v1, config F)
**Intended use:** research demo that matches EEG recorded during sentence reading to a bank of known sentences. **Not** a thought reader, **not** a medical or diagnostic device.

## Model
Conv1d(105 -> 128) + 2 transformer layers (4 heads) + mean pool, text head to 768-d, domain head. 721,666 parameters. Trained with soft-target InfoNCE against whitened BART-base sentence embeddings, domain cross-entropy (weight 0.5), EEG augmentation, 60 epochs. Checkpoint: `encoder_v1.pt`.

## Data
ZuCo 1.0, 3 subjects (ZAB, ZDM, ZDN), SR + NR. 1,955 valid recordings, 700 unique sentences. Split by sentence ID: 650 train / 50 test. Retrieval index = 650 training sentences.

## Metrics (50 test sentences, one run; see metrics.json)
- Domain accuracy (seen subjects, 50 test sentences): 1.000 (chance/baseline 0.560 (majority))
- Within-domain Top-1: 0.120 (chance/baseline 0.040)
- Within-domain Top-5: 0.300 (chance/baseline 0.200)
- Within-domain MRR: 0.234 (chance/baseline 0.152)
- 50-way Top-1 / Top-5 / Top-10: 0.10 / 0.22 / 0.34 (chance/baseline 0.02 / 0.10 / 0.20)
- 50-way MRR: 0.183 (chance/baseline about 0.09)
- Retrieved minus random similarity (BART cosine): 0.012 (chance/baseline 0)
- Domain calibration ECE (raw -> calibrated): 0.001 -> 0.002 (chance/baseline temperature 1.05)

## Controls and generalisation
- Real EEG beats shuffled, noise and zero EEG (BH-corrected Wilcoxon p about 0.012). Shuffled-label training is near chance (p = 0.045, marginal).
- Leave-one-subject-out domain accuracy: 0.583 (81/139) vs 0.540 majority, p = 0.1747 (not significant).

## Limitations
3 subjects only; 50 test sentences (one hit = 2 points); the near-100% domain accuracy is for seen subjects and does not transfer to unseen subjects; SR and NR sessions were recorded separately; retrieval within a domain is only modestly above chance; a new uploaded user is an unseen subject, so show a low-reliability warning. Calibration was fitted on seen subjects and will be overconfident for new users.

## Versions
v1 = config F. Tested and rejected: Euclidean Alignment, cross-subject contrastive loss, mpnet targets (tie).
