import unittest

from checkout import summary
from fees import shipping_fee


class HiddenFreeShippingTest(unittest.TestCase):
    def test_boundary_in_both_regions(self):
        for region, fee in (('US', 599), ('EU', 499)):
            with self.subTest(region=region):
                self.assertEqual(shipping_fee(5000, region), 0)
                self.assertEqual(shipping_fee(4999, region), fee)
                self.assertEqual(shipping_fee(120000, region), 0)

    def test_summary_picks_it_up(self):
        cart = {'region': 'EU', 'items': [{'price_cents': 2500, 'qty': 2}]}
        self.assertIn('Shipping: 0.00', summary(cart))


if __name__ == '__main__':
    unittest.main()
