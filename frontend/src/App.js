import React, { useRef, useState, useEffect } from "react";
import './App.css';

function Draw() {
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = 400;
    canvas.height = 400;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 20;
    ctxRef.current = ctx;
  }, []);

  const startDrawing = (e) => {
    ctxRef.current.beginPath();
    ctxRef.current.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    setIsDrawing(true);
  };

  const stopDrawing = () => {
    ctxRef.current.closePath();
    setIsDrawing(false);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    ctxRef.current.lineTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    ctxRef.current.stroke();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setPrediction(null);
    setConfidence(null);
    setError(null);
  };

  const isCanvasEmpty = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    // Check if canvas is completely white (no pixels drawn)
    for (let i = 0; i < data.length; i += 4) {
      // Check if any pixel is not white (255, 255, 255)
      if (data[i] !== 255 || data[i + 1] !== 255 || data[i + 2] !== 255) {
        return false;
      }
    }
    return true;
  };

  const predictDigit = async () => {
    // Check if canvas is empty
    if (isCanvasEmpty()) {
      setError("Please draw a digit");
      return;
    }

    setIsPredicting(true);
    setError(null);

    try {
      // Convert canvas to image
      const canvas = canvasRef.current;
      const imageData = canvas.toDataURL('image/png');

      // Send to backend
      const response = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image: imageData }),
      });

      if (!response.ok) {
        throw new Error('Failed to get prediction');
      }

      const data = await response.json();
      setPrediction(data.prediction);
      setConfidence(data.confidence);
    } catch (error) {
      console.error('Error:', error);
      setError('Failed to connect to server. Please make sure the backend is running.');
    } finally {
      setIsPredicting(false);
    }
  };

  return (
    <div className="app-container">
      <div className="header">
        <h1 className="title">
          <span className="title-icon">🔢</span>
          Digit Recognition
        </h1>
        <p className="subtitle">Draw a digit (0-9) and let AI guess it!</p>
      </div>

      <div className="main-content">
        <div className="canvas-container">
          <div className="canvas-wrapper">
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseUp={stopDrawing}
              onMouseMove={draw}
              onMouseLeave={stopDrawing}
              className="drawing-canvas"
            />
            <div className="canvas-label">Drawing Area</div>
          </div>

          <div className="controls">
            <button
              onClick={clearCanvas}
              className="btn btn-secondary"
            >
              <span className="btn-icon">🧹</span>
              Clear Canvas
            </button>
            <button
              onClick={predictDigit}
              className="btn btn-primary"
              disabled={isPredicting}
            >
              <span className="btn-icon">{isPredicting ? "⏳" : "🎯"}</span>
              {isPredicting ? "Predicting..." : "Predict Digit"}
            </button>
          </div>
        </div>

        {/* Error Popup */}
        {error && (
          <div className="popup-overlay" onClick={() => setError(null)}>
            <div className="popup-content" onClick={(e) => e.stopPropagation()}>
              <div className="popup-header">
                <span className="popup-icon">⚠️</span>
                <h3 className="popup-title">Warning</h3>
              </div>
              <p className="popup-message">{error}</p>
              <button 
                className="popup-button" 
                onClick={() => setError(null)}
              >
                OK
              </button>
            </div>
          </div>
        )}

        <div className="result-container">
          <div className="result-box">
            <div className="result-label">Prediction</div>
            <div className={`result-value ${prediction ? 'has-result' : ''}`}>
              {prediction !== null ? prediction : '?'}
            </div>
            {prediction !== null && confidence !== null && (
              <div className="result-confidence">Confidence: {confidence.toFixed(1)}%</div>
            )}
          </div>
          <div className="instruction-box">
            <h3 className="instruction-title">💡 Instructions</h3>
            <ul className="instruction-list">
              <li>Draw a digit from 0 to 9</li>
              <li>Make it centered and clear</li>
              <li>Click "Predict Digit" to analyze</li>
              <li>Use "Clear Canvas" to start over</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Draw;
