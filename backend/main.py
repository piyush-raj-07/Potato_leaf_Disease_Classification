from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import numpy as np
from io import BytesIO
from PIL import Image
import tensorflow as tf

app = FastAPI()

# ---------------------------------------------------------
# 1. SETUP PERMISSIONS (CORS)
# ---------------------------------------------------------
# This allows a frontend (like a React website) to talk to this code
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------
# 2. LOAD THE MODEL
# ---------------------------------------------------------
# Since you have the .keras file, we use the standard load_model function
MODEL_PATH = r"C:\Users\Piyush Raj\Downloads\my_plant_model.keras"
MODEL = tf.keras.models.load_model(MODEL_PATH)

CLASS_NAMES = ["Early Blight", "Late Blight", "Healthy"]

@app.get("/ping")
async def ping():
    return "Hello, I am alive"

# ---------------------------------------------------------
# 3. HELPER FUNCTION
# ---------------------------------------------------------
def read_file_as_image(data) -> np.ndarray:
    # Convert raw uploaded bytes into a PIL Image
    image = Image.open(BytesIO(data))
    
    # Resize to 256x256 so the model doesn't crash
    image = image.resize((256, 256)) 
    
    # Convert image to a grid of numbers (Numpy Array)
    return np.array(image)

# ---------------------------------------------------------
# 4. PREDICTION ENDPOINT
# ---------------------------------------------------------
@app.post("/predict")
async def predict(
    file: UploadFile = File(...)
):
    # Step A: Convert the uploaded file to a numpy array
    image = read_file_as_image(await file.read())
    
    # Step B: Add a "batch" dimension.
    # The model expects a list of images, not just one.
    # Shape changes from (256, 256, 3) -> (1, 256, 256, 3)
    img_batch = np.expand_dims(image, 0)
    
    # Step C: Ask the model to predict
    predictions = MODEL.predict(img_batch)

    # Step D: Interpret the results
    # predictions[0] is a list of confidence scores, e.g., [0.1, 0.9, 0.0]
    # np.argmax tells us which index is the highest (in this case, index 1)
    predicted_class = CLASS_NAMES[np.argmax(predictions[0])]
    confidence = np.max(predictions[0])
    
    return {
        'class': predicted_class,
        'confidence': float(confidence)
    }

if __name__ == "__main__":
    uvicorn.run(app, host='localhost', port=8000)