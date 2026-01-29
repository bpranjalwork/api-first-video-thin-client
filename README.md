# API-First Video Thin-Client

## Project Overview

This is a full-stack video streaming application where the mobile app acts as a **Thin Client**, relying entirely on a **Flask** backend for data, security, and video logic. This architecture ensures that the frontend remains abstracted from business logic, which is centralized on the server.

## Key Features and Implementation

- **YouTube Abstraction**: To fulfill security requirements, I implemented a strategy where the mobile app never interacts with raw YouTube links. It requests a stream via a backend proxy, which serves a masked iframe.
- **JWT Authentication**: Secure user sessions are managed using **JSON Web Tokens**. Passwords are encrypted using **Bcrypt** before storage in MongoDB.
- **Thin Client Validation**: All video titles, descriptions, and thumbnail URLs are fetched dynamically from the API; no content is hardcoded in the React Native code.
- **Seed the Database**: Run python seed.py to populate the video metadata

## Tech Stack

- **Frontend**: React Native (Expo), Axios, SecureStore.
- **Backend**: Flask (Python), PyJWT, Bcrypt.
- **Database**: MongoDB.

## Bonus Features

- **Basic Logging**: Implemented server-side request logging to track API usage.
- **Token Expiry Handling**: The app detects expired tokens (401 errors) and handles session termination on the frontend.
- **Pagination-Ready**: The dashboard is structured to support scalable data loading.

## Testing Credentials

- **Email**: test@example.com
- **Password**: password123

## Setup Instructions

### Backend

1. Navigate to `/backend`
2. Run: `pip install -r requirements.txt`
3. Run: `python app.py`

### Frontend

1. Navigate to `/frontend`
2. Run: `npm install`
3. Run: `npx expo start`
