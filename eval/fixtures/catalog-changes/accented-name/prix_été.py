"""Summer prices."""

from price import parse_price


def summer_price(text, percent_off):
    """The feed price with `percent_off` percent taken off: 20 means 20% off."""
    return round(parse_price(text) * percent_off / 100, 2)
