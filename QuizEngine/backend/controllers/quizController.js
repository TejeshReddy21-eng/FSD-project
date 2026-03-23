const db = require('../config/db');

// GET /api/quizzes - All active quizzes (users)
const getQuizzes = async (req, res) => {
  try {
    const [quizzes] = await db.execute(
      `SELECT q.*, u.full_name AS created_by_name,
              COUNT(DISTINCT qn.id) AS question_count
       FROM quizzes q
       LEFT JOIN users u ON q.created_by = u.id
       LEFT JOIN questions qn ON qn.quiz_id = q.id
       WHERE q.is_active = 1
       GROUP BY q.id
       ORDER BY q.created_at DESC`
    );
    res.json(quizzes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch quizzes.' });
  }
};

// GET /api/quizzes/all - All quizzes (admin)
const getAllQuizzes = async (req, res) => {
  try {
    const [quizzes] = await db.execute(
      `SELECT q.*, u.full_name AS created_by_name,
              COUNT(DISTINCT qn.id) AS question_count
       FROM quizzes q
       LEFT JOIN users u ON q.created_by = u.id
       LEFT JOIN questions qn ON qn.quiz_id = q.id
       GROUP BY q.id ORDER BY q.created_at DESC`
    );
    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quizzes.' });
  }
};

// GET /api/quizzes/:id/start - Get quiz with randomized questions
const startQuiz = async (req, res) => {
  try {
    const [quizRows] = await db.execute('SELECT * FROM quizzes WHERE id = ? AND is_active = 1', [req.params.id]);
    if (quizRows.length === 0) return res.status(404).json({ message: 'Quiz not found.' });

    const quiz = quizRows[0];
    const [questions] = await db.execute(
      'SELECT id, question_text, marks FROM questions WHERE quiz_id = ? ORDER BY RAND()',
      [quiz.id]
    );

    for (const q of questions) {
      const [opts] = await db.execute(
        'SELECT id, option_text FROM options WHERE question_id = ? ORDER BY RAND()',
        [q.id]
      );
      q.options = opts;
    }

    res.json({ quiz, questions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to start quiz.' });
  }
};

// POST /api/quizzes - Create quiz (admin)
const createQuiz = async (req, res) => {
  try {
    const { title, description, duration_min, pass_percentage } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required.' });

    const [result] = await db.execute(
      'INSERT INTO quizzes (title, description, duration_min, pass_percentage, created_by) VALUES (?,?,?,?,?)',
      [title, description || '', duration_min || 10, pass_percentage || 60, req.user.id]
    );
    res.status(201).json({ message: 'Quiz created!', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create quiz.' });
  }
};

// PUT /api/quizzes/:id - Update quiz (admin)
const updateQuiz = async (req, res) => {
  try {
    const { title, description, duration_min, pass_percentage, is_active } = req.body;
    await db.execute(
      'UPDATE quizzes SET title=?, description=?, duration_min=?, pass_percentage=?, is_active=? WHERE id=?',
      [title, description, duration_min, pass_percentage, is_active ? 1 : 0, req.params.id]
    );
    res.json({ message: 'Quiz updated!' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update quiz.' });
  }
};

// DELETE /api/quizzes/:id - Delete quiz (admin)
const deleteQuiz = async (req, res) => {
  try {
    await db.execute('DELETE FROM quizzes WHERE id = ?', [req.params.id]);
    res.json({ message: 'Quiz deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete quiz.' });
  }
};

// GET /api/quizzes/:id/questions - Get questions for a quiz (admin)
const getQuestions = async (req, res) => {
  try {
    const [questions] = await db.execute(
      'SELECT * FROM questions WHERE quiz_id = ?', [req.params.id]
    );
    for (const q of questions) {
      const [opts] = await db.execute('SELECT * FROM options WHERE question_id = ?', [q.id]);
      q.options = opts;
    }
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch questions.' });
  }
};

// POST /api/quizzes/:id/questions - Add question (admin)
const addQuestion = async (req, res) => {
  try {
    const { question_text, options, correct_index } = req.body;
    if (!question_text || !options || options.length !== 4)
      return res.status(400).json({ message: 'Question and 4 options required.' });

    const [qResult] = await db.execute(
      'INSERT INTO questions (quiz_id, question_text, marks) VALUES (?,?,1)',
      [req.params.id, question_text]
    );
    const questionId = qResult.insertId;

    for (let i = 0; i < options.length; i++) {
      await db.execute(
        'INSERT INTO options (question_id, option_text, is_correct) VALUES (?,?,?)',
        [questionId, options[i], i === correct_index ? 1 : 0]
      );
    }
    res.status(201).json({ message: 'Question added!', id: questionId });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add question.' });
  }
};

// DELETE /api/quizzes/questions/:qid - Delete question (admin)
const deleteQuestion = async (req, res) => {
  try {
    await db.execute('DELETE FROM questions WHERE id = ?', [req.params.qid]);
    res.json({ message: 'Question deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete question.' });
  }
};

module.exports = { getQuizzes, getAllQuizzes, startQuiz, createQuiz, updateQuiz, deleteQuiz, getQuestions, addQuestion, deleteQuestion };
