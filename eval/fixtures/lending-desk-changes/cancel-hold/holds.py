"""Holds: members waiting for an item that is out on loan."""


def place_hold(holds, member, item, placed_at):
    """Add `member`'s hold on `item` and return it. A member holds an item at most once."""
    if any(h["member"] == member["id"] and h["item"] == item["id"] for h in holds):
        raise ValueError("member already has a hold on this item")
    hold = {"member": member["id"], "item": item["id"], "placed_at": placed_at}
    holds.append(hold)
    return hold


def cancel_hold(holds, member, item):
    """Remove `member`'s hold on `item` and return it. The rest of the queue keeps its order."""
    for i, hold in enumerate(holds):
        if hold["member"] == member["id"] and hold["item"] == item["id"]:
            return holds.pop(i)
    raise ValueError("member has no hold on this item")


def holds_for(holds, item_id):
    """The queue for an item: its holds, earliest first."""
    return sorted((h for h in holds if h["item"] == item_id), key=lambda h: h["placed_at"])


def next_hold(holds, item_id):
    """The hold that gets the item when it comes back, or None."""
    queue = holds_for(holds, item_id)
    return queue[0] if queue else None
