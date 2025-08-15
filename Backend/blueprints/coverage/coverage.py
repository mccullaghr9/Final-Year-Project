from bson import ObjectId
from flask import Blueprint, jsonify, make_response, request
from decorators import logged_in_required, admin_required
import globals


# Creates auth blueprint
coverage_bp = Blueprint("coverage_bp", __name__)


# Database variables
sessions = globals.db.sessions
bookings = globals.db.bookings
posts = globals.db.posts


# Provides a report of expected coverage for a specified session
@coverage_bp.route("/marshalportal/coverage/<string:session_id>", methods=["GET"])
@logged_in_required
def get_session_coverage(session_id):
    # Validate session_id format
    if not globals.is_valid_objectid(session_id):
        return make_response(jsonify({"error": "Invalid session ID format!"}), 404)

    # Convert string session_id to ObjectId
    session_obj_id = ObjectId(session_id)

    # Check session exists
    if not sessions.find_one({"_id": session_obj_id}):
        return make_response(jsonify({"error": "Session not found!"}), 404)

    pipeline = [
        # Start from posts collection - get all posts
        {
            "$lookup": {
                "from": "bookings",
                "let": { "postId": "$_id" },
                "pipeline": [
                    { "$match": { 
                        "$expr": { 
                            "$and": [
                                { "$eq": ["$post_id", "$$postId"] },
                                { "$eq": ["$session_id", session_obj_id] }
                            ]
                        }
                    }}
                ],
                "as": "bookings_for_session"
            }
        },
        # Count bookings per post (length of bookings_for_session array)
        {
            "$addFields": {
                "booked": { "$size": "$bookings_for_session" }
            }
        },
        # Group posts by sector
        {
            "$group": {
                "_id": "$sector_id",
                "posts": {
                    "$push": {
                        "post_id": "$_id",
                        "post_name": "$name",
                        "booked": "$booked",
                        "required": "$required_volunteers"
                    }
                },
                "booked": { "$sum": "$booked" },
                "required": { "$sum": "$required_volunteers" }
            }
        }
    ]

    result = list(posts.aggregate(pipeline))

    # Convert ObjectId fields to strings
    for sector in result:
        sector["_id"] = str(sector["_id"])
        for post in sector.get("posts", []):
            post["post_id"] = str(post["post_id"])

    return make_response(jsonify(result), 200)


# Provides a report of checked in coverage for a specified session
@coverage_bp.route("/marshalportal/coverage/checkedin/<string:session_id>", methods=["GET"])
@logged_in_required
@admin_required
def get_checkedin_coverage(session_id):
    # Validate session_id format
    if not globals.is_valid_objectid(session_id):
        return make_response(jsonify({"error": "Invalid session ID format!"}), 404)

    # Convert string session_id to ObjectId
    session_obj_id = ObjectId(session_id)

    # Check session exists
    if not sessions.find_one({"_id": session_obj_id}):
        return make_response(jsonify({"error": "Session not found!"}), 404)

    pipeline = [
        {
            "$lookup": {
                "from": "bookings",
                "let": { "postId": "$_id" },
                "pipeline": [
                    { "$match": { 
                        "$expr": { 
                            "$and": [
                                { "$eq": ["$post_id", "$$postId"] },
                                { "$eq": ["$session_id", session_obj_id] },
                                { "$eq": ["$status", "checked-in"] }
                            ]
                        }
                    }}
                ],
                "as": "checkedin_bookings"
            }
        },
        {
            "$addFields": {
                "checkedin": { "$size": "$checkedin_bookings" }
            }
        },
        {
            "$group": {
                "_id": "$sector_id",
                "posts": {
                    "$push": {
                        "post_id": "$_id",
                        "post_name": "$name",
                        "checkedin": "$checkedin",
                        "required": "$required_volunteers"
                    }
                },
                "checkedin": { "$sum": "$checkedin" },
                "required": { "$sum": "$required_volunteers" }
            }
        }
    ]

    result = list(posts.aggregate(pipeline))

    # Convert ObjectId fields to strings
    for sector in result:
        sector["_id"] = str(sector["_id"])
        for post in sector.get("posts", []):
            post["post_id"] = str(post["post_id"])

    return make_response(jsonify(result), 200)