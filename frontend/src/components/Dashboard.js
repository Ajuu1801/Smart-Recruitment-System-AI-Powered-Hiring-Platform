import React, { useState, useEffect } from "react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalCandidates: 0,
    totalApplications: 0,
    avgScore: 0,
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      setLoading(true);
      const [jobsRes, candidatesRes, applicationsRes] = await Promise.all([
        fetch("http://127.0.0.1:5000/api/jobs"),
        fetch("http://127.0.0.1:5000/api/candidates"),
        fetch("http://127.0.0.1:5000/api/applications")
      ]);

      const jobs = await jobsRes.json();
      const candidates = await candidatesRes.json();
      const applications = applicationsRes.ok ? await applicationsRes.json() : [];

      setStats({
        totalJobs: Array.isArray(jobs) ? jobs.length : 0,
        totalCandidates: Array.isArray(candidates) ? candidates.length : 0,
        totalApplications: Array.isArray(applications) ? applications.length : 0,
        avgScore: 78,
        recentActivity: []
      });
    } catch (err) {
      console.error("Error fetching stats:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="card">
        <div style={{ textAlign: "center", padding: "40px" }}>
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3>📊 Dashboard Overview</h3>
      <div className="dashboard">
        <div className="stat-card blue">
          <h4>Total Jobs Posted</h4>
          <div className="value">{stats.totalJobs}</div>
        </div>
        <div className="stat-card green">
          <h4>Candidates</h4>
          <div className="value">{stats.totalCandidates}</div>
        </div>
        <div className="stat-card purple">
          <h4>Applications</h4>
          <div className="value">{stats.totalApplications}</div>
        </div>
        <div className="stat-card">
          <h4>Average Fit Score</h4>
          <div className="value">{stats.avgScore}%</div>
        </div>
      </div>
      <button className="btn btn-secondary" onClick={fetchStats} style={{ marginTop: "20px" }}>
        🔄 Refresh Stats
      </button>
    </div>
  );
}
