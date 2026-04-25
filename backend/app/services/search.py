from qdrant_client import QdrantClient
from qdrant_client.http import models as qmodels
from app.config import settings

client = QdrantClient(host=settings.QDRANT_HOST, port=settings.QDRANT_PORT)

def init_db():
    try:
        client.get_collection(settings.QDRANT_COLLECTION)
    except Exception:
        client.create_collection(
            collection_name=settings.QDRANT_COLLECTION,
            vectors_config=qmodels.VectorParams(size=512, distance=qmodels.Distance.COSINE)
        )

def search_products(query_vector: list[float], limit: int = 10, filters: dict = None):
    # Optional filtering based on text/metadata
    must_conditions = []
    if filters:
        for k, v in filters.items():
            if v:
                must_conditions.append(
                    qmodels.FieldCondition(
                        key=k,
                        match=qmodels.MatchValue(value=v)
                    )
                )
    
    qdrant_filter = None
    if must_conditions:
        qdrant_filter = qmodels.Filter(must=must_conditions)

    results = client.search(
        collection_name=settings.QDRANT_COLLECTION,
        query_vector=query_vector,
        query_filter=qdrant_filter,
        limit=limit,
        with_payload=True
    )
    
    return [{
        "id": hit.id,
        "score": hit.score,
        "payload": hit.payload
    } for hit in results]

def insert_product(product_id: int, vector: list[float], payload: dict):
    client.upsert(
        collection_name=settings.QDRANT_COLLECTION,
        points=[
            qmodels.PointStruct(
                id=product_id,
                vector=vector,
                payload=payload
            )
        ]
    )
