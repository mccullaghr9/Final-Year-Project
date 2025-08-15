from bson import ObjectId
from datetime import datetime, date
from flask import Blueprint, jsonify, make_response, request
from decorators import  admin_required, booking_owner_required, logged_in_required, user_match_required
import globals
import jwt


# Creates bookings blueprint
bookings_bp = Blueprint("bookings_bp", __name__)


# Database variables
bookings = globals.db.bookings
sessions = globals.db.sessions
posts = globals.db.posts


# Allows a user to create a booking based on post_id and session_id
@bookings_bp.route("/marshalportal/bookings", methods=["POST"])
@logged_in_required
def add_booking():
    # Get token and extract user_id
    token = request.headers.get("x-access-token")
    data = jwt.decode(token, globals.secret_key, algorithms="HS256")
    user_id = ObjectId(data["user_id"])
    is_admin = is_admin = data.get("admin", False)

    # Block admins from making bookings
    if is_admin:
        return make_response(jsonify({"error": "Admins cannot create bookings!"}), 403)

    # Get session_id and post_id from form
    session_id = request.form.get("session_id")
    post_id = request.form.get("post_id")

    # Check for missing fields
    if not session_id or not post_id:
        return make_response(jsonify({"error": "Missing session_id or post_id!"}), 400)

    # Check that the provided session_id and post_id is valid
    if not (ObjectId.is_valid(session_id) and ObjectId.is_valid(post_id)):
        return make_response(jsonify({"error": "Invalid session_id or post_id!"}), 400)

    session_id = ObjectId(session_id)
    post_id = ObjectId(post_id)

    # Check if session exists and is in the future
    session = sessions.find_one({"_id": session_id})
    if not session:
        return make_response(jsonify({"error": "Session does not exist!"}), 400)

    if session["start_time"] <= datetime.now():
        return make_response(jsonify({"error": "Session is not in the future!"}), 400)

    # Check if user is already booked on this session
    existing_booking = bookings.find_one({
        "user_id": user_id,
        "session_id": session_id
    })

    if existing_booking:
        return make_response(jsonify({"error": "User is already booked on this session!"}), 400)

    # Check if post exists
    post = posts.find_one({"_id": post_id})
    if not post:
        return make_response(jsonify({"error": "Post does not exist!"}), 400)

    # Create booking
    new_booking = {
        "_id": ObjectId(),
        "user_id": user_id,
        "session_id": session_id,
        "post_id": post_id,
        "status": "booked",
        "booking_date": date.today().isoformat()
    }

    # Create booking request 
    new_booking_id = bookings.insert_one(new_booking).inserted_id
    new_booking_link = "http://localhost:4999/marshalportal/bookings/" + str(new_booking_id) 
    return make_response(jsonify({"url":new_booking_link}), 201)


# Allows a booking owner to check in to a session
@bookings_bp.route("/marshalportal/bookings/<string:booking_id>/checkin", methods=["PUT"])
@logged_in_required
@booking_owner_required
def check_in_booking(booking_id):
    # Find booking with the booking_id provided
    booking = bookings.find_one({"_id": ObjectId(booking_id)})

    # Ensure current status is "booked"
    if booking.get("status") != "booked":
        return make_response(jsonify({"error": "Already checked in!"}), 400)

    # Update booking status
    bookings.update_one({"_id": ObjectId(booking_id)}, {"$set": {"status": "checked-in"}})

    # Return updated booking URL
    updated_booking_link = "http://localhost:4999/marshalportal/bookings/" + booking_id
    return make_response(jsonify({"url": updated_booking_link}), 201)


# Allows a booking owner to delete their booking
@bookings_bp.route("/marshalportal/bookings/<string:booking_id>", methods=["DELETE"])
@logged_in_required
@booking_owner_required
def delete_booking(booking_id):
    # Attempt to delete the booking
    result = bookings.delete_one({"_id": ObjectId(booking_id)})

    # Check if a booking was deleted
    if result.deleted_count == 1:
        return make_response(jsonify({}), 204)
    else:
        return make_response(jsonify({"error": "Invalid booking ID!"}), 404)


# Allows a booking owner to edit the post_id for their booking
@bookings_bp.route("/marshalportal/bookings/<string:booking_id>", methods=["PUT"])
@logged_in_required
@booking_owner_required
def edit_booking(booking_id):
    # Validate new post_id from form
    post_id = request.form.get("post_id")
    if not post_id:
        return make_response(jsonify({"error": "Missing Post ID!"}), 400)

    if not ObjectId.is_valid(post_id):
        return make_response(jsonify({"error": "Invalid Post ID format!"}), 400)

    # Check that the post exists
    post = posts.find_one({"_id": ObjectId(post_id)})
    if not post:
        return make_response(jsonify({"error": "Post does not exist!"}), 404)

    # Update booking
    bookings.update_one({"_id": ObjectId(booking_id)}, {"$set": {"post_id": ObjectId(post_id)}})

    # Return updated booking URL
    updated_booking_link = "http://localhost:4999/marshalportal/bookings/" + booking_id
    return make_response(jsonify({"url": updated_booking_link}), 201)


# Provides a list of all bookings
@bookings_bp.route("/marshalportal/bookings", methods=["GET"])
@logged_in_required
@admin_required
def show_all_bookings():
    # Create list to store booking details
    bookings_list = []

    # Find all bookings
    for booking in bookings.find():
        booking["_id"] = str(booking["_id"])
        booking["post_id"] = str(booking["post_id"])
        booking["session_id"] = str(booking["session_id"])
        booking["user_id"] = str(booking["user_id"])
        bookings_list.append(booking)

    return make_response(jsonify({"bookings": bookings_list}), 200)


# Provides details of a single booking
@bookings_bp.route("/marshalportal/bookings/<string:booking_id>", methods=["GET"])
@logged_in_required
@booking_owner_required
def show_one_booking(booking_id):
    # Find booking with the booking_id provided
    booking = bookings.find_one({"_id": ObjectId(booking_id)})

    # Format ObjectId fields
    booking["_id"] = str(booking["_id"])
    booking["post_id"] = str(booking["post_id"])
    booking["session_id"] = str(booking["session_id"])
    booking["user_id"] = str(booking["user_id"])

    # Return booking details
    return make_response(jsonify(booking), 200)


# Provides a list of bookings for a specific user
@bookings_bp.route("/marshalportal/bookings/user/<string:user_id>", methods=["GET"])
@logged_in_required
@user_match_required
def get_user_bookings(user_id):
    # Find bookings by user_id
    user_bookings = bookings.find({"user_id": ObjectId(user_id)})

    # Create list to store session details
    bookings_list = []
    for booking in user_bookings:
        booking["_id"] = str(booking["_id"])
        booking["post_id"] = str(booking["post_id"])
        booking["session_id"] = str(booking["session_id"])
        booking["user_id"] = str(booking["user_id"])
        bookings_list.append(booking)

    return make_response(jsonify({"bookings": bookings_list}), 200)

