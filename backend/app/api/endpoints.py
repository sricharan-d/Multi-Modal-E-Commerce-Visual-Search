from fastapi import APIRouter, UploadFile, File, Form, Depends
from typing import Optional
from PIL import Image
import io
from app.models.visual import encoder
from app.models.detection import detector
from app.services.search import search_products
import json

router = APIRouter()

@router.post("/search")
async def search(
    image: Optional[UploadFile] = File(None),
    text: Optional[str] = Form(None),
    price_min: Optional[float] = Form(None),
    price_max: Optional[float] = Form(None),
    category: Optional[str] = Form(None),
    similarity_weight: float = Form(1.0)
):
    query_vector = None
    if image:
        contents = await image.read()
        pil_image = Image.open(io.BytesIO(contents)).convert("RGB")
        image_vector = encoder.encode_image(pil_image)
        query_vector = image_vector
        
        # In a real scenario, you could blend image and text vectors here
        # if text is provided as refinement
        if text:
            text_vector = encoder.encode_text(text)
            # Simple blending: alpha * image + (1-alpha) * text
            alpha = similarity_weight
            query_vector = [alpha * iv + (1 - alpha) * tv for iv, tv in zip(image_vector, text_vector)]
    elif text:
        query_vector = encoder.encode_text(text)
    
    if not query_vector:
        return {"error": "Provide either image or text"}

    # Basic filters mapping
    # Assuming price is handled slightly differently in Qdrant, we use Range for price
    # but for simplicity, let's keep exact match for category first.
    filters = {}
    if category:
        filters["category"] = category
        
    # Advanced filtering for Qdrant could include Range for price, ignored for brevity in prototype
    
    results = search_products(query_vector, limit=20, filters=filters)
    return {"results": results}

@router.post("/detect")
async def detect_objects(image: UploadFile = File(...)):
    contents = await image.read()
    pil_image = Image.open(io.BytesIO(contents)).convert("RGB")
    detections = detector.detect(pil_image)
    return {"detections": detections}
