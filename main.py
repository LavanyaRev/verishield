import cv2
import tempfile
import uvicorn
import numpy as np
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from openvino.runtime import Core
import time
app = FastAPI()

# 1. Initialize OpenVINO and Load Model
ie = Core()
# Replace with the actual path to your optimized model files
model_xml = r"C:\Users\lavan\verishield\models\public\anti-spoof-mn3\FP16\anti-spoof-mn3.xml"
model = ie.read_model(model=model_xml)
# Specifically targeting your Intel Iris Xe GPU
compiled_model = ie.compile_model(model=model, device_name="GPU")
output_layer = compiled_model.output(0)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def run_inference(frame):
    # 1. Resize to EXACTLY 128x128 as required by your model
    resized_frame = cv2.resize(frame, (128, 128)) 
    input_data = (resized_frame.astype(np.float32) / 255.0)
    # 2. Convert to float32
    input_data = resized_frame.astype(np.float32)
    
    # 3. Change format from HWC (128, 128, 3) to NCHW (1, 3, 128, 128)
    # The model expects [Batch, Channels, Height, Width]
    input_data = input_data.transpose(2, 0, 1) # Move channels to front
    input_data = np.expand_dims(input_data, 0) # Add batch dimension

    # Convert from OpenCV's BGR to the Model's expected RGB
    frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    resized_frame = cv2.resize(frame, (128, 128))
    
    start_time = time.time()
    # 4. Run the inference on Intel Iris Xe
    result = compiled_model([input_data])[output_layer]
    latency = (time.time() - start_time) * 1000
    
    # The result shape is likely [1, 2, 1, 1] or similar for this model
    # We flatten to get the probability score
    return result.flatten()[0], latency

@app.post("/verify-video")
async def verify_video(file: UploadFile = File(...)):
    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp:
        tmp.write(await file.read())
        tmp_path = tmp.name

    cap = cv2.VideoCapture(tmp_path)
    frame_scores = []
    latencies = []
    
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret or len(frame_scores) >= 30: 
            break
            
        # Call the actual spoof model
        score, lat = run_inference(frame)
        frame_scores.append(score)
        latencies.append(lat)
        
    cap.release()

    if not frame_scores:
        return {"status": "Error", "message": "Could not process video"}

    # Average score: > 0.5 usually indicates authenticity in many binary classifiers
    final_score = sum(frame_scores) / len(frame_scores)
    is_authentic = final_score > 0.65 
    avg_latency = sum(latencies) / len(latencies)

    return {
        "status": "Authentic" if bool(is_authentic) else "Deepfake Detected",
        "confidence": float(round(final_score * 100 if is_authentic else (1 - final_score) * 100, 1)),
        "latency_ms": float(round(avg_latency, 1)), 
    }

if __name__ == "__main__":
    print("✅ VeriShield Backend Active: Using Intel(R) Iris(R) Xe Graphics via OpenVINO")
    uvicorn.run(app, host="0.0.0.0", port=8000)