from bson import ObjectId
from flask import Blueprint, jsonify, make_response, request
from decorators import  logged_in_required
import globals


# Creates posts blueprint
posts_bp = Blueprint("posts_bp", __name__)


# Database variables
sectors = globals.db.sectors
posts = globals.db.posts


# Provides details of a single post
@posts_bp.route("/marshalportal/posts/<string:post_id>", methods=["GET"])
@logged_in_required
def show_one_post(post_id):
    # Check that the provided post_id is valid
    if not globals.is_valid_objectid(post_id):
        return make_response(jsonify({"error":"Invalid Post ID format!"}), 404)
    
    # Attempt to find post with the post_id provided
    post = posts.find_one({"_id": ObjectId(post_id)})
    if post is not None:
        post["_id"] = str(post["_id"])
        post["sector_id"] = str(post["sector_id"])
        return make_response(jsonify(post), 200)
    else:
        return make_response(jsonify({"error":"Invalid Post ID!"}), 404)


# Provides context for marshal post
@posts_bp.route("/marshalportal/posts/<string:post_id>/context", methods=["GET"])
#@logged_in_required
def show_post_context(post_id):
    # Maximum sequence value around circuit
    MAX_SEQUENCE = 267

    # Check that the provided post_id is valid
    if not globals.is_valid_objectid(post_id):
        return make_response(jsonify({"error":"Invalid Post ID format!"}), 404)
    
    # Get the current post
    current_post = posts.find_one({"_id": ObjectId(post_id)})
    if current_post is None:
        return make_response(jsonify({"error": "Invalid Post ID!"}), 404)
    
    # Get sequence number of the current post
    current_sequence = current_post.get("post_sequence")

    # Get sequence numbers of 2 previous, current, and next posts
    # Two posts before current
    if current_sequence - 2 < 1:
        seq_1 = MAX_SEQUENCE + (current_sequence - 2)
    else:
        seq_1 = current_sequence - 2

    # One posts before current
    if current_sequence - 1 < 1:
        seq_2 = MAX_SEQUENCE
    else:
        seq_2 = current_sequence - 1

    # Current post
    seq_3 = current_sequence

    # One post after current
    if current_sequence + 1 > MAX_SEQUENCE:
        seq_4 = 1
    else:
        seq_4 = current_sequence + 1

    # Target sequence numbers of the posts
    target_sequences = [seq_1, seq_2, seq_3, seq_4]

    # List for names of posts
    post_names = []

    # Loop through to find posts corresponding to target sequence
    for sequence in target_sequences:
        post = posts.find_one({"post_sequence": sequence})
        if post is None:
            post_names.append(None)
        else:
            post_names.append(post.get("name"))

    # Return contextual values
    return make_response(jsonify({"context": post_names}), 200)

# Provides a list of all posts
@posts_bp.route("/marshalportal/posts", methods=["GET"])
@logged_in_required
def show_posts():
    # Attempt to find posts
    posts_list = []
    for post in posts.find():
        post["_id"] = str(post["_id"])
        post["sector_id"] = str(post["sector_id"])
        posts_list.append(post)
    
    return make_response(jsonify({"posts": posts_list}), 200)

# Provides a list of all posts for a specific sector
@posts_bp.route("/marshalportal/sectors/<string:sector_id>/posts", methods=["GET"])
@logged_in_required
def show_posts_for_sector(sector_id):
    # Check that the provided sector_id is valid
    if not globals.is_valid_objectid(sector_id):
        return make_response(jsonify({"error":"Invalid Sector ID format!"}), 404)
    
    # Attempt to find posts for the given sector_id
    posts_list = []
    for post in posts.find({"sector_id": ObjectId(sector_id)}):
        post["_id"] = str(post["_id"])
        post["sector_id"] = str(post["sector_id"])
        posts_list.append(post)
    
    return make_response(jsonify({"posts": posts_list}), 200)


# Provides sector details for a given post
@posts_bp.route("/marshalportal/posts/<string:post_id>/sector", methods=["GET"])
@logged_in_required
def show_sector_from_post(post_id):
    # Check that the provided post_id is valid
    if not globals.is_valid_objectid(post_id):
        return make_response(jsonify({"error": "Invalid Post ID format!"}), 404)

    # Attempt to find post for the given post_id
    post = posts.find_one({"_id": ObjectId(post_id)})
    if post is None:
        return make_response(jsonify({"error":"Invalid Post ID!"}), 404)

    # Get sector_id from post
    sector_id = post.get("sector_id")
    if not sector_id:
        return make_response(jsonify({"error": "Missing Sector ID!"}), 404)

    # Attempt to find sector with the sector_id provided
    sector = sectors.find_one({"_id": ObjectId(sector_id)})
    if sector is not None:
        sector["_id"] = str(sector["_id"])
        return make_response(jsonify(sector), 200)
    else:
        return make_response(jsonify({"error":"Sector Not Found!"}), 404)

