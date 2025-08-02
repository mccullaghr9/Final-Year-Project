from bson import ObjectId
from flask import Blueprint, jsonify, make_response, request
from decorators import  admin_required, logged_in_required, user_match_required
import bcrypt
import globals


# Creates users blueprint
users_bp = Blueprint("users_bp", __name__)


# Database variable
users = globals.db.users
bookings = globals.db.bookings


# Allows an admin user to delete a user based on the user_id provided
@users_bp.route("/marshalportal/users/<string:user_id>", methods=["DELETE"])
@logged_in_required
@admin_required
def delete_user(user_id):
    # Check that the provided user_id is valid
    if not globals.is_valid_objectid(user_id):
        return make_response(jsonify({"error":"Invalid user ID format!"}), 404)
    
    # Attempts to delete user from collection
    result = users.delete_one({"_id":ObjectId(user_id)})

    # Checks if a user was deleted
    if result.deleted_count == 1:
        # Cascade delete all bookings for this user
        bookings.delete_many({"user_id": ObjectId(user_id)})
        return make_response(jsonify({}), 204)
    else:
        return make_response(jsonify({"error":"Invalid user ID!"}), 404)   


# Allows user logged in to edit their own details
@users_bp.route("/marshalportal/users/<string:user_id>", methods=["PUT"])
@logged_in_required
@user_match_required
def edit_user(user_id):
    # Check that the provided user_id is valid
    if not globals.is_valid_objectid(user_id):
        return make_response(jsonify({"error":"Invalid user ID format!"}), 404)
    
    # Attempt to find user with the user_id provided
    user = users.find_one({"_id":ObjectId(user_id)})

    # If user does not exist return error
    if user is None:
        return make_response(jsonify({"error":"Invalid user ID!"}), 404)
    
    # Fields that are allowed to be edited
    allowed_fields = ["forename", "surname", "email", "mobile", "password", 
        "emergency_forename", "emergency_surname", "emergency_mobile"]
    
    # Holds data to be updated
    update_data = {}

    # Check if allowed field is in the submitted form
    for field in allowed_fields:
       # Skip updating if the field value is empty or contains only whitespace
        value = request.form.get(field)
        if value is None or value.strip() == "":
            continue

        # Handle password hashing and add to updated data
        if field == "password":
            password = request.form[field]
            update_data["password"] = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

        # Handle emergency contact fields and add to updated data
        elif field.startswith("emergency_"):
            # Use dot notation to update nested emergency_contact fields
            dot_field = "emergency_contact." + field
            update_data[dot_field] = request.form[field]

        # All other fields are added to updated data
        else:
            update_data[field] = request.form[field]

    # Checks that a field has been edited
    if not update_data:
        return make_response(jsonify({"error": "No edits provided!"}), 400)
    
    # Update the user
    users.update_one({"_id": ObjectId(user_id)}, {"$set": update_data})

    # Return updated user URL
    edited_user_link = "http://localhost:4999/marshalportal/users/" + user_id
    return make_response(jsonify({"url":edited_user_link}), 201)


# Provides a list of all users with pagination provided the user logged in is an admin
@users_bp.route("/marshalportal/users", methods=["GET"])
@logged_in_required
@admin_required
def show_all_users():
    # Default pagination settings
    page_num, page_size = 1, 10

    # Set pagination settings if provided
    if request.args.get("pn"):
        page_num = int(request.args.get("pn"))
    if request.args.get("ps"):
        page_size = int(request.args.get("ps"))
    page_start = page_size * (page_num - 1)

    # Create list to store user details
    users_list = []

    # Find users with pagination setting
    for user in users.find().skip(page_start).limit(page_size):
        user["_id"] = str(user["_id"])
        users_list.append(user)

    # Set total count of users
    total_count = users.count_documents({})

    # Create response with list and count of users
    response = {
        "users": users_list,
        "total_count": total_count
    }

    return make_response(jsonify(response), 200)


# Provides details of logged in user
@users_bp.route("/marshalportal/users/<string:user_id>", methods=["GET"])
@logged_in_required
@user_match_required
def show_one_user(user_id):
    # Check that the provided user_id is valid
    if not globals.is_valid_objectid(user_id):
        return make_response(jsonify({"error":"Invalid User ID format!"}), 404)
    
    # Attempt to find user with the user_id provided
    user = users.find_one({"_id":ObjectId(user_id)})
    if user is not None:
        user["_id"] = str(user["_id"])
        return make_response(jsonify(user), 200)
    else:
        return make_response(jsonify({"error":"Invalid User ID!"}), 404)