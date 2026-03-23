-- ============================================================
-- QuizEngine Database — Tables Only
-- Run this in MySQL Workbench or CLI:
--   mysql -u root -p < schema.sql
-- Then seed data: cd backend && node seed.js
-- ============================================================

CREATE DATABASE IF NOT EXISTS quizengine_db;
USE quizengine_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    full_name   VARCHAR(100) NOT NULL,
    email       VARCHAR(100) NOT NULL UNIQUE,
    username    VARCHAR(50)  NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    phone       VARCHAR(15),
    role        ENUM('user','admin') DEFAULT 'user',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_active   TINYINT(1) DEFAULT 1
);

-- Quizzes table
CREATE TABLE IF NOT EXISTS quizzes (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    title           VARCHAR(200) NOT NULL,
    description     TEXT,
    duration_min    INT NOT NULL DEFAULT 10,
    pass_percentage INT NOT NULL DEFAULT 60,
    created_by      INT,
    is_active       TINYINT(1) DEFAULT 1,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id       INT NOT NULL,
    question_text TEXT NOT NULL,
    marks         INT NOT NULL DEFAULT 1,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

-- Options table
CREATE TABLE IF NOT EXISTS options (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    question_id INT NOT NULL,
    option_text VARCHAR(500) NOT NULL,
    is_correct  TINYINT(1) DEFAULT 0,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- Results table
CREATE TABLE IF NOT EXISTS results (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL,
    quiz_id         INT NOT NULL,
    total_questions INT NOT NULL,
    correct_answers INT NOT NULL,
    score_percent   DECIMAL(5,2) NOT NULL,
    is_passed       TINYINT(1) NOT NULL,
    time_taken_sec  INT DEFAULT 0,
    attempt_date    DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

-- Certificates table
CREATE TABLE IF NOT EXISTS certificates (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    result_id       INT NOT NULL UNIQUE,
    user_id         INT NOT NULL,
    quiz_id         INT NOT NULL,
    certificate_no  VARCHAR(50) NOT NULL UNIQUE,
    issued_date     DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (result_id) REFERENCES results(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
    FOREIGN KEY (quiz_id)   REFERENCES quizzes(id) ON DELETE CASCADE
);

-- ============================================================
-- SAMPLE DATA
-- ============================================================

-- Admin user (password: admin123)
INSERT INTO users (full_name, email, username, password, role) VALUES
('Administrator', 'admin@quizengine.com', 'admin',
 '$2b$10$rOvHd9VHxoJdkQ3YWVrfPuTQKl9rBr8LgJkI3WMdPb0bGQFJXzDFG', 'admin');

-- Test users (password: test123)
INSERT INTO users (full_name, email, username, password) VALUES
('Alice Johnson',  'alice@test.com', 'alice', '$2b$10$rOvHd9VHxoJdkQ3YWVrfPuTQKl9rBr8LgJkI3WMdPb0bGQFJXzDFG'),
('Bob Smith',      'bob@test.com',   'bob',   '$2b$10$rOvHd9VHxoJdkQ3YWVrfPuTQKl9rBr8LgJkI3WMdPb0bGQFJXzDFG');

-- Quizzes
INSERT INTO quizzes (title, description, duration_min, pass_percentage, created_by) VALUES
('JavaScript Fundamentals', 'Test your core JavaScript knowledge including ES6+, async programming, and DOM manipulation.', 15, 60, 1),
('HTML & CSS Basics',       'Covers HTML5 semantic elements, CSS flexbox, grid, and responsive design.', 10, 60, 1),
('Node.js & Express',       'Backend development with Node.js, Express routing, middleware, and REST APIs.', 20, 70, 1);

-- Quiz 1 Questions
INSERT INTO questions (quiz_id, question_text, marks) VALUES
(1, 'Which keyword declares a block-scoped variable in JavaScript?', 1),
(1, 'What does the "===" operator check?', 1),
(1, 'Which method converts a JSON string to an object?', 1),
(1, 'What is the output of typeof null?', 1),
(1, 'Which array method returns a new array with transformed elements?', 1);

INSERT INTO options (question_id, option_text, is_correct) VALUES
(1,'var',0),(1,'let',1),(1,'define',0),(1,'set',0),
(2,'Only value equality',0),(2,'Value and type equality',1),(2,'Reference equality',0),(2,'Type only',0),
(3,'JSON.parse()',1),(3,'JSON.stringify()',0),(3,'JSON.convert()',0),(3,'JSON.decode()',0),
(4,'null',0),(4,'undefined',0),(4,'object',1),(4,'string',0),
(5,'forEach()',0),(5,'filter()',0),(5,'map()',1),(5,'reduce()',0);

-- Quiz 2 Questions
INSERT INTO questions (quiz_id, question_text, marks) VALUES
(2, 'Which HTML tag is used for the largest heading?', 1),
(2, 'What does CSS stand for?', 1),
(2, 'Which property is used to change the text color in CSS?', 1),
(2, 'Which HTML attribute specifies a unique identifier?', 1),
(2, 'What is the correct CSS syntax for flexbox container?', 1);

INSERT INTO options (question_id, option_text, is_correct) VALUES
(6,'<h6>',0),(6,'<h1>',1),(6,'<heading>',0),(6,'<head>',0),
(7,'Colorful Style Sheets',0),(7,'Creative Style Sheets',0),(7,'Cascading Style Sheets',1),(7,'Computer Style Sheets',0),
(8,'font-color',0),(8,'text-color',0),(8,'color',1),(8,'foreground-color',0),
(9,'class',0),(9,'id',1),(9,'name',0),(9,'key',0),
(10,'display: flex-box',0),(10,'display: flexbox',0),(10,'display: flex',1),(10,'flex: display',0);

-- Quiz 3 Questions  
INSERT INTO questions (quiz_id, question_text, marks) VALUES
(3, 'Which function creates an Express application?', 1),
(3, 'What does req.params contain in Express?', 1),
(3, 'Which HTTP method is used to update a resource (full update)?', 1),
(3, 'What is middleware in Express?', 1),
(3, 'Which module is used to connect Node.js with MySQL?', 1);

INSERT INTO options (question_id, option_text, is_correct) VALUES
(11,'express.create()',0),(11,'new Express()',0),(11,'express()',1),(11,'Express.init()',0),
(12,'Query string parameters',0),(12,'Route parameters',1),(12,'Request body',0),(12,'Request headers',0),
(13,'POST',0),(13,'PATCH',0),(13,'PUT',1),(13,'UPDATE',0),
(14,'A route handler',0),(14,'A database connector',0),(14,'A function with access to req, res, and next',1),(14,'An HTTP method',0),
(15,'mysql-node',0),(15,'mysql2',1),(15,'node-mysql',0),(15,'db-mysql',0);
