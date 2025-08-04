from flask import Flask
from flask_cors import CORS
from blueprints.auth.auth import auth_bp
from blueprints.bookings.bookings import bookings_bp
from blueprints.coverage.coverage import coverage_bp
from blueprints.posts.posts import posts_bp
from blueprints.sectors.sectors import sectors_bp
from blueprints.sessions.sessions import sessions_bp
from blueprints.users.users import users_bp


# Creates flask applications and enables CORS
app = Flask(__name__)
CORS(app)


# Registers all the blueprints for the api
app.register_blueprint(auth_bp)
app.register_blueprint(bookings_bp)
app.register_blueprint(coverage_bp)
app.register_blueprint(posts_bp)
app.register_blueprint(sectors_bp)
app.register_blueprint(sessions_bp)
app.register_blueprint(users_bp)


# Application entry point  
if __name__ == "__main__":
    app.run( debug=True, port=4999, use_reloader=False )
