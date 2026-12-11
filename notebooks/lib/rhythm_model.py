"""Kayıt pencerelerini tanımaya yönelik eğitim deneyi. Klinik karar yazılımı değildir."""
import numpy as np


def features(samples, fs):
    x = np.asarray(samples, dtype=float)
    x = x - np.median(x)
    amplitude = np.quantile(abs(x), .95)
    if not np.isfinite(amplitude) or amplitude < 1e-6:
        return 0., 0.
    x = np.clip(x / amplitude, -2., 2.)
    return float(np.mean(np.abs(x) > .30)), float(np.sum((x[1:] > 0) != (x[:-1] > 0)) / (len(x) / fs))


def detect(samples, fs):
    occupancy, crossings = features(samples, fs)
    return occupancy >= .36 and 2.0 <= crossings <= 28.0


def confusion(actual, predicted):
    y, p = np.asarray(actual, bool), np.asarray(predicted, bool)
    tp, tn = int(sum(y & p)), int(sum(~y & ~p))
    fn, fp = int(sum(y & ~p)), int(sum(~y & p))
    return dict(tp=tp, tn=tn, fp=fp, fn=fn,
                sensitivity=tp/(tp+fn) if tp+fn else None,
                specificity=tn/(tn+fp) if tn+fp else None)
