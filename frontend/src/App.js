import React, { useState, useEffect } from "react";
import "./styles.css";
import Dashboard from "./components/Dashboard";
import RecruiterDashboard from "./components/RecruiterDashboard";
import CreateJob from "./components/CreateJob";
import JobTemplates from "./components/JobTemplates";
import JobList from "./components/JobList";
import ResumeUpload from "./components/ResumeUpload";
import Analyze from "./components/Analyze";
import CandidateRank from "./components/CandidateRank";

function App() {
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [lastResumeId, setLastResumeId] = useState(null);
  const [activeTab, setActiveTab] = useState("recruiter");
  const [refreshKey, setRefreshKey] = useState(0);
  const [templateData, setTemplateData] = useState(null);

  const refreshData = () => {
    setRefreshKey(refreshKey + 1);
  };

  const handleSelectTemplate = (template) => {
    setTemplateData(template);
    setActiveTab("create");
  };

  return (
    <div className="container">
      <div className="header">
        <h1>🚀 Smart Recruitment Platform</h1>
        <p className="small">
          Advanced job matching, candidate ranking, and AI-powered resume analysis
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="tabs">
        <button
          className={`tab ${activeTab === "recruiter" ? "active" : ""}`}
          onClick={() => setActiveTab("recruiter")}
        >
          👔 Recruiter Hub
        </button>
        <button
          className={`tab ${activeTab === "templates" ? "active" : ""}`}
          onClick={() => setActiveTab("templates")}
        >
          📋 Templates
        </button>
        <button
          className={`tab ${activeTab === "create" ? "active" : ""}`}
          onClick={() => setActiveTab("create")}
        >
          ➕ Create Job
        </button>
        <button
          className={`tab ${activeTab === "dashboard" ? "active" : ""}`}
          onClick={() => setActiveTab("dashboard")}
        >
          📊 Dashboard
        </button>
        <button
          className={`tab ${activeTab === "jobs" ? "active" : ""}`}
          onClick={() => setActiveTab("jobs")}
        >
          💼 Jobs & Candidates
        </button>
        <button
          className={`tab ${activeTab === "upload" ? "active" : ""}`}
          onClick={() => setActiveTab("upload")}
        >
          📄 Upload & Analyze
        </button>
        <button
          className={`tab ${activeTab === "ranking" ? "active" : ""}`}
          onClick={() => setActiveTab("ranking")}
        >
          🏆 Ranking
        </button>
      </div>

      {/* Recruiter Hub Tab - ALL-IN-ONE */}
      {activeTab === "recruiter" && (
        <div key={refreshKey}>
          <RecruiterDashboard />
          <div style={{ marginTop: "20px" }}>
            <CreateJob onCreated={refreshData} templateData={templateData} />
          </div>
        </div>
      )}

      {/* Templates Tab */}
      {activeTab === "templates" && (
        <JobTemplates onSelectTemplate={handleSelectTemplate} />
      )}

      {/* Create Job Tab */}
      {activeTab === "create" && (
        <CreateJob onCreated={refreshData} templateData={templateData} />
      )}

      {/* Dashboard Tab */}
      {activeTab === "dashboard" && (
        <div key={refreshKey}>
          <Dashboard />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
            <div>
              <h3 style={{ marginBottom: "12px", paddingLeft: "0" }}>Quick Stats</h3>
              <CreateJob onCreated={refreshData} templateData={templateData} />
            </div>
          </div>
        </div>
      )}

      {/* Jobs & Candidates Tab */}
      {activeTab === "jobs" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px" }}>
          <JobList
            onSelect={(id) => {
              setSelectedJobId(id);
              setActiveTab("ranking");
            }}
            selectedJobId={selectedJobId}
          />
        </div>
      )}

      {/* Upload & Analyze Tab */}
      {activeTab === "upload" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
          <ResumeUpload onUploaded={(id) => setLastResumeId(id)} />
          <Analyze jobIdProp={selectedJobId} resumeIdProp={lastResumeId} />
        </div>
      )}

      {/* Ranking Tab */}
      {activeTab === "ranking" && (
        <CandidateRank jobIdProp={selectedJobId} />
      )}

      {/* Footer */}
      <div
        style={{
          marginTop: "60px",
          padding: "20px",
          textAlign: "center",
          color: "rgba(255,255,255,0.6)",
          fontSize: "0.9em",
          borderTop: "1px solid rgba(255,255,255,0.1)"
        }}
      >
        <p>© 2025 Smart Recruitment Platform • Powered by Advanced AI Matching</p>
        <p style={{ fontSize: "0.85em", margin: "8px 0 0 0" }}>
          Features: Job Templates • Candidate Ranking • Resume Analysis • Application Tracking
        </p>
      </div>
    </div>
  );
}

export default App;
