# Digit Recognition App

A web application for recognizing handwritten digits using a CNN model trained on the MNIST dataset.

## Features

- Interactive drawing canvas for handwritten digits
- Real-time digit prediction using a PyTorch CNN model
- Modern and responsive UI with smooth animations
- Confidence scores for predictions
- Input validation with error popups

## Setup

### Backend (Flask)

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Make sure you have the trained model weights file `model_weights.pth` in the root directory.

3. Run the Flask server:
```bash
python app.py
```

The backend will start on `http://localhost:5000`

### Frontend (React)

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will start on `http://localhost:3000`

## Usage

1. Open the app in your browser at `http://localhost:3000`
2. Draw a digit (0-9) on the canvas using your mouse
3. Click "Predict Digit" to get the prediction
4. View the predicted digit and confidence score
5. Click "Clear Canvas" to start over

## Project Structure

```
digitrecognition/
├── app.py                 # Flask backend server
├── model_weights.pth      # Trained CNN model weights
├── requirements.txt       # Python dependencies
├── README.md             # This file
└── frontend/
    ├── src/
    │   ├── App.js        # Main React component
    │   └── App.css       # Styles
    └── package.json      # Node dependencies
```

## Model Architecture

The CNN model consists of:
- Input: 32x32x3 RGB images
- Two convolutional layers with ReLU activation (3→32→64 channels)
- Max pooling layers
- Dropout for regularization
- Fully connected layers
- Output layer with 10 classes (digits 0-9)

## API Endpoints

### POST /predict
Sends a drawn image to the server and receives a prediction.

**Request:**
```json
{
  "image": "data:image/png;base64,..."
}
```

**Response:**
```json
{
  "prediction": 5,
  "confidence": 95.8
}
```

### GET /health
Health check endpoint.

**Response:**
```json
{
  "status": "healthy"
}
```

## Technologies

- **Frontend:** React, HTML5 Canvas
- **Backend:** Flask, PyTorch
- **Model:** CNN trained on MNIST dataset

