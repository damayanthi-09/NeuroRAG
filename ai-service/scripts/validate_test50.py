import argparse
import sys
from pathlib import Path
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from app.model_service import predict_file

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--test-dir", required=True, help="Folder containing expected_predictions.csv and sample_signals_50/")
    args = parser.parse_args()
    test_dir = Path(args.test_dir)
    expected = pd.read_csv(test_dir / "expected_predictions.csv")
    sample_dir = test_dir / "sample_signals_50"
    rows = []
    for row in expected.itertuples(index=False):
        result = predict_file(row.file_name, (sample_dir / row.file_name).read_bytes(), k=5)
        out = {
            "file_name": row.file_name,
            "domain_match": result["domain"]["label"] == row.pred_domain,
            "confidence_abs_diff": abs(result["domain"]["confidence"] - row.confidence),
        }
        for rank, item in enumerate(result["retrieved"], 1):
            out[f"top{rank}_match"] = item["sentence"] == getattr(row, f"top{rank}_sentence")
        rows.append(out)
    report = pd.DataFrame(rows)
    print(f"Files tested: {len(report)}")
    print(f"Domain matches: {report.domain_match.sum()}/{len(report)}")
    print(f"Mean absolute confidence difference: {report.confidence_abs_diff.mean():.8f}")
    for rank in range(1, 6):
        col = f"top{rank}_match"
        print(f"Top-{rank} sentence matches: {report[col].sum()}/{len(report)}")
    out_path = Path("m2_test50_validation_report.csv")
    report.to_csv(out_path, index=False)
    print(f"Saved: {out_path.resolve()}")

if __name__ == "__main__":
    main()
