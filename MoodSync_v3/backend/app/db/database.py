from mongoengine import connect, disconnect
import os

def init_db():
    mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017/moodsync")
    disconnect(alias="default")
    connect(host=mongo_uri)
    print("MongoDB connected")
