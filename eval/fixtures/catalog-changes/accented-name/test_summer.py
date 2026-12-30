import unittest

from prix_été import summer_price


class SummerPriceTest(unittest.TestCase):
    def test_half_price(self):
        self.assertEqual(summer_price("10.00", 50), 5.0)


if __name__ == "__main__":
    unittest.main()
