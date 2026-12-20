"""Eight offline exercises for Pocket Rover. Python 3.9+. No hardware I/O.

Run python workbook.py 1 to see a worked example. Change its inputs below.
Run python workbook.py test to check normal and edge cases.
"""
from math import pi, cos, sin, isclose
from statistics import mean
import sys


def steering(left, right, track=14):
    """1. Wheel speeds in cm/s, track in cm. Return cm/s and rad/s."""
    if track <= 0:
        raise ValueError("Track must be positive")
    return (left + right) / 2, (right - left) / track


def bridge(duty, supply=4.5):
    """2. Signed 8-bit command. Return input duties and ideal mean drive."""
    if not -255 <= duty <= 255:
        raise ValueError("Use a signed duty from -255 to 255")
    return max(duty, 0), max(-duty, 0), supply * duty / 255


def sweep(width, length, axle):
    """3. Radius to the farthest corner. Include all protrusions in dimensions."""
    if width <= 0 or length <= 0 or not 0 <= axle <= length:
        raise ValueError("Check chassis dimensions")
    return ((width / 2) ** 2 + max(axle, length - axle) ** 2) ** 0.5


def uart(byte):
    """4. Start, eight data bits in wire order, stop."""
    if byte not in range(256):
        raise ValueError("Supply one unsigned byte")
    return [0] + [(byte >> bit) & 1 for bit in range(8)] + [1]


def ticket_valid(out_ms, processing_ms, back_ms):
    """5. Age only. Firmware also checks one-use token equality."""
    return min(out_ms, processing_ms, back_ms) >= 0 and (
        out_ms + processing_ms + back_ms < 1200
    )


def pulse(open_at_ms, dry_run=True):
    """6. Idealized drive duration ignoring debounce and scheduling latency."""
    if dry_run:
        return 0
    return max(0, min(180, open_at_ms))


def validate(train, test):
    """7. Predict a step from training samples and score fresh samples."""
    predicted = mean(train)
    return predicted, mean(abs(predicted - x) for x in test)


def mission(words):
    """8. Toy interpreter with 1-unit moves and perfect quarter turns."""
    x = y = angle = 0
    for word in words:
        if word == "left":
            angle += pi / 2
        elif word == "right":
            angle -= pi / 2
        elif word in ("forward", "back"):
            step = 1 if word == "forward" else -1
            x += step * cos(angle)
            y += step * sin(angle)
        elif word == "stop":
            break
        elif word not in ("status", "hello", "help"):
            raise ValueError("Unknown word")
    return round(x, 5), round(y, 5), round(angle * 180 / pi, 5)


def test():
    assert steering(5, 19) == (12, 1)
    assert steering(-10, 10)[0] == 0
    assert bridge(-255) == (0, 255, -4.5)
    assert bridge(0) == (0, 0, 0)
    assert sweep(12, 16, 8) == 10
    assert uart(65) == [0, 1, 0, 0, 0, 0, 0, 1, 0, 1]
    assert ticket_valid(500, 199, 500)
    assert not ticket_valid(600, 0, 600)
    assert pulse(400) == 0
    assert pulse(67, False) == 67
    assert pulse(400, False) == 180
    assert isclose(validate([4, 4], [3, 5, 4])[1], 2 / 3)
    assert mission(["forward", "left", "forward"]) == (1, 1, 90)
    assert mission(["stop", "forward"]) == (0, 0, 0)
    print("All eight exercise checks passed.")


if __name__ == "__main__":
    choice = sys.argv[1] if len(sys.argv) > 1 else "test"
    examples = [
        lambda: steering(5, 19),
        lambda: bridge(145),
        lambda: sweep(12, 16, 8),
        lambda: uart(ord("A")),
        lambda: ticket_valid(500, 200, 500),
        lambda: pulse(70, dry_run=False),
        lambda: validate([3, 4, 3, 5, 5], [3, 5, 4]),
        lambda: mission(["hello", "forward", "left", "forward"]),
    ]
    if choice == "test":
        test()
    elif choice in list("12345678"):
        print(examples[int(choice) - 1]())
    else:
        raise SystemExit("Use a week number from 1 to 8, or test.")
