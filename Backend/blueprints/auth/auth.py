from bson import ObjectId
from flask import Blueprint, jsonify, make_response, request
from decorators import logged_in_required
import bcrypt
import datetime
import jwt
import globals


# Creates auth blueprint
auth_bp = Blueprint("auth_bp", __name__)


# Database variables
blacklist = globals.db.blacklist
users = globals.db.users


# Set reference date constant
REFERENCE_DATE = datetime.date(2025, 8, 17)


# Allows a user to login checking the email and password provided 
@auth_bp.route("/marshalportal/login", methods=["GET"])
def login():
    # Gets basic auth credentials from request
    auth = request.authorization

    # Checks that required fields are filled in
    if not auth or not auth.username or not auth.password:
        return make_response(jsonify({"message": "Credentials required!"}), 401)

    # Checks user with the email provided exists as well as password supplied
    user = users.find_one({"email":auth.username})
    if user and bcrypt.checkpw(auth.password.encode("utf-8"), user["password"].encode("utf-8")):
        # Creates jwt token
        token = jwt.encode({
                    "user_id":str(user["_id"]),
                    "email":auth.username,
                    "admin":user["admin"],
                    "exp":datetime.datetime.now(datetime.UTC) + datetime.timedelta(minutes=120)
                }, globals.secret_key, algorithm="HS256")
        return make_response(jsonify({"token":token}), 200)
    else:
        return make_response(jsonify({"message": "Invalid email or password!"}), 401)


# Logs out a user and add the token generated for the session to the blacklist
@auth_bp.route("/marshalportal/logout", methods=["GET"])
@logged_in_required
def logout():
    token = request.headers["x-access-token"]
    blacklist.insert_one({"token":token})
    return make_response(jsonify({"message":"Logout successful"}), 200)


# Allows a user to be registered when all required fields are complete in the request
@auth_bp.route("/marshalportal/register", methods=["POST"])
def register():
    # Get admin status
    admin = request.form.get("admin", "false").lower() == "true"

    # Required fields for all users
    base_required_fields = ["forename", "surname", "email", "password"]

    # Additional fields required for non-admins
    extra_required_fields = [
        "date_of_birth",
        "mobile",
        "emergency_forename",
        "emergency_surname",
        "emergency_mobile"
    ]

    # Set required fields based on admin status
    if admin:
        required_fields = base_required_fields
    else:
        required_fields = base_required_fields + extra_required_fields

    # Check for any missing fields
    missing_fields = [field for field in required_fields if field not in request.form]
    if missing_fields:
        return make_response(jsonify({"error":"Missing Form Data!"}), 400)
    
    # Extract user details from request
    forename = request.form["forename"]
    surname = request.form["surname"]
    email = request.form["email"]
    password = request.form["password"]

    # Check for duplicate email
    if users.find_one({"email": email}):
        return make_response(jsonify({"error": "Email Already Exists!"}), 400)
    
    # Hash the password
    hashed_password = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    # Create user object
    new_user = {
        "_id": ObjectId(),
        "forename": forename,
        "surname": surname,
        "email": email,
        "password": hashed_password,
        "admin": admin
    }

    if not admin:
        # Extract the extra user fields for non admins
        dob = request.form["date_of_birth"]
        mobile = request.form["mobile"]
        emergency_contact = {
            "emergency_forename": request.form["emergency_forename"],
            "emergency_surname": request.form["emergency_surname"],
            "emergency_mobile": request.form["emergency_mobile"]
        }

        # Validate date of birth
        try:
            dob_date = datetime.datetime.strptime(dob, "%Y-%m-%d").date()
        except ValueError:
            return make_response(jsonify({"error": "Invalid date format. Use YYYY-MM-DD!"}), 400)

        # Calculate age of user
        age = (REFERENCE_DATE - dob_date).days // 365

        # Reject if user is under 16
        if age < 16:
            return make_response(jsonify({"error": "User must be at least 16 years old as of 2025-08-17!"}), 400)

        # Update user with extra user fields
        new_user.update({
            "date_of_birth": dob,
            "mobile": mobile,
            "emergency_contact": emergency_contact
        })

        # Add parental consent if user is under 18
        if age < 18:
            parent_forename = request.form.get("parent_forename", "").strip()
            parent_surname = request.form.get("parent_surname", "").strip()

            # Check parental consent has been given
            if not parent_forename or not parent_surname:
                return make_response(jsonify({"error": "Parental consent required for users under 18!"}), 400)

            new_user["parental_consent"] = {
                "parent_forename":parent_forename,
                "parent_surname": parent_surname
            }


    # Register new user 
    new_user_id = users.insert_one(new_user).inserted_id
    new_user_link = "http://localhost:4999/marshalportal/users/" + str(new_user_id) 
    return make_response(jsonify({"url":new_user_link}), 201)