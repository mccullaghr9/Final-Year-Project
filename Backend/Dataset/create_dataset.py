from bson import ObjectId
from datetime import datetime
from pymongo import MongoClient
import bcrypt
import json


# Database variables
client = MongoClient("mongodb://127.0.0.1:27017")
db = client.marshalPortal
users = db.users
sessions = db.sessions
sectors = db. sectors
posts = db.posts
bookings = db. bookings


# Method to create the database
def create_database():
    # Load users data from file
    with open("users.json") as file:
        users_data = json.load(file)
        for user in users_data:
            hashed_password = bcrypt.hashpw(user["password"].encode("UTF-8"), bcrypt.gensalt())
            user["password"] = hashed_password.decode("UTF-8")
        users.insert_many(users_data)
    print("Users Loaded")

    # Load session data from file
    with open("sessions.json") as file:
        sessions_data = json.load(file)
        for session in sessions_data:
            session["start_time"] = datetime.fromisoformat(session["start_time"])
            session["end_time"] = datetime.fromisoformat(session["end_time"])
        sessions.insert_many(sessions_data)
    print("Sessions Loaded")

    #Load sector data from file
    with open("sectors.json") as file:
        sectors_data = json.load(file)
        sectors.insert_many(sectors_data)
    print("Sectors Loaded")

    # Load posts data from file
    with open("posts.json") as file:
        posts_data = json.load(file)
        posts.insert_many(posts_data)
    print("Posts Loaded")

    # Load bookings data from file
    with open("bookings.json") as file:
        bookings_data = json.load(file)
        bookings.insert_many(bookings_data)
    print("Bookings Loaded")


# Method to update the foreign key IDs to new ObjectIDs
def fix_foreign_keys():
    # Fix sector_id in posts collection
    for post in posts.find():
        sector = sectors.find_one({"id": post["sector_id"]})
        if sector:
            posts.update_one(
                {"_id": post["_id"]},
                {"$set": {"sector_id": sector["_id"]}}
            )

    # Fix user_id, session_id, post_id in bookings collection
    for booking in bookings.find():
        update = {}

        user = users.find_one({"id": booking.get("user_id")})
        session = sessions.find_one({"id": booking.get("session_id")})
        post = posts.find_one({"id": booking.get("post_id")})

        if user: update["user_id"] = user["_id"]
        if session: update["session_id"] = session["_id"]
        if post: update["post_id"] = post["_id"]

        if update:
            bookings.update_one(
                {"_id": booking["_id"]},
                {"$set": update}
            )


# Method to remove the original ID fields in the collections
def remove_old_ids():
    users.update_many({}, {"$unset": {"id": ""}})
    sessions.update_many({}, {"$unset": {"id": ""}})
    sectors.update_many({}, {"$unset": {"id": ""}})
    posts.update_many({}, {"$unset": {"id": ""}})
    bookings.update_many({}, {"$unset": {"id": ""}})


create_database()
fix_foreign_keys()
remove_old_ids()