"""Pages and form handlers. Each handler takes the db and the signed-in user's id."""
from html import escape

import store


def home_page(db, user_id):
    items = "".join(f"<li>{escape(db['projects'][p]['name'])}</li>" for p in store.projects_for(db, user_id))
    return f"<h1>Your projects</h1><ul>{items}</ul>"


def settings_page(db, user_id):
    user = db["users"][user_id]
    return (f"<h1>Settings</h1><form method='post' action='/settings/name'>"
            f"<input name='name' value='{escape(user['name'], quote=True)}'><button>Save</button></form>")


def save_name(db, user_id, name):
    db["users"][user_id]["name"] = name.strip()
    return "/settings"


ROUTES = {("GET", "/"): home_page, ("GET", "/settings"): settings_page, ("POST", "/settings/name"): save_name}
