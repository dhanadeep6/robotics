"""Measure the separation of coplanar marks in one front-parallel photo.
Install opencv-python. Run: python measure.py image.jpg 20
"""
import argparse
import math


def distance_cm(points, reference_cm):
    if len(points) != 4 or not math.isfinite(reference_cm) or reference_cm <= 0:
        raise ValueError("Supply four points and a positive reference in cm")
    scale = math.dist(*points[:2])
    if scale < 1:
        raise ValueError("Reference endpoints must differ")
    return math.dist(*points[2:]) * reference_cm / scale


def main():
    import cv2
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("image")
    parser.add_argument("cm", type=float)
    args = parser.parse_args()
    if not math.isfinite(args.cm) or args.cm <= 0:
        parser.error("Use a positive length")
    frame = cv2.imread(args.image)
    if frame is None:
        parser.error("Cannot read the photo")
    h, w = frame.shape[:2]
    size = min(1, 1100 / w, 700 / h)
    base = cv2.resize(frame, None, fx=size, fy=size)
    points = []
    name = "Reference x 2, travel x 2 | R resets | Esc exits"
    cv2.namedWindow(name)

    def click(event, x, y, flags, data):
        if event == cv2.EVENT_LBUTTONDOWN and len(points) < 4:
            if len(points) == 1 and points[0] == (x, y):
                return
            points.append((x, y))
            if len(points) == 4:
                print(f"Distance: {distance_cm(points, args.cm):.2f} cm")

    cv2.setMouseCallback(name, click)
    while cv2.getWindowProperty(name, cv2.WND_PROP_VISIBLE) > 0:
        view = base.copy()
        for i, point in enumerate(points):
            color = (80, 220, 100) if i < 2 else (0, 160, 255)
            cv2.circle(view, point, 4, color, -1)
            if i % 2:
                cv2.line(view, points[i-1], point, color, 2)
        if len(points) == 4:
            cv2.putText(view, f"{distance_cm(points, args.cm):.2f} cm", (10, 33),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.9, (20, 180, 255), 2)
        cv2.imshow(name, view)
        key = cv2.waitKey(40) & 255
        if key == 27:
            break
        if key in (82, 114):
            points.clear()
    cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
