# 📚 API Documentation

## Base URL
```
http://127.0.0.1:5000/api
```

## Health Check

### GET /api/health
Check if the backend is running.

**Response (200 OK):**
```json
{
  "status": "ok"
}
```

---

## Jobs Management

### GET /api/jobs
Get all job postings.

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "title": "Senior React Developer",
    "description": "We are looking for...",
    "requirements": "React, JavaScript, TypeScript",
    "job_type": "full-time",
    "salary": "$100,000 - $150,000",
    "location": "San Francisco, CA"
  }
]
```

---

### POST /api/jobs
Create a new job posting.

**Request Body:**
```json
{
  "title": "Senior React Developer",
  "description": "We are looking for an experienced React developer...",
  "requirements": "React, JavaScript, TypeScript, REST APIs",
  "job_type": "full-time",
  "salary": "$100,000 - $150,000",
  "location": "San Francisco, CA",
  "recruiter_id": 1
}
```

**Required Fields:**
- `title` (string)
- `description` (string)

**Optional Fields:**
- `requirements` (string) - comma-separated skills
- `job_type` (enum) - "full-time", "part-time", "contract", "internship"
- `salary` (string) - e.g., "$80,000 - $120,000"
- `location` (string) - default: "Remote"
- `recruiter_id` (integer) - default: 1

**Response (201 Created):**
```json
{
  "job_id": 1,
  "message": "Job created successfully"
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "title and description required"
}
```

---

## Candidates Management

### GET /api/candidates
Get all candidates.

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "name": "Alice Johnson",
    "email": "alice@example.com"
  },
  {
    "id": 2,
    "name": "Bob Smith",
    "email": "bob@example.com"
  }
]
```

---

## Resume Management

### POST /api/upload
Upload a resume for a candidate.

**Request:**
- Content-Type: `multipart/form-data`
- Fields:
  - `resume` (file) - PDF, TXT, DOC, or DOCX
  - `candidate_id` (integer)

**Example (using curl):**
```bash
curl -X POST http://127.0.0.1:5000/api/upload \
  -F "resume=@resume.pdf" \
  -F "candidate_id=1"
```

**Response (201 Created):**
```json
{
  "resume_id": 5,
  "file_path": "/path/to/uploads/1_1702345678_resume.pdf"
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "candidate_id required"
}
```

---

## Resume Analysis & Matching

### POST /api/analyze
Analyze a resume against a job posting and get a match score.

**Request Body:**
```json
{
  "resume_id": 5,
  "job_id": 1
}
```

**Required Fields:**
- `resume_id` (integer)
- `job_id` (integer)

**Response (200 OK):**
```json
{
  "score": 85,
  "explanation": "Strong match. The candidate has extensive React experience and familiarity with TypeScript. However, missing some specific requirements like REST API design patterns."
}
```

**Score Range:** 0-100
- 80+ : Excellent Match
- 60-79 : Good Match
- Below 60 : Fair Match

**Error Responses:**

404 Not Found:
```json
{
  "error": "resume not found"
}
```

400 Bad Request:
```json
{
  "error": "resume_id and job_id required"
}
```

---

## Candidate Selection

### POST /api/select_candidate
Mark a candidate as selected/applied for a job.

**Request Body:**
```json
{
  "candidate_id": 1,
  "job_id": 1
}
```

**Required Fields:**
- `candidate_id` (integer)
- `job_id` (integer)

**Response (200 OK):**
```json
{
  "message": "Candidate selected successfully"
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "candidate_id and job_id required"
}
```

---

## Candidate Ranking

### GET /api/job/{job_id}/candidates
Get all candidates for a specific job, ranked by match score.

**Path Parameters:**
- `job_id` (integer) - The job ID

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "score": 92,
    "prediction": "Excellent match..."
  },
  {
    "id": 2,
    "name": "Bob Smith",
    "email": "bob@example.com",
    "score": 75,
    "prediction": "Good match..."
  }
]
```

**Note:** Candidates are ordered by score (highest first). If no analysis done yet, score will be null.

---

## Applications Management

### GET /api/applications
Get all applications across all jobs.

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "candidate_id": 1,
    "job_id": 1,
    "status": "applied",
    "name": "Alice Johnson",
    "title": "Senior React Developer"
  },
  {
    "id": 2,
    "candidate_id": 2,
    "job_id": 1,
    "status": "interviewed",
    "name": "Bob Smith",
    "title": "Senior React Developer"
  }
]
```

**Status Values:**
- `applied` - Initial application
- `reviewed` - Application reviewed
- `interviewed` - Candidate interviewed
- `hired` - Candidate hired
- `rejected` - Application rejected

---

## Error Handling

All endpoints return proper HTTP status codes:

| Code | Meaning |
|------|---------|
| 200 | OK - Success |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid input |
| 404 | Not Found - Resource not found |
| 500 | Internal Server Error - Backend error |

---

## Example Workflow

1. **Create a Job**
   ```bash
   POST /api/jobs
   ```

2. **Get all Jobs**
   ```bash
   GET /api/jobs
   ```
   Note the `job_id` from the response.

3. **Upload a Resume**
   ```bash
   POST /api/upload
   ```
   Note the `resume_id` from the response.

4. **Analyze Resume Against Job**
   ```bash
   POST /api/analyze
   {
     "resume_id": <resume_id>,
     "job_id": <job_id>
   }
   ```

5. **Get Ranked Candidates for Job**
   ```bash
   GET /api/job/<job_id>/candidates
   ```

6. **Select a Candidate**
   ```bash
   POST /api/select_candidate
   {
     "candidate_id": <candidate_id>,
     "job_id": <job_id>
   }
   ```

7. **View all Applications**
   ```bash
   GET /api/applications
   ```

---

## Rate Limiting & Constraints

- Maximum file upload size: 10 MB
- Supported file formats: PDF, TXT, DOC, DOCX
- Database timeout: 30 seconds per query
- Concurrent connections: Handled by MySQL connector pool

---

## Authentication (Future)

Currently, no authentication is required. In production, implement:
- JWT token-based authentication
- Role-based access control (RBAC)
- User session management

---

## CORS Policy

Currently allows all origins (`*`) for development. In production, restrict to:
```python
CORS(app, resources={r"/api/*": {
    "origins": ["https://yourdomain.com"],
    "methods": ["GET", "POST", "PUT", "DELETE"],
    "allow_headers": ["Content-Type"]
}})
```

---

## Common Issues & Solutions

### 500 Error on Job Creation
- Check that recruiter_id user exists in database
- Verify database connection settings in `.env`
- Check MySQL logs for constraint violations

### 404 on Resume Analysis
- Verify resume_id exists in database
- Verify job_id exists in database
- Check that resume file is accessible on disk

### CORS Errors from Frontend
- Ensure backend is running on `http://127.0.0.1:5000`
- Check CORS headers in response
- Clear browser cache and try again

---

For more help, check TROUBLESHOOTING.md
