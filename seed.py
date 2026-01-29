import requests
# Use 127.0.0.1 if running on your computer
# If testing from your phone later, you would use your IP
BASE_URL = "http://127.0.0.1:5000"

def create_test_user():
    #This matches the "Signup" requirements in the Job Description 
    user_data = {
        "name": "Engineering Student",
        "email": "test@example.com",
        "password": "password123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/signup", json=user_data)
        if response.status_code == 201:
            print("Success: Test user created!")
            print("Email: test@example.com | Password: password123")
        else:
            print(f" Failed: {response.json()}")
    except Exception as e:
        print(f"Error: Could not connect to the server. Is app.py running? \n{e}")

if __name__ == "__main__":
    create_test_user()