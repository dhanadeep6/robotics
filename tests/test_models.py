import unittest
from math import isclose
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import robot_lab as r


class WorkshopTests(unittest.TestCase):
    def test_air(self):
        self.assertAlmostEqual(r.lift(500,4.905,0,0)['up_m_s2'],0)
        for tilt in (0,15,30):
            pos,neg=[r.lift(500,6,k,0) for k in (tilt,-tilt)]
            self.assertAlmostEqual(pos['up_m_s2'],neg['up_m_s2'])
            self.assertAlmostEqual(pos['side_m_s2'],-neg['side_m_s2'])
        self.assertLess(abs(r.height(4,2,2.8,1)['height_m']-4),.01)
        self.assertAlmostEqual(r.survey(5,90,7,0)['overlap_percent'],30)
        self.assertEqual(r.survey(5,90,11,0)['overlap_percent'],0)
        self.assertIsNone(r.link(3,3,42,0)['display_value'])

    def test_humanoid(self):
        self.assertAlmostEqual(r.wave(60,30,4,0)['up_cm'],-2.5)
        self.assertEqual(r.balance(30,0,1,0)['margin_mm'],1)
        self.assertFalse(r.leg(46,14,2,0)['reachable'])
        self.assertTrue(r.leg(45,14,2,0)['reachable'])

    def test_arm(self):
        for x,y in [(12,9),(15,6),(-10,2),(3,0),(0,21)]:
            for branch in (-1,1):
                answer=r.ik(x,y,branch,1)
                self.assertTrue(answer['reachable'])
                tip=r.fk(answer['q1_deg'],answer['q2_deg'],100,1)
                self.assertAlmostEqual(tip['x_cm'],x)
                self.assertAlmostEqual(tip['y_cm'],y)
        self.assertFalse(r.ik(1,1,1,1)['reachable'])
        self.assertFalse(r.ik(25,0,1,1)['reachable'])

    def test_walker(self):
        for i in range(100):
            self.assertEqual(r.gait(75,2,0,i/100)['count'],3)
            self.assertEqual(r.gait(50,2,1,i/100)['count'],2)
        self.assertEqual(r.leg(30,15,2,0)['nominal_mm_s'],60)

    def test_sub(self):
        self.assertAlmostEqual(r.buoy(510,500,1020,1)['net_up_N'],0)
        self.assertAlmostEqual(r.depth(4,1000,1,0)['kPa'],40.24)
        self.assertAlmostEqual(r.trim(30,40,0,0)['clockwise_Nm'],-.0981)

    def test_wing(self):
        self.assertAlmostEqual(r.foil(10,20,40,0)['lift_N'],4.9)
        self.assertAlmostEqual(r.glide(12,7,-2,1)['range_m'],63)
        self.assertAlmostEqual(r.cg(30,80,10,1)['cg_mm'],57.5)

    def test_warehouse(self):
        self.assertEqual(r.grid(1,1,0,1)['moves'],12)
        self.assertEqual(r.grid(3,3,1,1)['moves'],8)
        self.assertIsNone(r.grid(3,1,1,1)['moves'])
        self.assertIsNone(r.grid(3,0,0,1)['moves'])
        self.assertEqual(r.queue(8,50,4,1)['cycle_s'],20)
        self.assertAlmostEqual(r.loc(10,4,2,1)['error_m'],0)
        self.assertAlmostEqual(r.loc(10,4,0,1)['error_m'],.4)

    def test_rover(self):
        self.assertEqual(r.rover(5,19,14,0),dict(centre_cm_s=12,yaw_rad_s=1))


if __name__ == '__main__':
    unittest.main()
