from typing import List, Dict, Any
from sentence_transformers import SentenceTransformer
from src.controllers.events_controller import EventsController
from src.schemas.events import EventOut
from fastapi import HTTPException
import logging

logger = logging.getLogger(__name__)

class NLPController:
    def __init__(self, db):
        self.db = db 
        self.events_controller = EventsController(db)
        self.model = SentenceTransformer("all-MiniLM-L6-v2")
        logger.info("NLP Controller initialized with sentence transformer model")
    
    def _generate_embeddings(self, texts: List[str]) -> List[List[float]]:
        try:
            embeddings = self.model.encode(texts)
            return [embedding.tolist() for embedding in embeddings]
        except Exception as e:
            logger.error(f"Error generating embeddings: {e}")
            return []
    
    async def process_event_tags(self, event_id: str) -> EventOut:
        try:
            event = await self.events_controller.get_event(event_id)
            tags = event.tags 
            
            if not tags:
                logger.info(f"No tags found for event {event_id}")
                return event

            embeddings = self._generate_embeddings(tags)
            
            if not embeddings:
                raise HTTPException(status_code=500, detail="Failed to generate embeddings")

            for tag, embedding in zip(tags, embeddings):
                await self.db.event_embeddings.insert_one({
                    "event_id": event_id,
                    "tag": tag,
                    "embedding": embedding,
                    "created_at": None
                })
            
            logger.info(f"Processed {len(tags)} tags for event {event_id}")
            return event
            
        except Exception as e:
            logger.error(f"Error processing event tags: {e}")
            raise HTTPException(status_code=500, detail=f"Failed to process tags: {str(e)}")
    
    async def semantic_search(self, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        try:
            query_embeddings = self._generate_embeddings([query])
            if not query_embeddings:
                return []
            
            query_embedding = query_embeddings[0]
            
            pipeline = [
                {
                    "$vectorSearch": {
                        "queryVector": query_embedding,
                        "path": "embedding",
                        "numCandidates": 100,
                        "limit": limit * 3,
                        "index": "tag_vector_index"
                    }
                },
                {
                    "$addFields": {
                        "event_object_id": {"$toObjectId": "$event_id"}
                    }
                },
                {
                    "$lookup": {
                        "from": "events",
                        "localField": "event_object_id", 
                        "foreignField": "_id",
                        "as": "event_data"
                    }
                },
                {
                    "$unwind": "$event_data"
                },
                {
                    "$group": {
                        "_id": "$event_id",
                        "event": {"$first": "$event_data"},
                        "matching_tags": {"$push": "$tag"},
                        "max_score": {"$max": {"$meta": "vectorSearchScore"}}
                    }
                },
                {
                    "$sort": {"max_score": -1}
                },
                {
                    "$limit": limit
                }
            ]
            
            results = []
            async for doc in self.db.event_embeddings.aggregate(pipeline):
                event_data = doc["event"]
                event_data["id"] = str(event_data["_id"])
                results.append({
                    "event": event_data,
                    "matching_tags": doc["matching_tags"],
                    "score": doc["max_score"]
                })
            
            logger.info(f"Semantic search for '{query}' returned {len(results)} results")
            return results
            
        except Exception as e:
            logger.error(f"Error in semantic search: {e}")
            return []
    
    async def get_event_embeddings(self, event_id: str) -> List[Dict[str, Any]]:
        try:
            embeddings = []
            async for doc in self.db.event_embeddings.find({"event_id": event_id}):
                embeddings.append({
                    "tag": doc["tag"],
                    "embedding": doc["embedding"]
                })
            return embeddings
        except Exception as e:
            logger.error(f"Error getting embeddings for event {event_id}: {e}")
            return []