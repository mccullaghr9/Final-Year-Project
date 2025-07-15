from datetime import date, timedelta
from faker import Faker
import json
import random


# Start values for generating users
users = []
fake = Faker('en_GB')
id = 0


# Referance date of the start of the event
REFERENCE_DATE = date(2025, 8, 17)


# Age constants
MIN_AGE = 16
MAX_AGE = 100


# Method to generate a valid date of birth
def random_birthdate():
    latest = REFERENCE_DATE - timedelta(days=365 * MIN_AGE)
    earliest = REFERENCE_DATE - timedelta(days=365 * MAX_AGE)
    return fake.date_between(start_date=earliest, end_date=latest)


# Method to generate a UK phone number
def generate_uk_mobile():
    return '07' + ''.join(str(random.randint(0, 9)) for _ in range(9))


# Generate 600 users
for _ in range(600):
    # Increment ID
    id = id + 1

    # Generate new name
    forename = fake.first_name()
    surname = fake.last_name()

    # Generate a new email
    company_email = fake.company_email()
    domain = company_email.split("@")[1]
    email = f"{forename.lower()}_{surname.lower()}{id}@{domain}"

    # Generate password
    password = fake.password()

    # Generate dob
    dob = random_birthdate()

    # Default user 
    user = {
        "id": id,
        "forename": forename,
        "surname": surname,
        "email": email,
        "password": password,
        "admin": False,
        "date_of_birth": dob.isoformat(),
        "mobile": generate_uk_mobile(),
        "emergency_contact": {
            "emergency_forename": fake.first_name(),
            "emergency_surname": surname,
            "emergency_mobile": generate_uk_mobile() 
        }
    }

    # Get age of user
    age = (REFERENCE_DATE - dob).days // 365

    # Add parental consent for users between 16 and 18
    if age < 18:
        user["parental_consent"] = {
            "parent_forename": fake.first_name(),
            "parent_surname": surname
        }

    # Adds user to the array
    users.append(user)

# Add admin user
users.append({
    "id": 601,
    "forename": "Administrator",
    "surname": "User",
    "email": "admin@marshalportal.com",
    "password": "Password123!",
    "admin": True,
})


# Save the user details to a JSON file
fout = open("users.json", "w")
fout.write(json.dumps(users))
fout.close()