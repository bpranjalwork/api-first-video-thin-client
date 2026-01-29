from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
import bcrypt
import jwt
import datetime
import os
import logging
from dotenv import load_dotenv

# 1. Setup and Configurations
load_dotenv()
app = Flask(__name__)
CORS(app) 

# Basic Logging
logging.basicConfig(level=logging.INFO)

@app.before_request
def log_request_info():
    app.logger.info(f"Request: {request.method} {request.path} from {request.remote_addr}")

# 2. Database Connection
client = MongoClient(os.getenv("MONGO_URI"))
db = client.get_database()
users_collection = db.users
JWT_SECRET = os.getenv("JWT_SECRET")

# 3. Authentication: Signup
@app.route('/auth/signup', methods=['POST'])
def signup():
    try:
        data = request.json
        if not all(k in data for k in ("name", "email", "password")):
            return jsonify({"error": "Missing name, email, or password"}), 400

        if users_collection.find_one({"email": data['email']}):
            return jsonify({"error": "Email already registered"}), 400

        hashed_pw = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt())
        
        user_data = {
            "name": data['name'],
            "email": data['email'],
            "password_hash": hashed_pw,
            "created_at": datetime.datetime.utcnow()
        }
        users_collection.insert_one(user_data)
        return jsonify({"message": "User created successfully"}), 201
    except Exception as e:
        app.logger.error(f"Signup error: {e}")
        return jsonify({"error": "Internal server error"}), 500

# 4. Authentication: Login
@app.route('/auth/login', methods=['POST'])
def login():
    data = request.json
    user = users_collection.find_one({"email": data['email']})
    
    if user and bcrypt.checkpw(data['password'].encode('utf-8'), user['password_hash']):
        token = jwt.encode({
            'email': user['email'],
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, JWT_SECRET, algorithm="HS256")
        
        return jsonify({
            "token": token, 
            "user": {
                "name": user['name'], 
                "email": user['email']
            }
        })
    return jsonify({"error": "Invalid credentials"}), 401

# 5. Dashboard Data
@app.route('/dashboard', methods=['GET'])
def get_dashboard():
    videos = [
        {
            "id": "1", 
            "title": "How Startups Fail", 
            "desc": "Real lessons from YC", 
            "thumb": "https://img.youtube.com/vi/aqz-KE-bpKQ/0.jpg"
        },
        {
            "id": "2", 
            "title": "AI First Apps", 
            "desc": "Building the future", 
            "thumb": "https://img.youtube.com/vi/jNQXAC9IVRw/0.jpg"
        }
    ]
    for v in videos:
        v["stream_url"] = f"http://127.0.0.1:5000/video/{v['id']}/stream"
    return jsonify(videos)

# 6. Masked Video Stream
@app.route('/video/<video_id>/stream')
def stream_video(video_id):
    video_map = {
        "1": "aqz-KE-bpKQ", 
        "2": "jNQXAC9IVRw"
    }
    yt_id = video_map.get(video_id, "aqz-KE-bpKQ")
    youtube_embed_url = f"https://www.youtube.com/embed/{yt_id}?autoplay=1"
    
    return f'''
        <html>
            <body style="margin:0; background-color:black; display:flex; align-items:center; justify-content:center;">
                <iframe 
                    width="100%" height="100%" 
                    src="{youtube_embed_url}" 
                    frameborder="0" allow="autoplay; encrypted-media" allowfullscreen>
                </iframe>
            </body>
        </html>
    '''

if __name__ == '__main__':
    app.run(debug=True, port=5000)