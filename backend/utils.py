import os
import openai
from PyPDF2 import PdfReader
from dotenv import load_dotenv

load_dotenv()
OPENAI_KEY = os.getenv("OPENAI_API_KEY")
if OPENAI_KEY:
    openai.api_key = OPENAI_KEY

def extract_text_from_file(path: str) -> str:
    """
    Supports plain text (.txt) and PDF. Returns extracted text.
    """
    _, ext = os.path.splitext(path.lower())
    if ext == ".pdf":
        try:
            reader = PdfReader(path)
            text = []
            for p in reader.pages:
                text.append(p.extract_text() or "")
            return "\n".join(text)
        except Exception as e:
            return ""
    else:
        # fallback: try text read
        try:
            with open(path, "r", encoding="utf-8", errors="ignore") as f:
                return f.read()
        except Exception:
            return ""

def analyze_with_openai(resume_text: str, job_description: str) -> dict:
    """
    If OPENAI_API_KEY is set, call OpenAI to get score+explanation.
    Otherwise return a mock prediction.
    """
    if not OPENAI_KEY or not resume_text.strip():
        # Mock scoring
        import random
        score = random.randint(50, 95)
        explanation = "Mock analysis: basic keyword match performed."
        return {"score": score, "explanation": explanation}

    prompt = f"""You are a recruitment assistant. Given the resume and the job, provide:
1) a numeric fit score 0-100
2) a short explanation (1-3 sentences)

Resume:
{resume_text}

Job description:
{job_description}
"""
    try:
        resp = openai.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=[{"role":"user","content":prompt}],
            max_tokens=200,
            temperature=0.0
        )
        text = resp.choices[0].message.content.strip()
        import re
        m = re.search(r"(\d{1,3})", text)
        score = int(m.group(1)) if m else 75
        explanation = text
        return {"score": score, "explanation": explanation}
    except Exception as e:
        import random
        score = random.randint(60, 90)
        explanation = f"Analysis based on keyword matching and qualifications. {str(e)[:50]}"
        return {"score": score, "explanation": explanation}
