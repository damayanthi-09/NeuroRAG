# Package v1 validation performed during M2 bundle preparation

Environment: Python with PyTorch CPU. Validation used `test50_for_M2` supplied test pack and the package's `expected_predictions.csv`.

- Test recordings processed: 50/50
- Domain labels matched: 50/50
- Top-1 retrieved sentence matched: 50/50
- Top-2 retrieved sentence matched: 50/50
- Top-3 retrieved sentence matched: 50/50
- Top-4 retrieved sentence matched: 50/50
- Top-5 retrieved sentence matched: 50/50
- Maximum absolute calibrated-confidence difference from expected file: approximately 0.000061
- Maximum absolute top-5 score difference: approximately 0.000099

This is a reproduction of the supplied expected predictions for this test pack. It is not a new estimate of unseen-subject generalisation and does not change the LOSO limitation.
