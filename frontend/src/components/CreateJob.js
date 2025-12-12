import React, { useState } from "react";

const QUICK_REQUIREMENTS = {
  "Frontend": "React, JavaScript, TypeScript, CSS/SCSS, REST APIs, Git, Testing",
  "Backend": "Python, Java, Node.js, SQL, APIs, Docker, Git",
  "Full Stack": "JavaScript, React, Node.js, SQL, Git, REST APIs",
  "DevOps": "Linux, Docker, Kubernetes, CI/CD, Git, Cloud platforms",
  "Mobile": "React Native, Swift, Kotlin, REST APIs, Git",
  "Data Science": "Python, SQL, Machine Learning, Data Analysis, Git"
};

export default function CreateJob({ onCreated, templateData }) {
  const [title, setTitle] = useState(templateData?.title || "");
  const [desc, setDesc] = useState(templateData?.description || "");
  const [reqs, setReqs] = useState(templateData?.requirements || "");
  const [jobType, setJobType] = useState(templateData?.jobType || "full-time");
  const [salary, setSalary] = useState(templateData?.salary || "");
  const [location, setLocation] = useState(templateData?.location || "Remote");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  async function createJob() {
    if (!title.trim() || !desc.trim()) {
      alert("❌ Title and description are required");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:5000/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: desc,
          requirements: reqs,
          job_type: jobType,
          salary: salary || null,
          location: location || "Remote",
          recruiter_id: 1
        })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 4000);
        alert("✅ Job created successfully! ID: " + data.job_id);
        // Reset form
        setTitle("");
        setDesc("");
        setReqs("");
        setSalary("");
        setLocation("Remote");
        setJobType("full-time");
        onCreated && onCreated();
      } else {
        alert("❌ Error: " + (data.error || JSON.stringify(data)));
      }
    } catch (err) {
      alert("❌ Error: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h3>➕ Create New Job Posting</h3>
      {success && <div className="alert success">✅ Job posted successfully!</div>}

      {/* Quick Select Requirements */}
      <div style={{ marginBottom: "16px", padding: "16px", background: "#f0f9ff", borderRadius: "10px", borderLeft: "4px solid #3b82f6" }}>
        <strong style={{ display: "block", marginBottom: "8px", color: "#1e40af" }}>⚡ Quick Fill Requirements:</strong>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "8px" }}>
          {Object.entries(QUICK_REQUIREMENTS).map(([key, value]) => (
            <button
              key={key}
              className="btn"
              onClick={() => setReqs(value)}
              style={{ fontSize: "0.85em", padding: "8px" }}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      <div className="row">
        <div className="col">
          <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Job Title *</label>
          <input
            className="input"
            placeholder="e.g., Senior React Developer"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="col">
          <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Job Type</label>
          <select className="input" value={jobType} onChange={(e) => setJobType(e.target.value)}>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>
        </div>
      </div>

      <div className="row">
        <div className="col">
          <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Location</label>
          <input
            className="input"
            placeholder="e.g., San Francisco, CA or Remote"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
        <div className="col">
          <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Salary Range</label>
          <input
            className="input"
            placeholder="e.g., $80,000 - $120,000"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
          />
        </div>
      </div>

      <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Description *</label>
      <textarea
        className="input"
        placeholder="Describe the role, responsibilities, and company culture..."
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        style={{ minHeight: "120px" }}
      />

      <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Requirements (comma separated)</label>
      <textarea
        className="input"
        placeholder="e.g., 5+ years experience, React expertise, Node.js knowledge, Team player"
        value={reqs}
        onChange={(e) => setReqs(e.target.value)}
        style={{ minHeight: "80px" }}
      />

      {/* Advanced Options */}
      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        style={{
          background: "none",
          border: "none",
          color: "#3b82f6",
          cursor: "pointer",
          fontWeight: "600",
          marginTop: "12px",
          marginBottom: "12px"
        }}
      >
        {showAdvanced ? "▼" : "▶"} Advanced Options
      </button>

      {showAdvanced && (
        <div style={{ padding: "16px", background: "#f9fafb", borderRadius: "10px", marginBottom: "16px", borderLeft: "4px solid #a855f7" }}>
          <h4 style={{ marginTop: "0" }}>🎯 Advanced Settings</h4>
          
          <div className="row">
            <div className="col">
              <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Min Experience (years)</label>
              <input className="input" type="number" placeholder="e.g., 5" style={{ marginBottom: "0" }} />
            </div>
            <div className="col">
              <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Positions Available</label>
              <input className="input" type="number" defaultValue="1" style={{ marginBottom: "0" }} />
            </div>
          </div>

          <div style={{ marginTop: "12px" }}>
            <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>
              <input type="checkbox" style={{ marginRight: "8px" }} />
              ✅ Remote Available
            </label>
            <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>
              <input type="checkbox" style={{ marginRight: "8px" }} />
              🤝 Open for Relocation Assistance
            </label>
            <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "0" }}>
              <input type="checkbox" style={{ marginRight: "8px" }} />
              🎓 Entry Level Welcome
            </label>
          </div>
        </div>
      )}

      <button
        className="btn btn-secondary"
        onClick={createJob}
        disabled={loading}
        style={{ width: "100%" }}
      >
        {loading ? "🔄 Creating..." : "✨ Create Job Posting"}
      </button>

      {/* Preview */}
      <button
        style={{
          background: "none",
          border: "none",
          color: "#3b82f6",
          cursor: "pointer",
          fontWeight: "600",
          marginTop: "12px",
          width: "100%"
        }}
      >
        👁️ Preview Job
      </button>
    </div>
  );
}
