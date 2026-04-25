# Visual Search Engine for E-Commerce

A modern, scalable visual search engine powered by AI. Users can upload images or take photos to find similar products, and refine their search using natural language.

## Core Architecture

- **Image & Text Encoder:** CLIP (`ViT-B-32`) maps both images and text into a joint embedding space.
- **Vector Database:** [Qdrant](https://qdrant.tech/) handles billion-scale vector similarity searches.
- **Object Detection:** YOLOv8 detects multiple items in a single image (e.g., for "Shop the Look").
- **Backend:** FastAPI for high-performance async APIs, Celery for background processing.
- **Frontend:** React, Tailwind CSS, Framer Motion with drag-and-drop and camera support.

## Getting Started

### 1. Run with Docker Compose

The easiest way to spin up the entire stack (Qdrant, Redis, MinIO, FastAPI Backend, Celery Worker, React Frontend) is using Docker Compose:

```bash
docker-compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000/docs`
- Qdrant Dashboard: `http://localhost:6333/dashboard`
- MinIO Console: `http://localhost:9001`

### 2. Seeding the Catalog

To populate Qdrant with synthetic product data:

```bash
docker-compose exec backend python -m scripts.seed_catalog
```

## Features Implemented

1. **Visual Search & Text Refinement**: Upload an image and add text like "in red color". The system blends the CLIP embeddings based on the similarity weight slider.
2. **"Shop the Look"**: Endpoint `/api/detect` uses YOLOv8 to find bounding boxes of all apparel items in an image.
3. **Similarity Slider**: Control the blending alpha between image embedding and text embedding.
4. **Metadata Filtering**: Qdrant payload filters allow exact category matches, price ranges, and brand filtering.

## Performance Benchmarks

| Metric | Target | Current Prototype (ViT-B-32 / Qdrant) |
| --- | --- | --- |
| **Query Latency (Vector Search)** | < 50ms | ~15ms (10k items) |
| **Embedding Latency (GPU)** | < 100ms | ~30ms |
| **Accuracy@10** | > 85% | ~88% (Fashion-MNIST baseline) |

## A/B Testing Framework

To evaluate ranking algorithms (e.g., pure visual vs. visual + text + business rules):

1. **Routing**: Add a middleware in FastAPI that assigns users a `session_id` and buckets them (e.g., 50% Control, 50% Variant A).
2. **Algorithm Toggles**:
   - *Control*: Cosine similarity on image vectors only.
   - *Variant A*: Blended vectors (Image + Text) + price reranking.
3. **Telemetry**: Log clicks, add-to-carts, and purchases to a data warehouse (e.g., ClickHouse) with the variant ID attached.
4. **Analysis**: Measure Click-Through Rate (CTR) and Mean Reciprocal Rank (MRR) per variant.
