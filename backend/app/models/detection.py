from ultralytics import YOLO
from PIL import Image

class ObjectDetector:
    def __init__(self, model_name="yolov8n.pt"):
        self.model = YOLO(model_name)

    def detect(self, image: Image.Image):
        results = self.model(image)
        detections = []
        for result in results:
            boxes = result.boxes
            for box in boxes:
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                conf = box.conf[0].item()
                cls_id = int(box.cls[0].item())
                name = self.model.names[cls_id]
                detections.append({
                    "box": [x1, y1, x2, y2],
                    "confidence": conf,
                    "class": name
                })
        return detections

detector = ObjectDetector()
