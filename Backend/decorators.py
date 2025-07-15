from flask import jsonify, make_response, request
from functools import wraps
import globals
import jwt


# Database variable
blacklist = globals.db.blacklist


# Wrapper to ensure that a user is an admin to access specific endpoints 
def admin_required(func):
    @wraps(func)
    def admin_required_wrapper(*args, **kwargs):
        # Gets the token data from the header
        token = request.headers["x-access-token"]
        data = jwt.decode(token, globals.secret_key, algorithms='HS256')

        # Checks if the user is an admin
        if data["admin"]:
            return func(*args, **kwargs)
        else:
            return make_response(jsonify({"message":"Admin required!"}), 401)
    return admin_required_wrapper


# Wrapper method to ensure that a user is logged in to access specific endpoints
def logged_in_required(func):
    @wraps(func)
    def logged_in_required_wrapper(*args, **kwargs):
        # Tries to get the token data from the header
        token = None
        if "x-access-token" in request.headers:
            token = request.headers["x-access-token"]

        # If there is no token an error is returned 
        if not token:
            return make_response(jsonify({"message":"Token is missing!"}), 401)
        
        # Decodes and validates token
        try:
            jwt.decode(token, globals.secret_key, algorithms="HS256")
        except:
            return make_response(jsonify({"message":"Token is invalid!"}), 401)
        
        # Checks if the token is found in the blacklist
        bl_token = blacklist.find_one({"token":token})
        if bl_token is not None:
            return make_response(jsonify({"message":"Token has been cancelled!"}), 401)
        return func(*args, **kwargs)
    return logged_in_required_wrapper


# Wrapper to ensure that a user has the same user ID as the user ID in a specific endpoint
def user_match_required(func):
    @wraps(func)
    def user_match_required_wrapper(*args, **kwargs):
        # Gets the token data from the header
        token = request.headers["x-access-token"]
        data = jwt.decode(token, globals.secret_key, algorithms='HS256')

        # Gets the two user ID values
        token_user_id = str(data["user_id"])
        accessed_user_id = str(kwargs.get("user_id"))

        # Checks if the user IDs match
        if token_user_id == accessed_user_id:
            return func(*args, **kwargs)
        else:
            return make_response(jsonify({"message":"User access unauthorised!"}), 401)
    return user_match_required_wrapper