# Robot Workshop

[Open the workshop](https://dhanadeep6.github.io/robotics/) · [Project sheets](https://dhanadeep6.github.io/robotics/sheets.html) · [Glossary](https://dhanadeep6.github.io/robotics/#studio-dictionary) · [My work](https://dhanadeep6.github.io/robotics/#studio-record)

Each of the eight tracks has eight weeks of material and seven activities per week. Choose one track at a time. The seven simulation tracks share a lesson, animated experiment and checks across each week's seven distinct tasks. The original rover curriculum has a separate lesson per day.

| Track | Demonstration |
| --- | --- |
| [Quadrotor UAV](https://dhanadeep6.github.io/robotics/#studio-uav) | Force balance, altitude response and camera coverage |
| [Humanoid](https://dhanadeep6.github.io/robotics/#studio-humanoid) | Jointed figure, gesture timing and static support |
| [Robot arm](https://dhanadeep6.github.io/robotics/#studio-arm) | Two-link workspace, inverse kinematics and load estimates |
| [Quadruped](https://dhanadeep6.github.io/robotics/#studio-walker) | Contact schedules and two-link leg reach |
| [Underwater ROV](https://dhanadeep6.github.io/robotics/#studio-sub) | Passive float and simulated pressure log |
| [Fixed-wing UAV](https://dhanadeep6.github.io/robotics/#studio-wing) | Paper wing, balance and synthetic glide replay |
| [Warehouse robot](https://dhanadeep6.github.io/robotics/#studio-warehouse) | Grid search, footprint constraints and drift |
| [Pocket Rover](https://dhanadeep6.github.io/robotics/#home) | USB and Wi-Fi commands with a small two-wheel ESP32 build |

The new tracks use simplified offline models and passive desk experiments. Only Pocket Rover includes powered build instructions. The sample messages are teaching examples and cannot operate hardware. The original Flight Lab remains a separate resource.

## Run the model behind the lab

Python 3.9 or newer is sufficient for [robot_lab.py](robot_lab.py). Use the displayed slider ranges. Open a lesson, select Record readings and copy the exact command from your notebook.

```sh
python robot_lab.py --list
python robot_lab.py lift 500 4.9 0
python robot_lab.py wave 60 30 4 --phase 0.25
python robot_lab.py height 4 2 2.8 --trace > replay.csv
```

Use My work to download per-track reports and back up the seven new records together. Pocket Rover has its own Progress backup. Keep both files before moving between browsers.

## Pocket Rover

[Open the rover course](https://dhanadeep6.github.io/robotics/#home) · [Build guide](https://dhanadeep6.github.io/robotics/#build) · [Command sandbox](https://dhanadeep6.github.io/robotics/#control) · [Original Flight Lab](https://dhanadeep6.github.io/robotics/robotics.html)

Start free in a browser. Explore 56 lessons, eight animated labs, an interactive parser, eight Python challenges and a simulated controller. The goal is a small two-wheel robot that accepts explicit text commands and returns status. A compatible phone can speak replies with an installed local English voice. There is no speech recognition or autonomous navigation in the firmware.

## Offline use

Download [pocket-rover.zip](https://dhanadeep6.github.io/robotics/pocket-rover.zip), extract it and open index.html in a recent desktop browser. The lessons and models use local files. External readings and tool installation need internet. For a local HTTP origin run `python -m http.server 8000 --bind 127.0.0.1` in the extracted folder and open http://127.0.0.1:8000/.

Notes and completion records stay in the current browser and origin. For Pocket Rover, use Progress to export a backup before changing device or origin. Import replaces the rover record. Browser storage on file URLs can vary. Your original Flight Lab record remains separate. Keep personal notes, Wi-Fi passwords and unredacted serial output out of the public repo.

## Learning files

- [workbook.py](workbook.py) has one Python experiment per week. Run `python workbook.py 1` through `python workbook.py 8` or `python workbook.py test`.
- [measure.py](measure.py) estimates travel from four clicks in a still photo. Install opencv-python in a separate environment. See the Build section for assumptions.
- [deck.svg](deck.svg) is an A4 starting template. Check the printed scale and actual component dimensions.
- [wiring.svg](wiring.svg) is a functional schematic, with signal names rather than physical pin positions.
- [FirstReply](FirstReply/FirstReply.ino) is a USB-only starting sketch. [Rover](Rover/Rover.ino) adds the phone interface and gated pulses. Both target a classic ESP32-WROOM-32 development board.
- [WEEK1.md](WEEK1.md), tracking.py and uav_inspection.py belong to the separate drone course.

## Firmware and limits

The published firmware defaults to dry run. Follow the [hardware guide](https://dhanadeep6.github.io/robotics/#build-test). Use USB alone for first upload. A priced example is not a verified motor-driver pairing. Confirm the actual ratings and use an independent physical motor-power switch. The firmware polls a normally closed contact during each nominal 180 ms pulse. A web stop cannot preempt the blocking pulse. Coasting is not immediate braking. No part of this project is a safety-rated system.

With a USB board attached, use Arduino IDE and the correct sketch folder. PlatformIO users can run `pio run` at the repository root to compile the full sketch. The project pins espressif32 6.10.0 (Arduino core 2.0.17). The 3.x LEDC branch is provided for compatibility but has not been compiled here. The browser sandbox never sends motor commands. The physical controller page is served by the board over a local access point.

## Tests

From a full git checkout run `python tests/test_models.py`, `python tests/studio.py`, the Python workbook tests and `python tests/browser.py` from this directory. The browser suite needs Playwright for Python and installed Chrome. It checks all lesson quizzes, numerical challenges, the parser, local backup restore, simulated motion and the embedded phone page with mock HTTP responses. These checks do not exercise physical hardware.

The static site publishes from main at the root. Rebuild the offline package after changes with `python package_course.py`.
