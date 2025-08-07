from bson import ObjectId
from datetime import date, datetime
from flask import Blueprint, jsonify, make_response, request
from decorators import admin_required, logged_in_required
import globals


# Create sessions blueprint
sessions_bp = Blueprint("sessions_bp", __name__)


# Database variable
sessions = globals.db.sessions
bookings = globals.db.bookings


# Allows an admin to create a new session
@sessions_bp.route("/marshalportal/sessions", methods=["POST"])
@logged_in_required
@admin_required
def add_session():
    # Required fields for session creation
    required_fields = ["type", "date", "start_time", "end_time"]

    # Check for missing fields
    missing_fields = [field for field in required_fields if field not in request.form]
    if missing_fields:
        return make_response(jsonify({"error": "Missing Form Data!"}), 400)

    # Extract and normalize session type
    session_type_input = request.form["type"].strip().lower()
    valid_types = {
        "qualifying": "Qualifying",
        "race": "Race",
        "contingency": "Contingency"
    }

    # Check if session type is valid
    if session_type_input not in valid_types:
        return make_response(jsonify({"error": "Invalid session type! Must be Qualifying, Race, or Contingency."}), 400)

    session_type = valid_types[session_type_input]

    # Extract form data
    session_date = request.form["date"]
    start_time_str = request.form["start_time"]
    end_time_str = request.form["end_time"]

    # Parse and validate date and time
    try:
        date_obj = datetime.strptime(session_date, "%Y-%m-%d").date()

        # Check that the date is in the future
        if date_obj <= date.today():
            return make_response(jsonify({"error": "Session date must be after today!"}), 400)

        start_time_obj = datetime.strptime(start_time_str, "%H%M").time()
        end_time_obj = datetime.strptime(end_time_str, "%H%M").time()
    except ValueError:
        return make_response(jsonify({"error": "Invalid date or time format!"}), 400)

    # Combine date and time into full datetime objects
    start_datetime = datetime.combine(date_obj, start_time_obj)
    end_datetime = datetime.combine(date_obj, end_time_obj)

    # Validate that end is after start
    if end_datetime <= start_datetime:
        return make_response(jsonify({"error": "End time must be after start time!"}), 400)

    # Create session object
    new_session = {
        "type": session_type,
        "start_time": start_datetime,
        "end_time": end_datetime
    }

    # Insert into database
    session_id = sessions.insert_one(new_session).inserted_id
    session_link = f"http://localhost:4999/marshalportal/sessions/{session_id}"
    return make_response(jsonify({"url": session_link}), 201)


# Allows an admin user to delete a session based on the session_id provided
@sessions_bp.route("/marshalportal/sessions/<string:session_id>", methods=["DELETE"])
@logged_in_required
@admin_required
def delete_session(session_id):
    # Check that the provided session_id is valid
    if not globals.is_valid_objectid(session_id):
        return make_response(jsonify({"error": "Invalid session ID format!"}), 404)
    
    # Attempt to delete the session from the collection
    result = sessions.delete_one({"_id": ObjectId(session_id)})

    # Check if a session was deleted
    if result.deleted_count == 1:
        # Delete all bookings related to this session
        bookings.delete_many({"session_id": ObjectId(session_id)})
        return make_response(jsonify({}), 204)
    else:
        return make_response(jsonify({"error": "Invalid session ID!"}), 404)


# Allows an admin to edit session times based on the session_id provided
@sessions_bp.route("/marshalportal/sessions/<string:session_id>", methods=["PUT"])
@logged_in_required
@admin_required
def edit_session(session_id):
    # Check that the provided session_id is valid
    if not globals.is_valid_objectid(session_id):
        return make_response(jsonify({"error": "Invalid session ID format!"}), 404)
    
    # Attempt to find session with the session_id provided
    session = sessions.find_one({"_id": ObjectId(session_id)})

    # Check if session exists
    if session is None:
        return make_response(jsonify({"error": "Invalid session ID!"}), 404)

    # Get existing session date
    session_date = session["start_time"].date()

    # Check that the date is in the future
    if session_date <= datetime.today().date():
        return make_response(jsonify({"error": "Cannot edit past or current sessions!"}), 400)

    # Get original times from session
    original_start = session["start_time"]
    original_end = session["end_time"]

    # Extract time values from form
    start_time_str = request.form.get("start_time")
    end_time_str = request.form.get("end_time")

    # If neither field is updated
    if not start_time_str and not end_time_str:
        return make_response(jsonify({"error": "No time changes provided!"}), 400)

    # Parse and validate date and time
    try:
        # Determine new start_time
        if start_time_str:
            new_start_time = datetime.combine(session_date, datetime.strptime(start_time_str, "%H%M").time())
        else:
            new_start_time = original_start
        
        # Determine new end_time
        if end_time_str:
            new_end_time = datetime.combine(session_date, datetime.strptime(end_time_str, "%H%M").time())
        else:
            new_end_time = original_end

        # Ensure end is after start
        if new_end_time <= new_start_time:
            return make_response(jsonify({"error": "End time must be after start time!"}), 400)

    except ValueError:
        return make_response(jsonify({"error": "Invalid time format. Use HHMM!"}), 400)

    # Prepare update dictionary
    update_data = {
        "start_time": new_start_time,
        "end_time": new_end_time
    }

    # Update the session
    sessions.update_one({"_id": ObjectId(session_id)}, {"$set": update_data})

    # Return updated session URL
    updated_session_link = "http://localhost:4999/marshalportal/sessions/" + session_id
    return make_response(jsonify({"url": updated_session_link}), 201)


# Provides a list of all sessions
@sessions_bp.route("/marshalportal/sessions", methods=["GET"])
@logged_in_required
def show_all_sessions():
    # Create list to store session details
    sessions_list = []

    # Find all sessions
    for session in sessions.find():
        session["_id"] = str(session["_id"])
        session["start_time"] = session["start_time"].isoformat()
        session["end_time"] = session["end_time"].isoformat()
        sessions_list.append(session)

    return make_response(jsonify({"sessions": sessions_list}), 200)


# Provides details of a single session
@sessions_bp.route("/marshalportal/sessions/<string:session_id>", methods=["GET"])
@logged_in_required
def show_one_session(session_id):
    # Check that the provided session_id is valid
    if not globals.is_valid_objectid(session_id):
        return make_response(jsonify({"error":"Invalid Session ID format!"}), 404)
    
    # Attempt to find session with the session_id provided
    session = sessions.find_one({"_id": ObjectId(session_id)})
    if session is not None:
        session["_id"] = str(session["_id"])
        session["start_time"] = session["start_time"].isoformat()
        session["end_time"] = session["end_time"].isoformat()
        return make_response(jsonify(session), 200)
    else:
        return make_response(jsonify({"error":"Invalid Session ID!"}), 404)