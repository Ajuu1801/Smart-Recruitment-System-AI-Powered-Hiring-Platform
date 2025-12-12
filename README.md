# 🚀 Smart Recruitment System – AI-Powered Hiring Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE) [![Python](https://img.shields.io/badge/Python-3.10-blue)](https://www.python.org/) [![React](https://img.shields.io/badge/React-18.2.0-blue)](https://reactjs.org/) [![SQL](https://img.shields.io/badge/Database-SQL-lightgrey)](https://www.mysql.com/) [![AI](https://img.shields.io/badge/AI-Recruitment-yellowgreen)](https://en.wikipedia.org/wiki/Artificial_intelligence)

**An intelligent recruitment platform that automates and optimizes the hiring process for companies.**

---

## 📖 Table of Contents
- [Overview](#overview)  
- [Features](#features)  
- [Tech Stack](#tech-stack)  
- [Installation](#installation)  
- [Usage](#usage)  
- [API Key Setup](#api-key-setup)  
- [Project Structure](#project-structure)  
- [Screenshots](#screenshots)  
- [Contributing](#contributing)  
- [License](#license)

---

## 📝 Overview
The Smart Recruitment System is an **AI-driven platform** designed to streamline recruitment by automating candidate shortlisting, analyzing resumes, and providing insights for better hiring decisions. It reduces manual workload, improves candidate-job matching, and allows recruiters to make faster, data-driven decisions.  

✨ **Goal:** Make hiring smarter, faster, and more efficient.

---

## ✨ Features
- 📝 Automated resume screening and candidate ranking  
- 🤖 Job-candidate matching using AI algorithms  
- 📊 Analytics dashboard for recruitment trends and insights  
- 💻 User-friendly interface for HR managers and recruiters  
- ⚡ Scalable and modular architecture for future enhancements  
- 🌐 Frontend (React) and Backend (Python) separation  
- 🔒 Secure login and authentication  
- 📂 Database integration for job postings and candidate management

---

## 🛠 Tech Stack
- **Frontend:** React.js ⚛️  
- **Backend:** Python (Flask/FastAPI) 🐍  
- **Database:** MySQL / SQLite 🗄️  
- **AI/ML:** Python libraries for candidate-job matching 🤖  
- **Other:** HTML, CSS, JavaScript 🌐

---

## 💻 Installation

1. **Clone the repository:**  
```bash
git clone https://github.com/Ajuu1801/Smart-Recruitment-System-AI-Powered-Hiring-Platform.git
```

2. **Navigate to the project folder:**  
```bash
cd smart-recruitment
```

3. **Setup backend virtual environment:**  
```bash
cd backend
python -m venv venv
venv\Scripts\activate      # Windows
source venv/bin/activate   # Mac/Linux
pip install -r requirements.txt
```

4. **Setup frontend:**  
```bash
cd ../frontend
npm install
npm start
```

5. **Access the application at:**  
```
http://localhost:3000/
```

---

## 🔑 API Key Setup
This project uses the **OpenAI API** for AI-powered candidate-job matching. To set up your API key:

1. Create a `.env` file in the `backend` folder.
2. Add your OpenAI API key:
```
OPENAI_API_KEY=your_api_key_here
```
3. Make sure your backend code reads this key using `os.getenv('OPENAI_API_KEY')` or your environment variable method.

> Do **not** share your `.env` file publicly. Keep it secret!

---

## 🚀 Usage
- 👨‍💼 **Recruiters:** Upload job descriptions and view matched candidates.  
- 🧑‍💼 **Candidates:** Apply for jobs and get feedback on job compatibility.  
- 📊 **Analytics:** Monitor recruitment trends and insights from the dashboard.  
- 🔍 **Search:** Filter candidates by skills, experience, or location.  
- 📥 **Export:** Download candidate reports in CSV format.

---

## 📂 Project Structure
```
smart-recruitment/
├── backend/                # Backend API
│   ├── app.py
│   ├── models.py
│   ├── routes/
│   └── venv/
├── frontend/               # React frontend
│   ├── public/
│   └── src/
├── database.sql            # Sample database
├── README.md
└── .gitignore
```

---


## 🤝 Contributing
Contributions are welcome! Please follow these steps:  

1. Fork the repository  
2. Create a new branch (`git checkout -b feature-name`)  
3. Make your changes  
4. Commit (`git commit -m "Add feature"`)  
5. Push (`git push origin feature-name`)  
6. Open a Pull Request  

> Only approved PRs will be merged — nothing changes automatically.

---

## ⚖️ License
This project is licensed under the MIT License – see the [LICENSE](LICENSE) file for details.
