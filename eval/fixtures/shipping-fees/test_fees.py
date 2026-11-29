import unittest

from config import FLAT_FEES
from fees import shipping_fee


class FlatFeeTest(unittest.TestCase):
    def test_fees_come_from_config(self):
        self.assertEqual(shipping_fee(1000, 'US'), FLAT_FEES['US'])

    def test_eu_flat_fee(self):
        self.assertEqual(shipping_fee(1000, 'EU'), 499)


if __name__ == '__main__':
    unittest.main()
