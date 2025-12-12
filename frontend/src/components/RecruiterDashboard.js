import React, { useState, useEffect } from "react";

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeApplications: 0,
    hiredCandidates: 0,
    interviewScheduled: 0
  });
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [editingJob, setEditingJob] = useState(null);
  const [editData, setEditData] = useState({});
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCandidatesModal, setShowCandidatesModal] = useState(false);
  const [selectedJobCandidates, setSelectedJobCandidates] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    try {
      setLoading(true);
      const [jobsRes, appsRes] = await Promise.all([
        fetch("http://127.0.0.1:5000/api/jobs"),
        fetch("http://127.0.0.1:5000/api/applications")
      ]);

      const jobsData = await jobsRes.json();
      const appsData = appsRes.ok ? await appsRes.json() : [];

      setJobs(Array.isArray(jobsData) ? jobsData : []);

      // Calculate stats
      const appsList = Array.isArray(appsData) ? appsData : [];
      setStats({
        totalJobs: Array.isArray(jobsData) ? jobsData.length : 0,
        activeApplications: appsList.filter(a => a.status === 'applied' || a.status === 'reviewed').length,
        hiredCandidates: appsList.filter(a => a.status === 'hired').length,
        interviewScheduled: appsList.filter(a => a.status === 'interviewed').length
      });
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleEditClick = (job) => {
    setEditingJob(job.id);
    setEditData({
      title: job.title,
      description: job.description,
      requirements: job.requirements,
      job_type: job.job_type,
      salary: job.salary,
      location: job.location
    });
    setShowEditModal(true);
  };

  const handleViewCandidates = async (jobId) => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/api/job/${jobId}/candidates`);
      const candidates = await res.json();
      setSelectedJobCandidates(Array.isArray(candidates) ? candidates : []);
      setShowCandidatesModal(true);
    } catch (err) {
      alert("❌ Error fetching candidates: " + err.message);
    }
  };

  const handleSaveEdit = async () => {
    if (!editData.title.trim() || !editData.description.trim()) {
      alert("❌ Title and description are required");
      return;
    }

    try {
      const res = await fetch(`http://127.0.0.1:5000/api/jobs/${editingJob}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData)
      });

      const data = await res.json();
      if (res.ok) {
        alert("✅ Job updated successfully!");
        setShowEditModal(false);
        setEditingJob(null);
        fetchDashboardData();
      } else {
        alert("❌ Error: " + (data.error || "Failed to update job"));
      }
    } catch (err) {
      alert("❌ Error: " + err.message);
    }
  };

  const deleteJob = async (jobId) => {
    if (window.confirm("⚠️ Are you sure you want to delete this job? This cannot be undone.")) {
      try {
        const res = await fetch(`http://127.0.0.1:5000/api/jobs/${jobId}`, {
          method: "DELETE"
        });

        const data = await res.json();
        if (res.ok) {
          alert("✅ Job deleted successfully");
          fetchDashboardData();
        } else {
          alert("❌ Error: " + (data.error || "Failed to delete job"));
        }
      } catch (err) {
        alert("❌ Error: " + err.message);
      }
    }
  };

  const filteredJobs = jobs.filter(job => {
    if (filter === "all") return true;
    if (filter === "active") return job.status !== "closed";
    return true;
  });

  if (loading) {
    return (
      <div className="card">
        <div style={{ textAlign: "center", padding: "40px" }}>
          <div className="spinner"></div>
          <p>Loading recruiter dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Quick Stats */}
      <div className="card">
        <h3>📊 Recruiter Dashboard</h3>
        <div className="dashboard">
          <div className="stat-card blue">
            <h4>Active Jobs</h4>
            <div className="value">{stats.totalJobs}</div>
          </div>
          <div className="stat-card green">
            <h4>Active Applications</h4>
            <div className="value">{stats.activeApplications}</div>
          </div>
          <div className="stat-card purple">
            <h4>Interviews Scheduled</h4>
            <div className="value">{stats.interviewScheduled}</div>
          </div>
          <div className="stat-card" style={{ background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)" }}>
            <h4>Hired This Month</h4>
            <div className="value">{stats.hiredCandidates}</div>
          </div>
        </div>
      </div>

      {/* Jobs Management */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h3 style={{ marginBottom: "0" }}>💼 Manage Job Postings</h3>
          <button className="btn btn-secondary" onClick={fetchDashboardData}>
            🔄 Refresh
          </button>
        </div>

        <div style={{ marginBottom: "16px", display: "flex", gap: "8px" }}>
          <button
            className={`tab ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
            style={{ padding: "8px 16px", borderBottom: "none" }}
          >
            All ({jobs.length})
          </button>
          <button
            className={`tab ${filter === "active" ? "active" : ""}`}
            onClick={() => setFilter("active")}
            style={{ padding: "8px 16px", borderBottom: "none" }}
          >
            Active
          </button>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="alert info">📭 No jobs found</div>
        ) : (
          <div style={{ display: "grid", gap: "16px" }}>
            {filteredJobs.map((job) => (
              <div key={job.id} className="job-item" style={{ cursor: "default" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "12px" }}>
                  <div style={{ flex: 1 }}>
                    <strong style={{ fontSize: "1.2em", display: "block", marginBottom: "6px" }}>
                      {job.title}
                    </strong>
                    <div className="small" style={{ marginBottom: "8px" }}>
                      {job.location} • {job.job_type} • {job.salary || "Negotiable"}
                    </div>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <span className="badge primary">📍 {job.location}</span>
                      <span className="badge primary">{job.job_type}</span>
                      {job.salary && <span className="badge primary">💰 {job.salary}</span>}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", display: "flex", flexDirection: "column", gap: "8px" }}>
                    <button 
                      className="btn" 
                      style={{ fontSize: "0.85em", padding: "8px 12px" }}
                      onClick={() => handleViewCandidates(job.id)}
                    >
                      👥 View Candidates
                    </button>
                    <button
                      className="btn btn-secondary"
                      style={{ fontSize: "0.85em", padding: "8px 12px" }}
                      onClick={() => handleEditClick(job)}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      className="btn btn-danger"
                      style={{ fontSize: "0.85em", padding: "8px 12px" }}
                      onClick={() => deleteJob(job.id)}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3>⚡ Quick Actions</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
          <button 
            className="btn btn-secondary" 
            style={{ padding: "16px", textAlign: "center" }}
            onClick={() => {
              if (jobs.length > 0) {
                const lastJob = jobs[jobs.length - 1];
                setEditData({
                  title: `${lastJob.title} (Copy)`,
                  description: lastJob.description,
                  requirements: lastJob.requirements,
                  job_type: lastJob.job_type,
                  salary: lastJob.salary,
                  location: lastJob.location
                });
                alert("✅ Last job loaded! Now use Create Job tab to post it.");
              } else {
                alert("⚠️ No jobs to clone");
              }
            }}
          >
            📋 Clone Last Job
          </button>
          <button 
            className="btn btn-secondary" 
            style={{ padding: "16px", textAlign: "center" }}
            onClick={() => alert("📋 Go to Templates tab to use pre-built templates")}
          >
            🎯 Use Template
          </button>
          <button 
            className="btn btn-secondary" 
            style={{ padding: "16px", textAlign: "center" }}
            onClick={() => {
              const emails = jobs.map(j => `Job: ${j.title}`).join(", ");
              alert(`📧 Email feature coming soon!\n\nJobs: ${emails || "None"}`);
            }}
          >
            📧 Email Candidates
          </button>
          <button 
            className="btn btn-secondary" 
            style={{ padding: "16px", textAlign: "center" }}
            onClick={() => {
              const csv = "Job Title,Location,Type,Salary\n" + 
                jobs.map(j => `${j.title},${j.location},${j.job_type},${j.salary || 'TBD'}`).join("\n");
              const blob = new Blob([csv], { type: "text/csv" });
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "jobs_report.csv";
              a.click();
              alert("✅ Report exported successfully!");
            }}
          >
            📊 Export Report
          </button>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && editingJob && (
        <div className="modal active">
          <div className="modal-content" style={{ maxWidth: "600px" }}>
            <h3 style={{ marginBottom: "20px" }}>✏️ Edit Job</h3>

            <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Job Title</label>
            <input
              className="input"
              value={editData.title}
              onChange={(e) => setEditData({ ...editData, title: e.target.value })}
              placeholder="Job title"
            />

            <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Job Type</label>
            <select
              className="input"
              value={editData.job_type}
              onChange={(e) => setEditData({ ...editData, job_type: e.target.value })}
            >
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>

            <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Location</label>
            <input
              className="input"
              value={editData.location}
              onChange={(e) => setEditData({ ...editData, location: e.target.value })}
              placeholder="Location"
            />

            <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Salary</label>
            <input
              className="input"
              value={editData.salary}
              onChange={(e) => setEditData({ ...editData, salary: e.target.value })}
              placeholder="Salary range"
            />

            <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Description</label>
            <textarea
              className="input"
              value={editData.description}
              onChange={(e) => setEditData({ ...editData, description: e.target.value })}
              placeholder="Job description"
              style={{ minHeight: "100px" }}
            />

            <label style={{ fontWeight: "600", color: "#374151", display: "block", marginBottom: "6px" }}>Requirements</label>
            <textarea
              className="input"
              value={editData.requirements}
              onChange={(e) => setEditData({ ...editData, requirements: e.target.value })}
              placeholder="Requirements"
              style={{ minHeight: "80px" }}
            />

            <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
              <button
                className="btn"
                onClick={() => {
                  setShowEditModal(false);
                  setEditingJob(null);
                }}
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button
                className="btn btn-secondary"
                onClick={handleSaveEdit}
                style={{ flex: 1 }}
              >
                💾 Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Candidates Modal */}
      {showCandidatesModal && (
        <div className="modal active">
          <div className="modal-content" style={{ maxWidth: "700px" }}>
            <h3 style={{ marginBottom: "20px" }}>👥 Candidates for Selected Job</h3>

            {selectedJobCandidates.length === 0 ? (
              <div className="alert info">📭 No candidates for this job yet</div>
            ) : (
              <div style={{ display: "grid", gap: "12px", maxHeight: "400px", overflowY: "auto" }}>
                {selectedJobCandidates.map((candidate, idx) => (
                  <div key={idx} style={{
                    padding: "16px",
                    background: "#f9fafb",
                    borderRadius: "8px",
                    borderLeft: "4px solid #3b82f6"
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                      <div>
                        <strong style={{ display: "block", marginBottom: "6px" }}>
                          {candidate.candidate_name || `Candidate ${candidate.candidate_id}`}
                        </strong>
                        <div className="small" style={{ marginBottom: "8px" }}>
                          📊 Score: {candidate.score || 0}/100
                        </div>
                        <div className="small">
                          Status: <span className="badge primary">{candidate.status || 'reviewed'}</span>
                        </div>
                      </div>
                      <button 
                        className="btn btn-secondary" 
                        style={{ fontSize: "0.85em", padding: "6px 12px" }}
                        onClick={() => alert(`✅ Selected ${candidate.candidate_name || 'Candidate'}!`)}
                      >
                        ✓ Select
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              className="btn"
              onClick={() => setShowCandidatesModal(false)}
              style={{ marginTop: "20px", width: "100%" }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
