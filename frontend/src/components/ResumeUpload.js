import React, { useEffect, useState } from "react";

export default function ResumeUpload({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [candidateId, setCandidateId] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchCandidates();
  }, []);

  async function fetchCandidates() {
    try {
      const res = await fetch("http://127.0.0.1:5000/api/candidates");
      const data = await res.json();
      setCandidates(Array.isArray(data) ? data : []);
      if (Array.isArray(data) && data.length > 0) {
        setCandidateId(data[0].id);
      }
    } catch (err) {
      console.error("Error fetching candidates:", err);
      setCandidates([]);
    }
  }

  async function upload() {
    if (!file) {
      alert("❌ Please select a file");
      return;
    }
    if (!candidateId) {
      alert("❌ Please select a candidate");
      return;
    }

    setLoading(true);
    setUploadProgress(0);

    try {
      const fd = new FormData();
      fd.append("resume", file);
      fd.append("candidate_id", candidateId);

      const res = await fetch("http://127.0.0.1:5000/api/upload", {
        method: "POST",
        body: fd
      });

      const data = await res.json();
      setUploadProgress(100);

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 4000);
        alert("✅ Resume uploaded successfully! ID: " + data.resume_id);
        setFile(null);
        onUploaded && onUploaded(data.resume_id);
        
        // Reset file input
        document.querySelector('input[type="file"]').value = '';
      } else {
        alert("❌ Upload error: " + (data.error || JSON.stringify(data)));
      }
    } catch (err) {
      alert("❌ Error: " + err.message);
    } finally {
      setLoading(false);
      setTimeout(() => setUploadProgress(0), 2000);
    }
  }

  return (
    <div className="card">
      <h3>📄 Upload Resume</h3>
      {success && <div className="alert success">✅ Resume uploaded successfully!</div>}

      <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>
        Select Candidate *
      </label>
      <select
        className="input"
        value={candidateId}
        onChange={(e) => setCandidateId(e.target.value)}
      >
        <option value="">-- Choose Candidate --</option>
        {candidates.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name} ({c.email})
          </option>
        ))}
      </select>

      <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>
        Resume File (PDF, TXT) *
      </label>
      <div
        style={{
          border: "2px dashed #3b82f6",
          borderRadius: "10px",
          padding: "20px",
          textAlign: "center",
          cursor: "pointer",
          transition: "all 0.3s ease",
          background: file ? "#dbeafe" : "#f0f9ff",
          marginBottom: "12px"
        }}
        onClick={() => document.querySelector('input[type="file"]').click()}
      >
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          style={{ display: "none" }}
          accept=".pdf,.txt,.doc,.docx"
        />
        {file ? (
          <div>
            <div style={{ fontSize: "2em", marginBottom: "8px" }}>📑</div>
            <div style={{ fontWeight: "600", color: "#1e40af" }}>{file.name}</div>
            <div style={{ fontSize: "0.9em", color: "#3b82f6", marginTop: "4px" }}>
              {(file.size / 1024).toFixed(2)} KB
            </div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: "2em", marginBottom: "8px" }}>📤</div>
            <div style={{ fontWeight: "600", color: "#3b82f6" }}>Click to upload resume</div>
            <div style={{ fontSize: "0.9em", color: "#6b7280", marginTop: "4px" }}>
              PDF, TXT, DOC, or DOCX
            </div>
          </div>
        )}
      </div>

      {uploadProgress > 0 && (
        <div style={{ marginBottom: "12px" }}>
          <div style={{ fontSize: "0.9em", color: "#6b7280", marginBottom: "6px" }}>
            Upload Progress: {uploadProgress}%
          </div>
          <div
            style={{
              width: "100%",
              height: "6px",
              background: "#e5e7eb",
              borderRadius: "10px",
              overflow: "hidden"
            }}
          >
            <div
              style={{
                height: "100%",
                background: "linear-gradient(90deg, #3b82f6, #10b981)",
                width: `${uploadProgress}%`,
                transition: "width 0.3s ease"
              }}
            />
          </div>
        </div>
      )}

      <button
        className="btn btn-secondary"
        onClick={upload}
        disabled={loading || !file}
        style={{ width: "100%" }}
      >
        {loading ? "🔄 Uploading..." : "⬆️ Upload Resume"}
      </button>

      <button
        className="btn"
        onClick={fetchCandidates}
        style={{ width: "100%", marginTop: "8px" }}
      >
        🔄 Refresh Candidates
      </button>
    </div>
  );
}
