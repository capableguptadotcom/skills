# Boardly

Shared project boards for small teams. Python standard library only.

- `store.py` is the data: users, projects, members, plans and invoices.
- `billing.py` runs every night and charges every active plan.
- `web.py` has the pages. The settings page is `settings_page`.

Run the tests with `python -m unittest`.
