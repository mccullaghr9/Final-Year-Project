from datetime import date, timedelta
from faker import Faker
import json
import random


# Start values for generating users
bookings = []
fake = Faker('en_GB')
id = 0


# Referance date of the start of the event
REFERENCE_DATE = date(2025, 8, 17)


# Constants
NUM_BOOKINGS = 4000
MAX_USER_ID = 600
MAX_SESSION_ID = 20
MAX_POST_ID = 267


# Method to generate a booking date within 3 months prior to the event
def random_booking_date():
    earliest_date = REFERENCE_DATE - timedelta(days=90)
    return fake.date_between(start_date=earliest_date, end_date=REFERENCE_DATE - timedelta(days=1))


# Track ID combinations to prevent duplicates
used_pairs = set()


# Generate 4000 bookings
while len(bookings) < NUM_BOOKINGS:
    # Increment the ID
    id = id + 1

    # Generate random IDs
    user_id = random.randint(1, MAX_USER_ID)
    session_id = random.randint(1, MAX_SESSION_ID)

    # Checks if user is already booked onto the session
    if (user_id, session_id) in used_pairs:
        continue

    # Adds new pair of IDs to set
    used_pairs.add((user_id, session_id))

    # Randomly choose status (90% booked, 10% checked-in)
    status = "checked-in" if random.random() < 0.1 else "booked"

    booking = {
        "id": id,
        "user_id": user_id,
        "session_id": session_id,
        "post_id": random.randint(1, MAX_POST_ID),
        "status": status,
        "booking_date": random_booking_date().isoformat()
    }

    # Adds booking to the array
    bookings.append(booking)


# Save the booking details to a JSON file
fout = open("bookings.json", "w")
fout.write(json.dumps(bookings))
fout.close()