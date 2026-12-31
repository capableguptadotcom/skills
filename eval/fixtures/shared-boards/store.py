"""All the data. `db` is a dict of tables; each table maps an id to a row."""


def new_db():
    return {"users": {}, "projects": {}, "tasks": {}, "plans": {}, "invoices": {}}


def add_user(db, user_id, name, email):
    db["users"][user_id] = {"name": name, "email": email}


def add_project(db, project_id, name, owner, members=()):
    """The owner can rename, archive and invite. Members can add and finish tasks."""
    db["projects"][project_id] = {"name": name, "owner": owner, "members": list(members)}


def add_task(db, task_id, project_id, title, assignee=None):
    db["tasks"][task_id] = {"project": project_id, "title": title, "assignee": assignee, "done": False}


def start_plan(db, user_id, cents):
    db["plans"][user_id] = {"cents": cents, "active": True}


def projects_for(db, user_id):
    return [pid for pid, p in db["projects"].items() if p["owner"] == user_id or user_id in p["members"]]
