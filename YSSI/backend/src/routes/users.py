# src/routes/users.py
from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from src.schemas.users import UserProfileCreate, UserProfileUpdate, UserProfileOut
from src.models import get_database
from src.controllers.users_controller import UsersController

router = APIRouter(prefix="/users", tags=["users"])


# Dependency to get users controller
def get_users_controller(db = Depends(get_database)) -> UsersController:
    return UsersController(db)




@router.get("/leaderboard", response_model=List[UserProfileOut])
async def get_leaderboard(
    controller: UsersController = Depends(get_users_controller),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
):
    return await controller.get_leaderboard(page=page, page_size=page_size)


@router.post("", response_model=UserProfileOut, status_code=201)
async def create_user(
    payload: UserProfileCreate, 
    controller: UsersController = Depends(get_users_controller)
):
    return await controller.create_user(payload)




@router.get("/{user_id}", response_model=UserProfileOut)
async def get_user(
    user_id: str, 
    controller: UsersController = Depends(get_users_controller)
):
    return await controller.get_user(user_id)




@router.get("", response_model=List[UserProfileOut])
async def list_users(
    controller: UsersController = Depends(get_users_controller),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    sort_by: str = Query("name", pattern="^(name|email|last_login)$"),
    order: str = Query("asc", pattern="^(asc|desc)$"),
):
    return await controller.list_users(
        page=page,
        page_size=page_size,
        sort_by=sort_by,
        order=order,
    )




@router.patch("/{user_id}", response_model=UserProfileOut)
async def update_user(
    user_id: str, 
    payload: UserProfileUpdate, 
    controller: UsersController = Depends(get_users_controller)
):
    return await controller.update_user(user_id, payload)




@router.delete("/{user_id}", status_code=204)
async def delete_user(
    user_id: str, 
    controller: UsersController = Depends(get_users_controller)
):
    await controller.delete_user(user_id)




@router.post("/{user_id}/register_event/{event_id}", response_model=UserProfileOut)
async def register_for_event(
    user_id: str,
    event_id: str,
    controller: UsersController = Depends(get_users_controller)
):
    return await controller.register_for_event(user_id, event_id)


@router.delete("/{user_id}/register_event/{event_id}", response_model=UserProfileOut)
async def unregister_from_event(
    user_id: str,
    event_id: str,
    controller: UsersController = Depends(get_users_controller)
):
    return await controller.unregister_from_event(user_id, event_id)




@router.post("/migrate_events_count")
async def migrate_events_count(
    controller: UsersController = Depends(get_users_controller)
):

    return await controller.migrate_events_count()
