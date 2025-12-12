from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import mysql.connector
import os, time
from dotenv import load_dotenv
from utils import extract_text_from_file, analyze_with_openai

load_dotenv()
app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# ----------------- DB Connection -----------------
def get_db_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST","localhost"),
        user=os.getenv("DB_USER","root"),
        password=os.getenv("DB_PASSWORD",""),
        database=os.getenv("DB_NAME","smart_recruitment"),
        autocommit=False
    )

# ----------------- Health -----------------
@app.get("/api/health")
def health():
    return jsonify({"status":"ok"})

# ----------------- Jobs -----------------
@app.get("/api/jobs")
def api_get_jobs():
    try:
        conn = get_db_connection()
        cur = conn.cursor(dictionary=True)
        cur.execute("SELECT id,title,description,requirements,job_type,salary,location FROM jobs ORDER BY id DESC")
        jobs = cur.fetchall()
        return jsonify(jobs)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close()
        conn.close()

@app.post("/api/jobs")
def api_create_job():
    data = request.get_json() or {}
    title = data.get("title")
    description = data.get("description")
    requirements = data.get("requirements", "")
    job_type = data.get("job_type", "full-time")
    salary = data.get("salary")
    location = data.get("location", "Remote")
    recruiter_id = data.get("recruiter_id", 1)  # Default to recruiter 1 if not provided
    
    if not title or not description:
        return jsonify({"error":"title and description required"}), 400
    
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO jobs (title,description,requirements,job_type,salary,location,recruiter_id) VALUES (%s,%s,%s,%s,%s,%s,%s)",
            (title, description, requirements, job_type, salary, location, recruiter_id)
        )
        conn.commit()
        job_id = cur.lastrowid
        return jsonify({"job_id": job_id, "message": "Job created successfully"}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close()
        conn.close()

@app.put("/api/jobs/<int:job_id>")
def api_update_job(job_id):
    data = request.get_json() or {}
    title = data.get("title")
    description = data.get("description")
    requirements = data.get("requirements", "")
    job_type = data.get("job_type", "full-time")
    salary = data.get("salary")
    location = data.get("location", "Remote")
    
    if not title or not description:
        return jsonify({"error":"title and description required"}), 400
    
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(
            "UPDATE jobs SET title=%s, description=%s, requirements=%s, job_type=%s, salary=%s, location=%s WHERE id=%s",
            (title, description, requirements, job_type, salary, location, job_id)
        )
        conn.commit()
        
        if cur.rowcount == 0:
            return jsonify({"error":"Job not found"}), 404
        
        return jsonify({"message": "Job updated successfully", "job_id": job_id}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close()
        conn.close()

@app.delete("/api/jobs/<int:job_id>")
def api_delete_job(job_id):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Delete related candidate_scores first
        cur.execute("DELETE cs FROM candidate_scores cs JOIN resumes r ON cs.resume_id = r.id WHERE r.candidate_id IN (SELECT DISTINCT candidate_id FROM applications WHERE job_id = %s)", (job_id,))
        
        # Delete related applications
        cur.execute("DELETE FROM applications WHERE job_id = %s", (job_id,))
        
        # Delete the job
        cur.execute("DELETE FROM jobs WHERE id = %s", (job_id,))
        conn.commit()
        
        if cur.rowcount == 0:
            return jsonify({"error":"Job not found"}), 404
        
        return jsonify({"message": "Job deleted successfully"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close()
        conn.close()

# ----------------- Candidates -----------------
@app.get("/api/candidates")
def api_get_candidates():
    try:
        conn = get_db_connection()
        cur = conn.cursor(dictionary=True)
        cur.execute("SELECT id,name,email FROM users WHERE role='candidate'")
        rows = cur.fetchall()
        return jsonify(rows)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close(); conn.close()

# ----------------- Upload Resume -----------------
@app.post("/api/upload")
def api_upload_resume():
    try:
        if "resume" not in request.files:
            return jsonify({"error":"no file part 'resume'"}), 400
        file = request.files["resume"]
        candidate_id = request.form.get("candidate_id")
        if not candidate_id:
            return jsonify({"error":"candidate_id required"}), 400
        if file.filename == "":
            return jsonify({"error":"empty filename"}), 400

        filename = f"{candidate_id}_{int(time.time())}_{file.filename}"
        path = os.path.join(UPLOAD_FOLDER, filename)
        file.save(path)

        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("INSERT INTO resumes (candidate_id, file_path) VALUES (%s,%s)",
                    (candidate_id, path))
        conn.commit()
        return jsonify({"resume_id": cur.lastrowid, "file_path": path}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close(); conn.close()

# ----------------- Analyze Resume -----------------
@app.post("/api/analyze")
def api_analyze_resume():
    try:
        data = request.get_json() or {}
        resume_id = data.get("resume_id")
        job_id = data.get("job_id")
        if not resume_id or not job_id:
            return jsonify({"error":"resume_id and job_id required"}), 400

        conn = get_db_connection()
        cur = conn.cursor(dictionary=True)

        cur.execute("SELECT file_path FROM resumes WHERE id=%s", (resume_id,))
        resume_row = cur.fetchone()
        if not resume_row:
            return jsonify({"error":"resume not found"}), 404

        cur.execute("SELECT description,requirements FROM jobs WHERE id=%s", (job_id,))
        job_row = cur.fetchone()
        if not job_row:
            return jsonify({"error":"job not found"}), 404

        resume_text = extract_text_from_file(resume_row["file_path"])
        result = analyze_with_openai(resume_text, job_row.get("description","") + "\n" + job_row.get("requirements",""))

        cur.execute("INSERT INTO candidate_scores (resume_id, job_id, score, prediction) VALUES (%s,%s,%s,%s)",
                    (resume_id, job_id, result["score"], result["explanation"]))
        conn.commit()
        return jsonify({"score": result["score"], "explanation": result["explanation"]})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close(); conn.close()

# ----------------- Select Candidate -----------------
@app.post("/api/select_candidate")
def api_select_candidate():
    try:
        data = request.get_json() or {}
        candidate_id = data.get("candidate_id")
        job_id = data.get("job_id")
        if not candidate_id or not job_id:
            return jsonify({"error":"candidate_id and job_id required"}), 400

        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO applications (candidate_id, job_id, status) VALUES (%s, %s, 'applied') ON DUPLICATE KEY UPDATE status='applied'",
            (candidate_id, job_id)
        )
        conn.commit()
        return jsonify({"message":"Candidate selected successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close(); conn.close()

# ----------------- Job Candidates Endpoint -----------------
@app.get("/api/job/<int:job_id>/candidates")
def api_job_candidates(job_id):
    try:
        conn = get_db_connection()
        cur = conn.cursor(dictionary=True)
        
        # Get candidates and their scores for this job
        cur.execute("""
            SELECT DISTINCT u.id, u.name, u.email, cs.score, cs.prediction
            FROM users u
            LEFT JOIN resumes r ON u.id = r.candidate_id
            LEFT JOIN candidate_scores cs ON r.id = cs.resume_id AND cs.job_id = %s
            WHERE u.role = 'candidate'
            ORDER BY cs.score DESC
        """, (job_id,))
        
        candidates = cur.fetchall()
        return jsonify(candidates)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close(); conn.close()

# ----------------- Applications Endpoint -----------------
@app.get("/api/applications")
def api_get_applications():
    try:
        conn = get_db_connection()
        cur = conn.cursor(dictionary=True)
        cur.execute("""
            SELECT a.id, a.candidate_id, a.job_id, a.status, u.name, j.title
            FROM applications a
            JOIN users u ON a.candidate_id = u.id
            JOIN jobs j ON a.job_id = j.id
            ORDER BY a.id DESC
        """)
        applications = cur.fetchall()
        return jsonify(applications)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close(); conn.close()

# ----------------- Serve uploads -----------------
@app.get("/uploads/<path:filename>")
def serve_upload(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)

# ----------------- Run -----------------
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
