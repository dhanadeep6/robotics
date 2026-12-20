# Robotics lab | 21–27 December 2026

**Goal** Explain why a simulated drone misses an inspection station, tune its corrections and show where they fail. Use Python in this folder. No hardware or extra packages needed.

Budget 60–90 minutes daily. Spend 10 minutes predicting the result, 40–65 experimenting and 10–15 writing down what surprised you. Tick each box after recording your evidence below or in chat.

## Monday 21 Dec | Read a flight log

Run `python uav_inspection.py`. Open `evaluate` in that file. Draw four stations at x = 10, 20, 30 and 40 metres on the line y = 0. A station counts if at least one sample is within 1.5 m horizontally and 4–6 m high at the same time.

- [ ] Record which two stations were missed. For each, name the measurement that failed. Would flying lower fix both?

## Tuesday 22 Dec | Predict movement

Switch to `tracking.py`. This is a different route simulation with the same scoring rules. Each row gives time, forward position, sideways position and height. Each step lasts 0.1 s. Use change in position = velocity × elapsed time. With corrections off, predict x and y at 7 and 11 seconds. Sideways wind adds 1 m/s from x = 14 up to x = 22.

```powershell
python -c "from tracking import simulate; rows=list(simulate(0)); print(rows[70],rows[110])"
```

- [ ] Sketch the route from above. Explain why sideways displacement remains after the wind stops.

## Wednesday 23 Dec | Trace a correction

Run `python tracking.py`. Read the two lines that call `clamp`. The controller multiplies the gap between target and current position by a gain, then limits the commanded speed. At y = 1 m, gain = 1.5 and no wind, calculate the command and the next y. Check for −1.5 m/s and 0.85 m.

- [ ] Explain why the command is negative. Repeat with y = 3 m and account for the 2 m/s speed limit.

## Thursday 24 Dec | Tune the gain

Make a working copy once with `Copy-Item tracking.py experiment.py`. In the copy replace the gain list with `(0, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0)`. Run `python experiment.py`. Keep all other settings fixed.

- [ ] Fill in the table for the lowest tested gain covering all four stations and the gain just below it. Why compare peak errors even when coverage is identical?

| Condition | Gain | Stations / 4 | Peak sideways error (m) | Peak height error (m) |
|---|---|---|---|---|
| Original | | | | |
| Original | | | | |
| Strong wind | | | | |

## Friday 25 Dec | Find the limit

In experiment.py change the side drift from 1.0 to 3.0 m/s. Predict whether gain 2.0 can keep the drone on track when its sideways command is limited to 2 m/s. Run the experiment and record the result. Restore the drift to 1.0 afterwards.

- [ ] Identify a missed station and explain why increasing gain alone cannot cancel this wind.

## Saturday 26 Dec | Build a replay

Create `replay.py`. Start with the snippet below. Add a second column of dots or bars for gain 1.5. Each character represents approximately 0.25 m of sideways displacement. Sample once per second.

```python
from tracking import simulate

for t, x, y, h in list(simulate(0))[::10]:
    print(f"{t:4.0f}s | " + "#" * round(abs(y) * 4))
```

- [ ] Run `python replay.py`. Save the comparison with `python replay.py > replay.txt`. Mark when the wind ends and describe the recovery.

## Sunday 27 Dec | Demonstrate the result

Rerun the original scripts and your replay. Write a short project summary in `README.md` with the run commands, your chosen gain, the measured improvement over gain 0 on the same route, and the strong-wind failure. Include one limitation. For example, position alone cannot confirm that a camera saw a defect.

- [ ] Give a two-minute walkthrough without reading the code. Explain the target, measured error, correction and one failure. For next week, choose which measurements a ROS 2 node should publish.

## Progress notes

Add a line each day using **Date | Prediction | Actual result | Question or next change**.
