import React, { useState } from "react";

const JOB_TEMPLATES = [
  {
    id: 1,
    name: "Senior Frontend Developer",
    description: "Looking for an experienced frontend developer with strong React skills to join our growing team.",
    requirements: "React, JavaScript, TypeScript, CSS/Sass, REST APIs, Git, Webpack, Testing libraries",
    jobType: "full-time",
    salary: "$100,000 - $150,000",
    location: "San Francisco, CA"
  },
  {
    id: 2,
    name: "Backend Engineer - Python",
    description: "We need a skilled backend engineer to build scalable APIs and services using Python and Django/Flask.",
    requirements: "Python, Flask/Django, PostgreSQL, Redis, Docker, REST APIs, Linux, Git",
    jobType: "full-time",
    salary: "$95,000 - $140,000",
    location: "Remote"
  },
  {
    id: 3,
    name: "Full Stack Developer",
    description: "Join our team as a full stack developer working on both frontend and backend systems.",
    requirements: "JavaScript, React, Node.js, SQL, MongoDB, Docker, AWS, Git",
    jobType: "full-time",
    salary: "$90,000 - $135,000",
    location: "New York, NY"
  },
  {
    id: 4,
    name: "DevOps Engineer",
    description: "We're looking for a DevOps engineer to manage our infrastructure and CI/CD pipelines.",
    requirements: "Linux, Docker, Kubernetes, AWS/GCP, Jenkins, Terraform, Git",
    jobType: "full-time",
    salary: "$110,000 - $160,000",
    location: "Remote"
  },
  {
    id: 5,
    name: "Product Manager",
    description: "Lead the vision for our product and work with engineering and design teams.",
    requirements: "Product strategy, Data analysis, Roadmap planning, Leadership, Communication",
    jobType: "full-time",
    salary: "$120,000 - $170,000",
    location: "San Francisco, CA"
  }
];

export default function JobTemplates({ onSelectTemplate }) {
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    setShowModal(true);
  };

  const handleUseTemplate = () => {
    onSelectTemplate && onSelectTemplate(selectedTemplate);
    setShowModal(false);
  };

  return (
    <div className="card">
      <h3>📋 Job Templates</h3>
      <p className="small" style={{ marginBottom: "16px" }}>
        Save time by using pre-built job templates. Customize them as needed.
      </p>

      <div className="feature-grid">
        {JOB_TEMPLATES.map((template) => (
          <div
            key={template.id}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              padding: "16px",
              cursor: "pointer",
              transition: "all 0.3s ease",
              background: "#f9fafb"
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-4px)"}
            onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "12px" }}>
              <strong style={{ color: "#111827", fontSize: "1.05em" }}>{template.name}</strong>
              <span className="badge primary" style={{ whiteSpace: "nowrap" }}>
                {template.jobType}
              </span>
            </div>
            
            <div className="small" style={{ marginBottom: "12px", color: "#4b5563" }}>
              {template.description}
            </div>

            <div style={{ display: "flex", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
              <span style={{ fontSize: "0.85em", color: "#6b7280" }}>📍 {template.location}</span>
              <span style={{ fontSize: "0.85em", color: "#6b7280" }}>💰 {template.salary}</span>
            </div>

            <button
              className="btn btn-secondary"
              onClick={() => handleSelectTemplate(template)}
              style={{ width: "100%", fontSize: "0.9em" }}
            >
              ✨ Use This Template
            </button>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && selectedTemplate && (
        <div className="modal active">
          <div className="modal-content">
            <h3 style={{ marginBottom: "16px" }}>Use Template: {selectedTemplate.name}</h3>
            
            <div style={{ background: "#f9fafb", padding: "16px", borderRadius: "10px", marginBottom: "16px" }}>
              <div style={{ marginBottom: "12px" }}>
                <strong style={{ color: "#111827" }}>Description:</strong>
                <p style={{ margin: "8px 0 0 0", color: "#4b5563" }}>{selectedTemplate.description}</p>
              </div>
              
              <div style={{ marginBottom: "12px" }}>
                <strong style={{ color: "#111827" }}>Required Skills:</strong>
                <p style={{ margin: "8px 0 0 0", color: "#4b5563" }}>{selectedTemplate.requirements}</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <small style={{ color: "#6b7280" }}>Job Type</small>
                  <p style={{ margin: "4px 0 0 0", fontWeight: "600" }}>{selectedTemplate.jobType}</p>
                </div>
                <div>
                  <small style={{ color: "#6b7280" }}>Salary Range</small>
                  <p style={{ margin: "4px 0 0 0", fontWeight: "600" }}>{selectedTemplate.salary}</p>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <button className="btn" onClick={() => setShowModal(false)} style={{ flex: 1 }}>
                Cancel
              </button>
              <button className="btn btn-secondary" onClick={handleUseTemplate} style={{ flex: 1 }}>
                ✨ Use Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
