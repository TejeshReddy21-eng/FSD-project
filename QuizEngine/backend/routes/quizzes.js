const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getQuizzes, getAllQuizzes, startQuiz,
  createQuiz, updateQuiz, deleteQuiz,
  getQuestions, addQuestion, deleteQuestion
} = require('../controllers/quizController');

// User routes
router.get('/',              protect, getQuizzes);
router.get('/:id/start',     protect, startQuiz);

// Admin routes
router.get('/admin/all',     protect, adminOnly, getAllQuizzes);
router.post('/',             protect, adminOnly, createQuiz);
router.put('/:id',           protect, adminOnly, updateQuiz);
router.delete('/:id',        protect, adminOnly, deleteQuiz);
router.get('/:id/questions', protect, adminOnly, getQuestions);
router.post('/:id/questions',protect, adminOnly, addQuestion);
router.delete('/questions/:qid', protect, adminOnly, deleteQuestion);

module.exports = router;
