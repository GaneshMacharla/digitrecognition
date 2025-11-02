from flask import Flask, request, jsonify
from flask_cors import CORS
import torch
import torch.nn as nn
import numpy as np
from PIL import Image
import io, base64
import torch.nn.functional as F

app = Flask(__name__)
CORS(app)

# LeNet Model
class LeNet(nn.Module):
    def __init__(self):
        super(LeNet, self).__init__()
        self.conv1 = nn.Conv2d(3, 6, 5)
        self.pool  = nn.MaxPool2d(2, 2)
        self.conv2 = nn.Conv2d(6, 16, 5)
        self.fc3   = nn.Linear(16 * 5 * 5, 120)
        self.fc4   = nn.Linear(120, 84)
        self.fc5   = nn.Linear(84, 10)

    def forward(self, x):
        x = self.pool(F.relu(self.conv1(x)))
        x = self.pool(F.relu(self.conv2(x)))
        x = x.view(-1, 16 * 5 * 5)
        x = F.relu(self.fc3(x))
        x = F.relu(self.fc4(x))
        x = self.fc5(x)
        return x

model = LeNet()

try:
    state_dict = torch.load("model_weights.pth", map_location=torch.device("cpu"))
    model.load_state_dict(state_dict, strict=False)
    print("✅ Model Loaded Successfully")
except Exception as e:
    print(f"⚠️ Model Load Failed: {e}")

model.eval()

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json
        img_base64 = data["image"].split(",")[1]
        
        # Load image
        image = Image.open(io.BytesIO(base64.b64decode(img_base64))).convert("L")
        image = image.resize((32, 32))

        # Convert to numpy & normalize [0, 1]
        img = np.array(image).astype("float32") / 255.0

        # Invert if background is white
        if img.mean() > 0.5:
            img = 1.0 - img  

        # Convert to tensor shape (1, 3, 32, 32)
        tensor = torch.from_numpy(img).unsqueeze(0).unsqueeze(0).repeat(1, 3, 1, 1)

        # Normalize with MNIST stats
        tensor = (tensor - 0.1307) / 0.3081
        
        # Predict
        with torch.no_grad():
            out = model(tensor)
            prob = F.softmax(out, dim=1)[0]
            pred = torch.argmax(prob).item()
            conf = float(prob[pred].item() * 100)

        return jsonify({"prediction": pred, "confidence": conf})

    except Exception as e:
        return jsonify({"error": str(e)})

@app.route("/health")
def health():
    return jsonify({"status": "ok"})

if __name__ == "__main__":
    app.run(debug=True, port=5000)
