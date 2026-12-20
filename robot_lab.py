"""Pocket Robotics • numerical companions for the animated labs (Python 3.9+).

Run python robot_lab.py --list for model names, arguments and examples.
Run python robot_lab.py height 4 2 2.8 --trace > replay.csv for 51 snapshots.
Each model returns a dictionary. Phase goes from 0 to 1 in one replay.
Only numbers are calculated. No hardware or network connections are used.
"""
import argparse
import csv
import json
import sys
from collections import deque
from math import atan2, acos, cos, degrees, hypot, radians, sin, tau


def lift(grams, thrust_n, tilt_deg, phase):
    """500 4.9 0"""
    mass = grams / 1000
    angle = radians(tilt_deg)
    vertical = thrust_n * cos(angle)
    return dict(up_m_s2=vertical / mass - 9.81,
                side_m_s2=thrust_n * sin(angle) / mass, vertical_N=vertical)


def height(target_m, kp, kd, phase):
    """4 2 2.8"""
    position, velocity = 1.0, 0.0
    for _ in range(round(800 * phase)):
        error = target_m - position
        acceleration = max(-8, min(8, kp * error - kd * velocity))
        velocity += acceleration * 0.01
        position += velocity * 0.01
    return dict(height_m=position, velocity_m_s=velocity, time_s=phase*8)


def survey(height_m, fov_deg, spacing_m, phase):
    """6 60 4"""
    half = radians(fov_deg) / 2
    width = 2 * height_m * sin(half) / cos(half)
    return dict(width_m=width, mm_per_pixel=1000 * width / 640,
                overlap_percent=100 * max(0, 1-spacing_m/width),
                gap_m=max(0, spacing_m-width))


def link(age_s, timeout_s, value, phase):
    """3 3 5"""
    return dict(stale=age_s >= timeout_s, margin_s=timeout_s-age_s,
                display_value=value if age_s < timeout_s else None)


def wave(shoulder_deg, neutral_deg, period_s, phase):
    """60 30 4"""
    amplitude = min(20, neutral_deg, 150-neutral_deg)
    elbow = neutral_deg + amplitude*sin(tau*phase)
    q, r = radians(shoulder_deg), radians(shoulder_deg+elbow)
    return dict(elbow_deg=elbow, x_cm=5*sin(q)+4*sin(r),
                up_cm=-5*cos(q)-4*cos(r), peak_deg_s=tau*amplitude/period_s)


def balance(shift_mm, tool_offset_mm, right_only, phase):
    """10 40 0"""
    x = 0.7*shift_mm + 0.1*tool_offset_mm
    left = 20 if right_only else -60
    return dict(com_mm=x, margin_mm=min(x-left, 60-x))


def leg(excursion_mm, lift_mm, period_s, phase):
    """24 14 2"""
    # One leg, alternating equal-duration stance and swing.
    u = (2 * phase) % 1
    swing = 0.5 <= phase < 1
    x = excursion_mm * (2*u-1 if swing else 1-2*u)
    y = 100 - (lift_mm*sin(u*tau/2) if swing else 0)
    radius = hypot(x, y)
    return dict(x_mm=x, y_down_mm=y, reach_mm=radius, reachable=radius <= 110,
                nominal_mm_s=4*excursion_mm/period_s)


def gait(duty_percent, period_s, trot, phase):
    """75 2 0"""
    offsets = (0, .5, .5, 0) if trot else (0, .5, .75, .25)
    names = ('FL','FR','HL','HR')
    contacts = [n for n,p in zip(names,offsets)
                if (phase+p) % 1 < duty_percent/100]
    return dict(stance=' '.join(contacts), count=len(contacts),
                mean=duty_percent/25, swing_s=period_s*(1-duty_percent/100))


def ik(x_cm, y_cm, branch, phase):
    """12 9 1"""
    k = (x_cm*x_cm + y_cm*y_cm - 225) / 216
    if abs(k) > 1 + 1e-10:
        return dict(reachable=False, q1_deg=None, q2_deg=None)
    q2 = branch*acos(max(-1, min(1, k)))
    q1 = atan2(y_cm, x_cm) - atan2(9*sin(q2), 12+9*cos(q2))
    return dict(reachable=True, q1_deg=degrees(q1), q2_deg=degrees(q2))


def fk(shoulder_deg, elbow_deg, grams, phase):
    """30 60 100"""
    u = min(1, phase*1.35)
    ease = 3*u*u - 2*u*u*u
    q1, q2 = radians(shoulder_deg)*ease, radians(elbow_deg)*ease
    x = 12*cos(q1) + 9*cos(q1+q2)
    y = 12*sin(q1) + 9*sin(q1+q2)
    return dict(x_cm=x, y_cm=y, det_cm2=108*sin(q2),
                tip_torque_Nm=abs(grams*9.81*x/100000))


