"""Offline tracking exercise. All units are metres and seconds."""
from uav_inspection import evaluate

DT = 0.1


def clamp(value, limit):
    return max(-limit, min(limit, value))


def simulate(gain=1.5):
    # Travel forward at 2 m/s. Start on the centreline at the target height.
    y, height = 0.0, 5.0
    for step in range(251):
        t = step * DT
        x = 2 * t
        yield t, x, y, height

        # Idealised velocity response. Disturbances are unknown to the controller.
        side_drift = 1.0 if 14 <= x < 22 else 0.0
        updraft = 0.8 if 24 <= x < 32 else 0.0
        sideways = clamp(gain * (0 - y), 2)
        vertical = clamp(gain * (5 - height), 1.5)
        y += (sideways + side_drift) * DT
        height += (vertical + updraft) * DT


if __name__ == "__main__":
    for gain in (0, 0.5, 1.5):
        log = list(simulate(gain))
        statuses = [result[0] for result in evaluate(log)]
        print(f"Gain {gain:g} | {statuses.count('covered')}/4 | " + " / ".join(statuses))
        print(f"  Peak sideways error {max(abs(r[2]) for r in log):.2f} m"
              f" | peak height error {max(abs(r[3]-5) for r in log):.2f} m")
