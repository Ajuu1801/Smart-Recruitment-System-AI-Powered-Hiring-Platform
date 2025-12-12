import React, { useState, useEffect } from "react";

export default function Analyze({ resumeIdProp, jobIdProp }) {
  const [resumeId, setResumeId] = useState(resumeIdProp || "");
  const [jobId, setJobId] = useState(jobIdProp || "");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (resumeIdProp) setResumeId(resumeIdProp);
    if (jobIdProp) setJobId(jobIdProp);
  }, [resumeIdProp, jobIdProp]);

  async function analyze() {
    if (!resumeId || !jobId) {
      alert("❌ Please select both a resume and a job");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:5000/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume_id: parseInt(resumeId),
          job_id: parseInt(jobId)
        })
      });

      const data = await res.json();
      if (res.ok) {
        setResult(data);
        setHistory([
          { resumeId, jobId, score: data.score, timestamp: new Date() },
          ...history
        ].slice(0, 5));
      } else {
        alert("❌ Error: " + (data.error || JSON.stringify(data)));
      }
    } catch (err) {
      alert("❌ Error: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  const getScoreColor = (score) => {
    if (score >= 80) return { color: "#10b981", label: "Excellent Match" };
    if (score >= 60) return { color: "#f59e0b", label: "Good Match" };
    return { color: "#ef4444", label: "Fair Match" };
  };

  const scoreInfo = result ? getScoreColor(result.score) : null;

  return (
    <div className="card">
      <h3>🔍 Resume Analysis & Matching</h3>

      <div className="row">
        <div className="col">
          <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>
            Resume ID
          </label>
          <input
            className="input"
            placeholder="Enter resume ID"
            value={resumeId}
            onChange={(e) => setResumeId(e.target.value)}
            style={{ marginBottom: "0" }}
          />
        </div>
        <div className="col">
          <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>
            Job ID
          </label>
          <input
            className="input"
            placeholder="Enter job ID"
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
            style={{ marginBottom: "0" }}
          />
        </div>
      </div>

      <button
        className="btn btn-secondary"
        onClick={analyze}
        disabled={loading}
        style={{ width: "100%", marginTop: "12px" }}
      >
        {loading ? "🔄 Analyzing..." : "⚡ Analyze Match"}
      </button>

      {result && (
        <div className="result" style={{ marginTop: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
            <div>
              <div style={{ fontSize: "0.95em", color: "#6b7280", marginBottom: "6px" }}>Compatibility Score</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "12px" }}>
                <div
                  style={{
                    fontSize: "2.5em",
                    fontWeight: "bold",
                    color: scoreInfo.color
                  }}
                >
                  {result.score}%
                </div>
                <span
                  className="badge primary"
                  style={{
                    background: scoreInfo.color + "20",
                    color: scoreInfo.color,
                    borderLeft: `3px solid ${scoreInfo.color}`
                  }}
                >
                  {scoreInfo.label}
                </span>
              </div>
            </div>
            <div
              style={{
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                background: `conic-gradient(${scoreInfo.color} 0deg ${(result.score / 100) * 360}deg, #e5e7eb ${(result.score / 100) * 360}deg)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "2em"
              }}
            >
              ✓
            </div>
          </div>

          <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: "16px" }}>
            <div style={{ marginBottom: "12px", fontWeight: "600", color: "#111827" }}>📋 Analysis Details</div>
            <div style={{ color: "#4b5563", lineHeight: "1.6" }}>
              {result.explanation}
            </div>
          </div>

          <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #e5e7eb" }}>
            <div style={{ fontSize: "0.9em", color: "#6b7280" }}>
              <strong>Resume ID:</strong> {resumeId} | <strong>Job ID:</strong> {jobId}
            </div>
            <div style={{ fontSize: "0.9em", color: "#6b7280", marginTop: "4px" }}>
              📅 Analyzed at {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div style={{ marginTop: "20px", paddingTop: "20px", borderTop: "2px solid #e5e7eb" }}>
          <div style={{ marginBottom: "12px", fontWeight: "600", color: "#111827" }}>📝 Recent Analyses</div>
          {history.map((item, idx) => (
            <div
              key={idx}
              style={{
                padding: "12px",
                background: "#f9fafb",
                borderRadius: "8px",
                marginBottom: "8px",
                fontSize: "0.9em"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  Resume #{item.resumeId} vs Job #{item.jobId}
                </div>
                <div style={{ fontWeight: "bold", color: getScoreColor(item.score).color }}>
                  {item.score}%
                </div>
              </div>
              <div style={{ color: "#6b7280", marginTop: "4px", fontSize: "0.85em" }}>
                {item.timestamp.toLocaleTimeString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
