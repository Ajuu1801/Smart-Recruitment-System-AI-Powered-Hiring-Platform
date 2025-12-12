# run this once to ensure tables + sample data exist
import mysql.connector
import os
from dotenv import load_dotenv

load_dotenv()

cnx = mysql.connector.connect(
    host=os.getenv("DB_HOST", "localhost"),
    user=os.getenv("DB_USER", "root"),
    password=os.getenv("DB_PASSWORD", ""),
)
cursor = cnx.cursor()
cursor.execute("CREATE DATABASE IF NOT EXISTS smart_recruitment")
cursor.execute("USE smart_recruitment")

# create tables (idempotent) - Updated schema
cursor.execute("""
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255),
    role ENUM('candidate','recruiter') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)
""")
cursor.execute("""
CREATE TABLE IF NOT EXISTS jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description LONGTEXT NOT NULL,
    requirements TEXT,
    job_type VARCHAR(50) DEFAULT 'full-time',
    salary VARCHAR(100),
    location VARCHAR(100) DEFAULT 'Remote',
    recruiter_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (recruiter_id) REFERENCES users(id) ON DELETE CASCADE
)
""")
cursor.execute("""
CREATE TABLE IF NOT EXISTS resumes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    candidate_id INT NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (candidate_id) REFERENCES users(id) ON DELETE CASCADE
)
""")
cursor.execute("""
CREATE TABLE IF NOT EXISTS candidate_scores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resume_id INT NOT NULL,
    job_id INT NOT NULL,
    score FLOAT DEFAULT 0,
    prediction LONGTEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_resume_job (resume_id, job_id),
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
)
""")
cursor.execute("""
CREATE TABLE IF NOT EXISTS applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    candidate_id INT NOT NULL,
    job_id INT NOT NULL,
    status ENUM('applied','reviewed','interviewed','hired','rejected') DEFAULT 'applied',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_candidate_job (candidate_id, job_id),
    FOREIGN KEY (candidate_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
)
""")

# Create indexes for better performance
try:
    cursor.execute("CREATE INDEX idx_user_role ON users(role)")
except:
    pass
try:
    cursor.execute("CREATE INDEX idx_job_recruiter ON jobs(recruiter_id)")
except:
    pass
try:
    cursor.execute("CREATE INDEX idx_resume_candidate ON resumes(candidate_id)")
except:
    pass

# insert sample users (ignore errors if already present)
print("📝 Creating sample users...")
try:
    cursor.execute("INSERT INTO users (name,email,password,role) VALUES (%s,%s,%s,%s)",
                   ("Admin Recruiter","recruiter@company.com","pass123","recruiter"))
    cursor.execute("INSERT INTO users (name,email,password,role) VALUES (%s,%s,%s,%s)",
                   ("Alice Candidate","alice@example.com","pass123","candidate"))
    cursor.execute("INSERT INTO users (name,email,password,role) VALUES (%s,%s,%s,%s)",
                   ("Bob Candidate","bob@example.com","pass123","candidate"))
    cnx.commit()
    print("✅ Sample users created")
except Exception as e:
    cnx.rollback()
    print(f"⚠️ Users might already exist: {e}")

# insert sample jobs if none exist
print("📝 Creating sample jobs...")
cursor.execute("SELECT COUNT(*) AS cnt FROM jobs")
job_count = cursor.fetchone()[0]
if job_count == 0:
    jobs = [
        ("Senior React Developer", "We are looking for an experienced React developer...", "React, JavaScript, TypeScript", "full-time", "$100,000 - $150,000", "San Francisco, CA", 1),
        ("Python Backend Engineer", "Build scalable backend systems using Python...", "Python, Flask, MySQL", "full-time", "$90,000 - $130,000", "Remote", 1),
        ("Full Stack Developer", "Looking for a full stack developer...", "JavaScript, React, Node.js, SQL", "full-time", "$85,000 - $125,000", "New York, NY", 1)
    ]
    for title, desc, req, jtype, sal, loc, rid in jobs:
        cursor.execute(
            "INSERT INTO jobs (title,description,requirements,job_type,salary,location,recruiter_id) VALUES (%s,%s,%s,%s,%s,%s,%s)",
            (title, desc, req, jtype, sal, loc, rid)
        )
    cnx.commit()
    print(f"✅ {len(jobs)} sample jobs created")
else:
    print(f"⚠️ {job_count} jobs already exist")

print("\n✅ Database initialization completed!")
cursor.close()
cnx.close()
