"""Offline exercise. Run python uav_inspection.py or python uav_inspection.py path.csv

CSV columns: time_s,x_m,y_m,altitude_m. Use a local Cartesian frame, metres,
positive altitude above ground. No drone connection or flight commands.
Replace the sample route and coordinates together for your own simulation.
"""
import csv
import math
import random
import sys

STATIONS = [(10, 0), (20, 0), (30, 0), (40, 0)]


def sample():
    rng = random.Random(42)
    for i in range(101):
        x = i / 2
        y = rng.uniform(-0.3, 0.3) + (3 if 17 <= x <= 23 else 0)
        yield i / 5, x, y, 7 if 28 <= x <= 32 else 5


def read_log(path):
    with open(path, encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            yield tuple(float(row[k]) for k in ("time_s","x_m","y_m","altitude_m"))


def evaluate(rows, radius=1.5):
    """A coverage opportunity needs one sample within radius at 4–6 m altitude.
    This measures position only. Verify actual visibility separately with images.
    """
    if not rows or not all(math.isfinite(v) for row in rows for v in row):
        raise ValueError("Provide a nonempty log with finite values.")
    if any(a[0] >= b[0] for a, b in zip(rows, rows[1:])):
        raise ValueError("Timestamps must increase.")
    results = []
    for sx, sy in STATIONS:
        distances = [(math.hypot(x-sx, y-sy), t, h) for t,x,y,h in rows]
        hits = [t for d,t,h in distances if d <= radius and 4 <= h <= 6]
        reason = "covered" if hits else ("off route" if min(distances)[0] > radius else "outside altitude band")
        results.append((reason, min(distances)[0], min(hits) if hits else None))
    return results


if __name__ == "__main__":
    rows = list(read_log(sys.argv[1]) if len(sys.argv)>1 else sample())
    print("CSV log" if len(sys.argv)>1 else "Synthetic demo | no flight data")
    results = evaluate(rows)
    for i,(status,d,t) in enumerate(results,1):
        print(f"Station {i} | {status} | closest horizontal distance {d:.2f} m",
              f"| first hit {t:.1f} s" if t is not None else "")
    print(f"Coverage opportunities {sum(r[0]=='covered' for r in results)}/{len(results)}")
