import { useState } from "react";
import axios from "axios";
import "./App.css"; // We will add some simple styles below

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  // 1. Handle File Selection
  const onSelectFile = (e) => {
    if (!e.target.files || e.target.files.length === 0) {
      setSelectedFile(null);
      setPreview(null);
      setData(null);
      return;
    }

    const file = e.target.files[0];
    setSelectedFile(file);
    setData(null); // Reset previous predictions
    setError(false);

    // Create a preview URL for the image
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    // Free memory when component unmounts
    return () => URL.revokeObjectURL(objectUrl);
  };

  // 2. Send Image to FastAPI
  const sendFile = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError(false);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      // Make sure your FastAPI backend is running on port 8000
      const res = await axios.post("http://localhost:8000/predict", formData);
      
      if (res.status === 200) {
        setData(res.data);
      }
    } catch (err) {
      console.error("Error uploading file:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  // 3. Reset Handler
  const clearData = () => {
    setData(null);
    setSelectedFile(null);
    setPreview(null);
  };

  return (
    <div className="container">
      <div className="card">
        <h1>🥔 Potato Disease Classifier</h1>
        
        {/* Dropzone / Image Preview */}
        <div className="dropzone">
          {!preview && (
            <div className="empty-state">
              <label htmlFor="file-upload" className="custom-file-upload">
                Upload an Image
              </label>
              <input 
                id="file-upload" 
                type="file" 
                onChange={onSelectFile} 
                accept="image/*"
              />
            </div>
          )}

          {preview && (
            <div className="image-preview">
              <img src={preview} alt="Preview" />
              {!data && !loading && (
                <button className="change-btn" onClick={clearData}>
                  Change Photo
                </button>
              )}
            </div>
          )}
        </div>

        {/* Action Button */}
        {selectedFile && !data && (
          <button 
            className="predict-btn" 
            onClick={sendFile} 
            disabled={loading}
          >
            {loading ? "Processing..." : "Identify Disease"}
          </button>
        )}

        {/* Error Message */}
        {error && (
          <p className="error">
            Error: Is your backend running? Check console.
          </p>
        )}

        {/* Results Display */}
        {data && (
          <div className="results">
            <div className="result-card">
              <h3>Diagnosis</h3>
              <p className="class-name">{data.class}</p>
            </div>
            <div className="result-card">
              <h3>Confidence</h3>
              <p className="confidence">
                {(data.confidence * 100).toFixed(2)}%
              </p>
            </div>
            <button className="retry-btn" onClick={clearData}>
              Test Another
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;