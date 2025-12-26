from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from contextlib import asynccontextmanager
import sys
import os
from dotenv import load_dotenv
from src.models import connect_to_mongo, close_mongo_connection
from src.routes.events import router as events_router
from src.routes.users import router as users_router
from src.routes.availability import router as availability_router

load_dotenv()

# Add current directory to path for imports
current_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(current_dir, 'src'))

# Import auth router with error handling
try:
    from src.auth import router as auth_router
except ImportError as e:
    print(f"Import error: {e}")
    from fastapi import APIRouter
    auth_router = APIRouter()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_to_mongo()
    yield
    # Shutdown
    await close_mongo_connection()

app = FastAPI(lifespan=lifespan)

# CORS
origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
    "*"  # Allow all origins for development
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(events_router, prefix="/api")
app.include_router(users_router, prefix="/api")
app.include_router(auth_router)
app.include_router(availability_router)

# OAuth2 (placeholder, not a real implementation)
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/token")

class User(BaseModel):
    username: str

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/protected")
def protected_route(token: str = Depends(oauth2_scheme)):
    # In a real app, validate the token and return user info
    if token != "fake-token":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    return {"message": "You are authenticated!"}

@app.get("/")
def root():
    return {"message": "Welcome to the FastAPI backend!"}
