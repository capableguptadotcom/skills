import unittest

import billing
import store
import web


class Card:
    def __init__(self):
        self.charges = []

    def charge(self, user_id, cents):
        self.charges.append((user_id, cents))


class AppTest(unittest.TestCase):
    def setUp(self):
        self.db = store.new_db()
        store.add_user(self.db, "maya", "Maya", "maya@example.com")
        store.add_user(self.db, "leo", "Leo", "leo@example.com")
        store.add_project(self.db, "launch", "Launch", "maya", ["leo"])
        store.add_task(self.db, "t1", "launch", "Write the press note", "leo")
        store.start_plan(self.db, "maya", 1200)

    def test_shared_project_shows_for_both(self):
        self.assertIn("Launch", web.home_page(self.db, "maya"))
        self.assertIn("Launch", web.home_page(self.db, "leo"))

    def test_billing_charges_active_plans(self):
        card = Card()
        billing.charge_active_plans(self.db, card, "2026-12-01")
        self.assertEqual(card.charges, [("maya", 1200)])

    def test_rename(self):
        web.save_name(self.db, "leo", " Leo B ")
        self.assertEqual(self.db["users"]["leo"]["name"], "Leo B")


if __name__ == "__main__":
    unittest.main()
