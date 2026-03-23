# 🧠 QuizEngine — Full-Stack Quiz Application

A complete quiz/exam platform built with **React** (frontend) + **Node.js/Express** (backend) + **MySQL** (database).

---

## 📁 Project Structure

```
QuizEngine/
├── backend/                  ← Node.js REST API (Port 5000)
│   ├── config/
│   │   └── db.js             ← MySQL connection pool
│   ├── controllers/
│   │   ├── authController.js ← Register / Login logic
│   │   ├── quizController.js ← Quiz CRUD + question management
│   │   └── resultController.js ← Submit quiz, get results
│   ├── middleware/
│   │   └── auth.js           ← JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js
│   │   ├── quizzes.js
│   │   └── results.js
│   ├── .env.example          ← Copy to .env and fill values
│   ├── package.json
│   ├── seed.js               ← Seeds sample data into DB
│   └── server.js             ← App entry point
│
├── frontend/                 ← React App (Port 3000)
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── assets/
│   │   │   └── styles.css
│   │   ├── context/
│   │   │   └── AuthContext.js ← Global auth state (React Context)
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js      ← User: list of available quizzes
│   │   │   ├── TakeQuiz.js       ← Timed quiz-taking interface
│   │   │   ├── Result.js         ← Score & pass/fail result page
│   │   │   ├── History.js        ← User's past quiz attempts
│   │   │   └── AdminDashboard.js ← Admin: manage quizzes/questions
│   │   ├── services/
│   │   │   └── api.js            ← Axios API wrapper
│   │   ├── App.js                ← Routes + protected route logic
│   │   └── index.js
│   └── package.json
│
└── database/
    └── schema.sql            ← MySQL tables definition
```

---

## 🛠️ Tech Stack

| Layer    | Technology                                      |
|----------|-------------------------------------------------|
| Frontend | React 18, React Router 6, Axios, React-Toastify |
| Backend  | Node.js, Express 4, JWT, bcryptjs, PDFKit       |
| Database | MySQL 8 (via `mysql2` driver)                   |
| Dev Tool | Nodemon                                         |

---

## ✅ Prerequisites

Make sure these are installed on your machine:

- **Node.js** v18+ → https://nodejs.org
- **npm** (comes with Node.js)
- **MySQL** 8.0+ → https://dev.mysql.com/downloads/

Verify:
```bash
node -v     # should print v18.x.x or higher
npm -v
mysql --version
```

---

## 🚀 How to Run the Project

### Step 1 — Set Up the Database

Open MySQL (CLI or Workbench) and run the schema file:

```bash
mysql -u root -p < database/schema.sql
```

This creates the `quizengine_db` database and all tables.

---

### Step 2 — Configure the Backend

```bash
cd backend
cp .env.example .env
```

Open `.env` and fill in your MySQL credentials:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_actual_mysql_password
DB_NAME=quizengine_db

JWT_SECRET=any_long_random_secret_string_here
JWT_EXPIRES_IN=7d
```

---

### Step 3 — Install Backend Dependencies & Seed Data

```bash
cd backend
npm install
node seed.js      # loads sample quizzes and an admin user
```

The seed script creates:
- **Admin user**: `admin@quiz.com` / `admin123`
- **Sample user**: `user@quiz.com` / `user123`
- Sample quizzes with questions and options

---

### Step 4 — Start the Backend Server

```bash
# In the backend/ folder:
npm run dev       # development mode with auto-reload (nodemon)
# OR
npm start         # production mode
```

You should see:
```
🚀 QuizEngine backend running on http://localhost:5000
📊 API health: http://localhost:5000/api/health
```

Test it: open `http://localhost:5000/api/health` in your browser.

---

### Step 5 — Install & Start the Frontend

Open a **new terminal window**:

```bash
cd frontend
npm install
npm start
```

The React app will open automatically at **http://localhost:3000**

---

## 🎮 Using the App

| Role  | Email             | Password  | Access                            |
|-------|-------------------|-----------|-----------------------------------|
| Admin | admin@quiz.com    | admin123  | Manage quizzes, questions, reports |
| User  | user@quiz.com     | user123   | Take quizzes, view history        |

### User Flow:
1. Register or log in as a user
2. See available quizzes on the Dashboard
3. Click a quiz → timed quiz-taking interface
4. Submit → see your score and pass/fail result
5. Check History to see all past attempts

### Admin Flow:
1. Log in as admin
2. Create/edit quizzes and questions
3. View all user results and reports

---

## 🔌 API Endpoints

### Auth
| Method | URL                   | Description         |
|--------|-----------------------|---------------------|
| POST   | `/api/auth/register`  | Register a new user |
| POST   | `/api/auth/login`     | Login, returns JWT  |
| GET    | `/api/auth/me`        | Get current user    |

### Quizzes (require JWT)
| Method | URL                         | Description              |
|--------|-----------------------------|--------------------------|
| GET    | `/api/quizzes`              | List active quizzes      |
| GET    | `/api/quizzes/:id`          | Get quiz with questions  |
| POST   | `/api/quizzes`              | Create quiz (admin only) |
| PUT    | `/api/quizzes/:id`          | Update quiz (admin only) |
| DELETE | `/api/quizzes/:id`          | Delete quiz (admin only) |

### Results (require JWT)
| Method | URL                    | Description              |
|--------|------------------------|--------------------------|
| POST   | `/api/results/submit`  | Submit quiz answers      |
| GET    | `/api/results/history` | Get user's result history|
| GET    | `/api/results/all`     | All results (admin only) |

---

## 🔧 Troubleshooting

**"Cannot connect to database"**
- Make sure MySQL service is running: `sudo service mysql start` (Linux) or check System Preferences (Mac)
- Check your `.env` credentials are correct

**"Port 5000 already in use"**
- Change `PORT=5001` in your `.env` file
- Update `proxy` in `frontend/package.json` to `http://localhost:5001`

**Frontend shows blank page or network error**
- Make sure the backend is running on port 5000 before starting the frontend
- Check browser console (F12) for error messages

**npm install fails**
- Try `npm install --legacy-peer-deps`

---

## 📦 Running Both Servers Together (Optional)

Install `concurrently`:
```bash
npm install -g concurrently
```

From the project root, create a `package.json`:
```json
{
  "scripts": {
    "dev": "concurrently \"cd backend && npm run dev\" \"cd frontend && npm start\""
  }
}
```

Then run: `npm run dev`

---

## 📝 Notes

- The frontend uses a **proxy** to `http://localhost:5000` (set in `frontend/package.json`), so API calls from React don't need the full URL.
- JWT tokens are stored in `localStorage` and sent via `Authorization: Bearer <token>` headers.
- Passwords are hashed with bcrypt before storing in the database.
- PDF certificate generation is available via PDFKit when a user passes a quiz.
