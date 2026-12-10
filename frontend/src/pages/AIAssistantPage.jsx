import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import React, { useState } from "react";

function AIAssistantPage() {
  const [image, setImage] = useState(null);
  const [description, setDescription] = useState("");
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setError("");
    setResult("");
  };

  const handleAnalyze = async () => {
    if (!image) {
      setError("Please upload a furniture image.");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const formData = new FormData();

      formData.append("image", image);
      formData.append("description", description);

      const response = await fetch(
        "http://localhost:5001/api/ai/analyze-image",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Analysis failed.");
      }

      setResult(data.data.aiSuggestions);

    } catch (err) {
      setError(err.message || "Unable to analyse image.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setPreview("");
    setDescription("");
    setResult("");
    setError("");
  };

  return (
    <div className="ai-page">
      <div className="ai-container">

        <h1>AI Repair Assistant</h1>

        <p>
          Upload a furniture image and get AI-powered
          damage detection and repair suggestions.
        </p>

        {!result && (
          <div className="upload-card">

            <h2>Upload Furniture Image</h2>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
            />

            {preview && (
              <img
                src={preview}
                alt="Furniture preview"
                className="preview-image"
              />
            )}

            <label>Describe the damage (optional)</label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Example: My wooden chair has a broken leg..."
              rows="4"
            />

            {error && <p className="error">{error}</p>}

            <button
              onClick={handleAnalyze}
              disabled={loading}
            >
              {loading ? "Analysing..." : "Analyse Furniture"}
            </button>

          </div>
        )}

        {loading && (
          <p className="loading">
            AI is analysing your furniture image. Please wait...
          </p>
        )}

        {result && (
          <div className="result-card">

            <h2>✓ Your Repair Report</h2>

            <p>AI-generated furniture diagnosis and repair guide.</p>

            <div className="report-content">
              <ReactMarkdown
              remarkPlugins={[remarkGfm]}>
                {result}
              </ReactMarkdown>
              
            </div>

            <button onClick={handleReset}>
              Start New Analysis
            </button>

          </div>
        )}

      </div>
    </div>
  );
}

export default AIAssistantPage;
