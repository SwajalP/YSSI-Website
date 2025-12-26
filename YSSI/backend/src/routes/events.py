from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from src.schemas.events import EventCreate, EventUpdate, EventOut
from src.schemas.embeddings import SemanticSearchQuery, SemanticSearchResult
from src.models import get_database
from src.controllers.events_controller import EventsController
from src.controllers.nlp_controller import NLPController

router = APIRouter(prefix="/events", tags=["events"])


def get_events_controller(db = Depends(get_database)) -> EventsController:
    return EventsController(db)

def get_nlp_controller(db = Depends(get_database)) -> NLPController:
    return NLPController(db)



@router.post("", response_model=EventOut, status_code=201)
async def create_event(
    payload: EventCreate, 
    controller: EventsController = Depends(get_events_controller)
):
    return await controller.create_event(payload)



@router.get("/{event_id}", response_model=EventOut)
async def get_event(
    event_id: str, 
    controller: EventsController = Depends(get_events_controller)
):
    return await controller.get_event(event_id)


@router.get("", response_model=List[EventOut])
async def list_events(
    controller: EventsController = Depends(get_events_controller),
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=100),
    q: Optional[str] = Query(None, description="search in title and description"),
    tag: Optional[str] = Query(None, description="filter by one tag"),
    upcoming: Optional[bool] = Query(None, description="only events with date >= today"),
    sort_by: str = Query("date", pattern="^(date|title|spots)$"),
    order: str = Query("asc", pattern="^(asc|desc)$"),
):
    return await controller.list_events(
        page=page,
        page_size=page_size,
        q=q,
        tag=tag,
        upcoming=upcoming,
        sort_by=sort_by,
        order=order,
    )


@router.get("/meta/count")
async def count_events(
    controller: EventsController = Depends(get_events_controller),
    q: Optional[str] = None,
    tag: Optional[str] = None,
    upcoming: Optional[bool] = None,
):
    return await controller.count_events(q=q, tag=tag, upcoming=upcoming)




@router.patch("/{event_id}", response_model=EventOut)
async def update_event(
    event_id: str, 
    payload: EventUpdate, 
    controller: EventsController = Depends(get_events_controller)
):
    return await controller.update_event(event_id, payload)




@router.delete("/{event_id}", status_code=204)
async def delete_event(
    event_id: str, 
    controller: EventsController = Depends(get_events_controller)
):
    await controller.delete_event(event_id)


@router.post("/{event_id}/process-tags", response_model=EventOut)
async def process_event_tags(
    event_id: str,
    nlp_controller: NLPController = Depends(get_nlp_controller)
):
    return await nlp_controller.process_event_tags(event_id)


@router.get("/search/semantic")
async def semantic_search_events(
    query: str = Query(..., min_length=1, description="Search query"),
    limit: int = Query(5, ge=1, le=20, description="Number of results"),
    nlp_controller: NLPController = Depends(get_nlp_controller)
):
    return await nlp_controller.semantic_search(query, limit)


@router.get("/{event_id}/embeddings")
async def get_event_embeddings(
    event_id: str,
    nlp_controller: NLPController = Depends(get_nlp_controller)
):
    return await nlp_controller.get_event_embeddings(event_id)
