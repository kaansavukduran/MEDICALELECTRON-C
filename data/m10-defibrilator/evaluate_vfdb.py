"""Run from the checkout: python data/m10-defibrilator/evaluate_vfdb.py DIRECTORY OUTPUT.json
DIRECTORY contains VFDB 1.0.0 WFDB records downloaded from PhysioNet.
The report includes counts, provenance and one annotated four-second excerpt per class.
"""
import argparse
import json
from pathlib import Path
import sys
import numpy as np
import wfdb

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "notebooks/lib"))
from rhythm_model import confusion, detect

RECORDS = ("418", "419", "420", "421", "422", "423", "424", "425")
POSITIVE = {"VF", "VFIB", "VFL", "VT"}
NEGATIVE = {"N", "NSR"}


def evaluate(directory):
    actual, predicted, by_record = [], [], {}
    examples = {}
    for name in RECORDS:
        path = str(directory / name)
        record = wfdb.rdrecord(path, channels=[0])
        annotations = wfdb.rdann(path, "atr")
        changes = [(int(sample), text.strip().strip("\x00")[1:].strip())
                   for sample, text in zip(annotations.sample, annotations.aux_note)
                   if text.startswith("(")]
        window = int(record.fs * 4)
        labels, decisions = [], []
        for (start, rhythm), (end, _) in zip(changes, changes[1:]+[(record.sig_len, "")]):
            if rhythm not in POSITIVE | NEGATIVE:
                continue
            for offset in range(start, end-window+1, window):
                signal = record.p_signal[offset:offset+window, 0]
                if not np.isfinite(signal).all():
                    continue
                kind = "ventricular" if rhythm in POSITIVE else "normal"
                if kind not in examples:
                    examples[kind] = dict(record=name, start=offset, rhythm=rhythm, fs=record.fs,
                                          unit=record.units[0], samples=signal.round(4).tolist())
                labels.append(rhythm in POSITIVE)
                decisions.append(detect(signal, record.fs))
        by_record[name] = confusion(labels, decisions)
        actual.extend(labels)
        predicted.extend(decisions)
    total = confusion(actual, predicted)
    if total["sensitivity"] is None or total["specificity"] is None:
        raise ValueError("İki sınıf için de etiketli pencere gerekir")
    return dict(dataset="PhysioNet VFDB 1.0.0", seconds=4, lead=0, records=by_record, total=total, examples=examples)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("directory", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    report = evaluate(args.directory)
    args.output.write_text(json.dumps(report, indent=2) + "\n")
    print(report["total"])
