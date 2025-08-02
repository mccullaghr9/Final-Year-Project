from bson import ObjectId
from flask import Blueprint, jsonify, make_response, request
from decorators import  logged_in_required
import globals


# Creates sectors blueprint
sectors_bp = Blueprint("sectors_bp", __name__)


# Database variable
sectors = globals.db.sectors


# Provides a list of all sectors
@sectors_bp.route("/marshalportal/sectors", methods=["GET"])
@logged_in_required
def show_all_sectors():
    # Create list to store sector details
    sectors_list = []

    # Find all sectors
    for sector in sectors.find():
        sector["_id"] = str(sector["_id"])
        sectors_list.append(sector)

    return make_response(jsonify({"sectors": sectors_list}), 200)


# Provides details of a single sector
@sectors_bp.route("/marshalportal/sectors/<string:sector_id>", methods=["GET"])
@logged_in_required
def show_one_sector(sector_id):
    # Check that the provided sector_id is valid
    if not globals.is_valid_objectid(sector_id):
        return make_response(jsonify({"error":"Invalid Sector ID format!"}), 404)
    
    # Attempt to find sector with the sector_id provided
    sector = sectors.find_one({"_id": ObjectId(sector_id)})
    if sector is not None:
        sector["_id"] = str(sector["_id"])
        return make_response(jsonify(sector), 200)
    else:
        return make_response(jsonify({"error":"Invalid Sector ID!"}), 404)