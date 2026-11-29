# Plan: Free shipping on orders of 50.00 and over, in both regions

## Decisions

| Decision | Choice | Source or reason |
| --- | --- | --- |
| Threshold | 5000 cents of subtotal, before shipping, in both regions | Product, in planning |
| Boundary | An order of exactly 50.00 ships free | Product, in planning |
| Where amounts live | `config.py`, not hard-coded in `fees.py` | Planning |
| Currency in the nudge line | Use the cart's region: `$` for US carts and `€` for EU carts. The line was going to show plain numbers like every other summary line. | Correction from product after slice 1 |

## Open questions

- Should the order confirmation email repeat the nudge? — product — a yes adds a slice after 3.

## Approach

`shipping_fee()` returns 0 at or over the threshold; the cart summary picks that up unchanged. A nudge line in the cart summary tells customers under the threshold how much more to spend. Fees under the threshold stay as they are. Discount codes are left out.

## Slices

1. Move the flat fees into `config.py` — done when `test_fees.py` passes with the fees read from config. **Done.** Evidence: `test_fees_come_from_config` failed before the move (no `config` module) and passes after; `python -m unittest` passes.
2. Orders whose subtotal is at least the threshold ship free — done when a test shows a 50.00 order ships free and a 49.99 order pays the flat fee, in both regions.
3. The cart summary adds "Spend X more for free shipping" under the threshold — done when `test_checkout.py` shows the line for a 30.00 cart and not for a 60.00 cart.

## How we will know it works

`python -m unittest` passes, and a 50.00 cart's summary shows `Shipping: 0.00`.
