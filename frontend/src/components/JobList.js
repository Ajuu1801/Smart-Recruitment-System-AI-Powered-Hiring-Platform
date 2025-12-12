import React, { useEffect, useState } from "react";

export default function JobList({ onSelect, selectedJobId }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    fetchJobs();
  }, []);

  async function fetchJobs() {
    try {
      setLoading(true);
      const res = await fetch("http://127.0.0.1:5000/api/jobs");
      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch = (job.title || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || job.job_type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="card">
      <h3>💼 Available Job Positions</h3>

      <div className="row">
        <div className="col">
          <input
            className="input"
            placeholder="🔍 Search jobs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ marginBottom: "0" }}
          />
        </div>
        <div className="col">
          <select
            className="input"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{ marginBottom: "0" }}
          >
            <option value="all">All Types</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>
        </div>
      </div>

      <button className="btn" onClick={fetchJobs} style={{ marginTop: "12px", width: "100%" }}>
        🔄 Refresh Jobs
      </button>

      <div style={{ marginTop: "20px" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <div className="spinner"></div>
            <p>Loading jobs...</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="alert info">📭 No jobs found. {jobs.length > 0 && "Try adjusting your filters."}</div>
        ) : (
          <div>
            <div style={{ marginBottom: "16px", color: "#6b7280", fontSize: "0.95em" }}>
              Showing <strong>{filteredJobs.length}</strong> of <strong>{jobs.length}</strong> jobs
            </div>
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                className={`job-item ${selectedJobId === job.id ? "selected" : ""}`}
                onClick={() => onSelect && onSelect(job.id)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "12px" }}>
                  <div style={{ flex: 1 }}>
                    <strong style={{ fontSize: "1.15em", display: "block", marginBottom: "6px" }}>
                      {job.title}
                    </strong>
                    <div className="small" style={{ marginBottom: "8px" }}>
                      {job.description && job.description.substring(0, 100)}
                      {job.description && job.description.length > 100 ? "..." : ""}
                    </div>
                    <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                      {job.job_type && <span className="badge primary">{job.job_type}</span>}
                      {job.location && <span className="badge primary">📍 {job.location}</span>}
                      {job.salary && <span className="badge primary">💰 {job.salary}</span>}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <button
                      className={selectedJobId === job.id ? "btn btn-secondary" : "btn"}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect && onSelect(job.id);
                      }}
                      style={{ fontSize: "0.9em", padding: "8px 16px" }}
                    >
                      {selectedJobId === job.id ? "✓ Selected" : "Select"}
                    </button>
                    <div
                      style={{
                        marginTop: "8px",
                        fontSize: "0.85em",
                        color: "#6b7280"
                      }}
                    >
                      ID: {job.id}
                    </div>
                  </div>
                </div>
                {job.requirements && (
                  <div style={{ paddingTop: "12px", borderTop: "1px solid #e5e7eb" }}>
                    <div className="small" style={{ marginBottom: "6px", fontWeight: "600", color: "#4b5563" }}>
                      Key Requirements:
                    </div>
                    <div className="small">
                      {job.requirements.substring(0, 120)}
                      {job.requirements.length > 120 ? "..." : ""}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
