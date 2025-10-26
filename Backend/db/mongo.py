import os
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime, timezone

_client = None
_db = None


def _connect():
    global _client, _db
    uri = os.getenv("MONGODB_URI")
    db_name = os.getenv("MONGODB_DB", "pashu")
    if not uri:
        raise RuntimeError("MONGODB_URI is not set")
    _client = MongoClient(uri)
    _db = _client[db_name]


def get_db():
    if _db is None:
        _connect()
    return _db


def to_object_id(value):
    if isinstance(value, ObjectId):
        return value
    return ObjectId(str(value))


def now():
    return datetime.now(timezone.utc)

# Expose helpers on db for ease of use in routes
class _DBProxy:
    def __getattr__(self, item):
        return getattr(get_db(), item)

    def to_object_id(self, value):
        return to_object_id(value)

    def now(self):
        return now()


db = _DBProxy()
