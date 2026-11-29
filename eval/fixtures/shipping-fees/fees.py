"""Shipping fees for the checkout."""

from config import FLAT_FEES


def shipping_fee(subtotal_cents, region):
    """Fee in cents for an order whose items cost subtotal_cents, shipped to region ('US' or 'EU')."""
    return FLAT_FEES[region]
