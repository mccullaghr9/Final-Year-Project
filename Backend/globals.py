from pymongo import MongoClient
import string


# Global variables to be used throughout the application
secret_key = "03fba462c523f51ae0aae965889c1098"
client = MongoClient("mongodb://127.0.0.1:27017")
db = client.marshalPortal


# Method to validate if an id is of the correct length and values
def is_valid_objectid(id):
    return len(id) == 24 and all(c in string.hexdigits for c in id)