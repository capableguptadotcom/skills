import unittest

from checkout import summary


class SummaryTest(unittest.TestCase):
    def test_small_us_cart(self):
        cart = {'region': 'US', 'items': [{'price_cents': 1250, 'qty': 2}]}
        self.assertEqual(summary(cart), ['Subtotal: 25.00', 'Shipping: 5.99', 'Total: 30.99'])


if __name__ == '__main__':
    unittest.main()
