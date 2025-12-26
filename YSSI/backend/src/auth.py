import os
from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Request, HTTPException, status
from fastapi.responses import RedirectResponse, JSONResponse
import httpx
from jose import jwt, JWTError
import motor.motor_asyncio
from dotenv import load_dotenv
from fastapi import Depends
from fastapi.security import HTTPBearer
import logging

current_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
env_path = os.path.join(current_dir, '.env')
load_dotenv(env_path)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI", "http://localhost:8000/auth/google/callback")

SECRET_KEY = os.getenv("JWT_SECRET", "supersecret")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 24 * 60

FRONTEND_ORIGIN = os.getenv("FRONTEND_URL", "http://localhost:5173")
MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
MONGO_DB = os.getenv("MONGO_DB", "admin")
mongo_client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI)
db = mongo_client[MONGO_DB]
users_collection = db["Users"]

router = APIRouter()
security = HTTPBearer()


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


async def verify_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None


async def get_current_user(token: str = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        payload = await verify_token(token.credentials)
        if payload is None:
            raise credentials_exception
        
        email = payload.get("sub")
        if email is None:
            raise credentials_exception
            
        user = await users_collection.find_one({"email": email})
        if user is None:
            raise credentials_exception
            
        return user
    except Exception:
        raise credentials_exception


async def get_user_info_from_google(access_token: str):
    async with httpx.AsyncClient() as client:
        r = await client.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {access_token}"}
        )
        r.raise_for_status()
        return r.json()


@router.get("/auth/google")
async def login_with_google():
    logger.info("Initiating Google OAuth login flow.")
    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        logger.error("Google OAuth not configured. Missing CLIENT_ID or CLIENT_SECRET.")
        raise HTTPException(status_code=501, detail="Google OAuth not configured")
    google_auth_url = (
        "https://accounts.google.com/o/oauth2/v2/auth"
        "?response_type=code"
        f"&client_id={GOOGLE_CLIENT_ID}"
        f"&redirect_uri={GOOGLE_REDIRECT_URI}"
        "&scope=openid%20email%20profile"
        "&access_type=offline"
        "&prompt=select_account"
    )
    logger.info("Redirecting to Google OAuth URL: %s", google_auth_url)
    return RedirectResponse(google_auth_url)


@router.get("/auth/google/callback")
async def google_callback(request: Request):
    logger.info("Received Google OAuth callback.")
    code = request.query_params.get("code")
    if not code:
        logger.error("Missing code in Google callback.")
        raise HTTPException(status_code=400, detail="Missing code in Google callback")

    token_url = "https://oauth2.googleapis.com/token"
    data = {
        "code": code,
        "client_id": GOOGLE_CLIENT_ID,
        "client_secret": GOOGLE_CLIENT_SECRET,
        "redirect_uri": GOOGLE_REDIRECT_URI,
        "grant_type": "authorization_code",
    }

    logger.info("Exchanging code for tokens at: %s", token_url)
    async with httpx.AsyncClient() as client:
        token_resp = await client.post(token_url, data=data, timeout=10.0)
        if token_resp.status_code != 200:
            logger.error("Failed to exchange code for tokens. Status: %s, Response: %s", token_resp.status_code, token_resp.text)
            token_resp.raise_for_status()
        tokens = token_resp.json()

    access_token = tokens.get("access_token")
    if not access_token:
        logger.error("No access token returned by Google.")
        raise HTTPException(status_code=400, detail="No access token returned by Google")

    logger.info("Retrieved access token. Fetching user info.")
    user_info = await get_user_info_from_google(access_token)
    logger.info("User info retrieved: %s", user_info)

    user_doc = {
        "google_sub": user_info.get("sub"),
        "email": user_info.get("email"),
        "name": user_info.get("name"),
        "picture": user_info.get("picture"),
        "last_login": datetime.utcnow(),
        "registered_events": [],
        "events_count": 0,
    }
    logger.info("Upserting user into MongoDB: %s", user_doc)
    await users_collection.update_one(
        {"google_sub": user_info.get("sub")},
        {
            "$set": {
                "google_sub": user_info.get("sub"),
                "email": user_info.get("email"),
                "name": user_info.get("name"),
                "picture": user_info.get("picture"),
                "last_login": datetime.utcnow(),
            },
            "$setOnInsert": {
                "registered_events": [],
                "events_count": 0,
            }
        },
        upsert=True,
    )

    payload = {
        "sub": user_info.get("email"),
        "name": user_info.get("name"),
        "picture": user_info.get("picture"),
    }
    app_token = create_access_token(payload, expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    logger.info("Generated JWT token for user.")

    redirect_url = f"{FRONTEND_ORIGIN.rstrip('/')}/main#token={app_token}"
    logger.info("Redirecting to frontend: %s", redirect_url)
    return RedirectResponse(redirect_url)


@router.get("/auth/me")
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    if "_id" in current_user:
        del current_user["_id"]
    
    return {
        "email": current_user.get("email"),
        "name": current_user.get("name"),
        "picture": current_user.get("picture"),
        "google_sub": current_user.get("google_sub"),
        "last_login": current_user.get("last_login")
    }


@router.get("/auth/verify")
async def verify_token_endpoint(token: str = Depends(security)):
    payload = await verify_token(token.credentials)
    if payload is None:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    return {"valid": True, "email": payload.get("sub")}