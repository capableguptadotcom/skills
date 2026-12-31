"""Nightly billing. `card` is the payment provider's client."""


def charge_active_plans(db, card, day):
    for user_id, plan in db["plans"].items():
        if plan["active"]:
            card.charge(user_id, plan["cents"])
            db["invoices"][f"{user_id}-{day}"] = {"user": user_id, "cents": plan["cents"], "day": day}
