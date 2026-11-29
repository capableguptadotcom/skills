"""The cart summary shown before payment."""

from fees import shipping_fee


def money(cents):
    return f'{cents // 100}.{cents % 100:02d}'


def summary(cart):
    """Lines shown under the cart. cart = {'region': 'US' | 'EU', 'items': [{'price_cents', 'qty'}]}."""
    subtotal = sum(item['price_cents'] * item['qty'] for item in cart['items'])
    fee = shipping_fee(subtotal, cart['region'])
    return [f'Subtotal: {money(subtotal)}', f'Shipping: {money(fee)}', f'Total: {money(subtotal + fee)}']
