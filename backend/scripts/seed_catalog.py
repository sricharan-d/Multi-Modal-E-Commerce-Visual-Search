import time
import random
from faker import Faker
from PIL import Image
import numpy as np
from app.models.visual import encoder
from app.services.search import insert_product, init_db

fake = Faker()

CATEGORIES = ["shirt", "pants", "shoes", "jacket", "dress"]
COLORS = ["red", "blue", "black", "white", "green", "yellow"]

def generate_random_image(color_name):
    # Just generate a random solid color image based on name (mocking)
    color_map = {
        "red": (255, 0, 0),
        "blue": (0, 0, 255),
        "black": (0, 0, 0),
        "white": (255, 255, 255),
        "green": (0, 255, 0),
        "yellow": (255, 255, 0)
    }
    color = color_map.get(color_name, (128, 128, 128))
    # add some noise
    arr = np.ones((224, 224, 3), dtype=np.uint8) * color
    noise = np.random.randint(-20, 20, (224, 224, 3))
    arr = np.clip(arr + noise, 0, 255).astype(np.uint8)
    return Image.fromarray(arr)

def seed(count=1000):
    init_db()
    for i in range(count):
        category = random.choice(CATEGORIES)
        color = random.choice(COLORS)
        brand = fake.company()
        price = round(random.uniform(10.0, 200.0), 2)
        
        # generate image and embed
        img = generate_random_image(color)
        vector = encoder.encode_image(img)
        
        payload = {
            "name": f"{color.capitalize()} {category} by {brand}",
            "category": category,
            "color": color,
            "brand": brand,
            "price": price,
            "image_url": f"https://via.placeholder.com/224/{color}" # Mock URL
        }
        
        insert_product(i, vector, payload)
        if i % 100 == 0:
            print(f"Inserted {i} items")

if __name__ == "__main__":
    seed(100) # smaller size for demo