def buoy(grams, volume_ml, density, phase):
    """480 500 1000"""
    displaced_kg = density * volume_ml / 1e6
    return dict(neutral_g=1000*displaced_kg, buoyancy_N=9.81*displaced_kg,
                net_up_N=9.81*(displaced_kg-grams/1000))


def depth(depth_m, density, bias_kpa, phase):
    """4 1000 2"""
    raw = density * 9.81 * depth_m / 1000 + bias_kpa
    estimate = 1000*raw / (density*9.81)
    return dict(kPa=raw, estimate_m=estimate, error_cm=100*(estimate-depth_m))


def trim(tilt_deg, separation_mm, offset_mm, phase):
    """20 35 0"""
    angle = radians(tilt_deg)
    dx = offset_mm*cos(angle) + separation_mm*sin(angle)
    return dict(clockwise_Nm=-0.5 * 9.81 * dx / 1000)


def foil(speed_m_s, area_dm2, coefficient_x100, phase):
    """8 20 70"""
    pressure = 0.5*1.225*speed_m_s**2
    return dict(q_Pa=pressure, lift_N=pressure*area_dm2*coefficient_x100/10000)


def glide(height_m, ratio, wind_m_s, phase):
    """12 7 -2"""
    total = height_m*ratio/8
    distance = total*(8+wind_m_s)
    return dict(time_s=total, range_m=distance, x_m=distance*phase,
                height_m=height_m*(1-phase), still_angle_deg=degrees(atan2(1,ratio)))


def cg(support_mm, component_mm, grams, phase):
    """30 80 10"""
    x = (30*50+grams*component_mm)/(30+grams)
    return dict(cg_mm=x, error_mm=x-support_mm)


def grid(row, width, radius, phase):
    """1 1 0"""
    row, width, radius = int(row), int(width), int(radius)
    first = row - (width-1)//2
    wall = [(5,y) for y in range(7) if not first <= y < first+width]
    def allowed(x,y):
        inside = radius <= x <= 10-radius and radius <= y <= 6-radius
        return inside and all(max(abs(x-a),abs(y-b)) > radius for a,b in wall)
    queue = deque([(1,3)])
    parent = {(1,3): None}
    while queue:
        x,y = queue.popleft()
        if (x,y) == (9,3):
            path = []
            at = (x,y)
            while at is not None:
                path.append(at)
                at = parent[at]
            return dict(moves=len(path)-1, path=path[::-1])
        for n in [(x+1,y),(x,y-1),(x,y+1),(x-1,y)]:
            if n not in parent and allowed(*n):
                parent[n] = (x,y)
                queue.append(n)
    return dict(moves=None, path=[])


def queue(distance_m, speed_cm_s, dwell_s, phase):
    """8 50 4"""
    motion = distance_m*100/speed_cm_s
    cycle = motion+dwell_s
    return dict(cycle_s=cycle, moving_s=motion, dwell_percent=100*dwell_s/cycle,
                travelled_m=min(distance_m, cycle*phase*speed_cm_s/100))


def loc(distance_m, bias_percent, interval_m, phase):
    """10 4 2"""
    truth = distance_m*phase
    since = truth % interval_m if interval_m else truth
    error = since*bias_percent/100
    return dict(true_m=truth, estimated_m=truth+error, error_m=error)


def rover(left_cm_s, right_cm_s, track_cm, phase):
    """5 19 14"""
    return dict(centre_cm_s=(left_cm_s+right_cm_s)/2,
                yaw_rad_s=(right_cm_s-left_cm_s)/track_cm)


MODELS = {fn.__name__: fn for fn in
          [lift,height,survey,link,wave,balance,leg,gait,ik,fk,buoy,
           depth,trim,foil,glide,cg,grid,queue,loc,rover]}

def main():
    from inspect import signature
    from math import isfinite
    parser = argparse.ArgumentParser(description="Offline teaching models. Use lab slider ranges.")
    parser.add_argument("model", nargs="?", choices=list(MODELS))
    parser.add_argument("values", type=float, nargs="*")
    parser.add_argument("--phase", type=float, default=1)
    parser.add_argument("--trace", action="store_true")
    parser.add_argument("--list", action="store_true")
    args = parser.parse_args()
    if args.list or not args.model:
        for name,fn in MODELS.items():
            print(name,signature(fn), "example:",fn.__doc__)
        return
    fn = MODELS[args.model]
    values = args.values or list(map(float,fn.__doc__.split()))
    if len(values)!=3 or not all(map(isfinite,values)) or not 0 <= args.phase <= 1:
        parser.error("Provide three finite inputs and a phase from 0 to 1")
    try:
        if args.trace:
            rows = [dict(phase=i/50, **fn(*values,i/50)) for i in range(51)]
            writer = csv.DictWriter(sys.stdout, fieldnames=list(rows[0]))
            writer.writeheader()
            writer.writerows(rows)
        else:
            print(json.dumps(fn(*values,args.phase),indent=2))
    except (ValueError, ZeroDivisionError, OverflowError):
        parser.error("Check the units and use the same ranges as the lab")

if __name__ == "__main__":
    main()
