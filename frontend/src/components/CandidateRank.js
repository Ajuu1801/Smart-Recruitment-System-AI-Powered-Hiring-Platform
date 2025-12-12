import React, { useState, useEffect } from "react";

export default function CandidateRank({ jobIdProp }) {
  const [candidates, setCandidates] = useState([]);
  const [jobId, setJobId] = useState(jobIdProp || "");
  const [loading, setLoading] = useState(false);
  const [filterScore, setFilterScore] = useState(0);
  const [sortBy, setSortBy] = useState("score");

  async function rankCandidates() {
    if (!jobId) {
      alert("Select a job to rank candidates");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:5000/api/job/${jobId}/candidates`);
      const data = await res.json();
      if (res.ok) {
        setCandidates(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching candidates:", err);
      setCandidates([]);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (jobIdProp) {
      setJobId(jobIdProp);
    }
  }, [jobIdProp]);

  const filteredCandidates = candidates
    .filter((c) => (c.score || 0) >= filterScore)
    .sort((a, b) => {
      if (sortBy === "score") return (b.score || 0) - (a.score || 0);
      if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
      return 0;
    });

  const getScoreBadgeColor = (score) => {
    if (score >= 80) return "success";
    if (score >= 60) return "warning";
    return "danger";
  };

  const selectCandidate = (candidateId) => {
    fetch('http://127.0.0.1:5000/api/select_candidate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidate_id: candidateId, job_id: jobId })
    })
    .then(res => res.json())
    .then(data => {
        if(data.message) {
          alert("✅ Candidate selected successfully!");
          setCandidates(prev => prev.map(c => c.id === candidateId ? {...c, selected: true} : c));
        }
    })
    .catch(err => alert("Error: " + err));
  }

  return (
    <div className="card">
      <h3>🏆 Candidate Ranking & Analytics</h3>
      
      <div className="row">
        <div className="col">
          <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#374151" }}>Job ID</label>
          <input
            className="input"
            placeholder="Enter job ID"
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
            style={{ marginBottom: "0" }}
          />
        </div>
        <div className="col">
          <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#374151" }}>Min Score</label>
          <input
            className="input"
            type="number"
            min="0"
            max="100"
            placeholder="Filter by minimum score"
            value={filterScore}
            onChange={(e) => setFilterScore(parseInt(e.target.value) || 0)}
            style={{ marginBottom: "0" }}
          />
        </div>
        <div className="col">
          <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#374151" }}>Sort By</label>
          <select className="input" value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ marginBottom: "0" }}>
            <option value="score">Highest Score</option>
            <option value="name">Name (A-Z)</option>
          </select>
        </div>
      </div>

      <button className="btn btn-secondary" onClick={rankCandidates} disabled={loading} style={{ marginTop: "12px" }}>
        {loading ? "Loading..." : "🔍 Rank Candidates"}
      </button>

      <div style={{ marginTop: "20px" }}>
        {filteredCandidates.length === 0 ? (
          <div className="alert info">📭 No candidates found for this job yet.</div>
        ) : (
          <div>
            <div style={{ marginBottom: "16px", color: "#6b7280", fontSize: "0.95em" }}>
              Found <strong>{filteredCandidates.length}</strong> candidate(s)
            </div>
            {filteredCandidates.map((candidate, idx) => (
              <div
                key={candidate.id || idx}
                className="job-item"
                style={{ background: "#f9fafb" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <div>
                    <strong style={{ fontSize: "1.1em" }}>#{idx + 1} - {candidate.name || "Unknown"}</strong>
                    <div className="small">{candidate.email || "No email"}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "1.8em", fontWeight: "bold", color: "#3b82f6", marginBottom: "4px" }}>
                      {candidate.score || 0}
                    </div>
                    <span className={`badge ${getScoreBadgeColor(candidate.score || 0)}`}>
                      {candidate.score >= 80 ? "Excellent" : candidate.score >= 60 ? "Good" : "Fair"}
                    </span>
                  </div>
                </div>
                {candidate.prediction && (
                  <div className="small" style={{ color: "#4b5563", fontStyle: "italic", marginTop: "8px" }}>
                    💡 {candidate.prediction}
                  </div>
                )}
                <div style={{ marginTop: "12px", display: "flex", gap: "8px" }}>
                  <button className="btn" style={{ fontSize: "0.85em", padding: "8px 12px" }}>
                    👁️ View
                  </button>
                  <button 
                    className="btn btn-secondary" 
                    style={{ fontSize: "0.85em", padding: "8px 12px" }}
                    onClick={() => selectCandidate(candidate.id)}
                    disabled={candidate.selected}
                  >
                    {candidate.selected ? "✅ Selected" : "💼 Select"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
