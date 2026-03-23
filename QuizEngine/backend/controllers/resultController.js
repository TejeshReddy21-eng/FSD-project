const db = require('../config/db');
const PDFDocument = require('pdfkit');

// POST /api/results/submit - Submit quiz answers
const submitQuiz = async (req, res) => {
  try {
    const { quiz_id, answers, time_taken_sec } = req.body;
    // answers = { question_id: option_id, ... }

    const [quizRows] = await db.execute('SELECT * FROM quizzes WHERE id = ?', [quiz_id]);
    if (quizRows.length === 0) return res.status(404).json({ message: 'Quiz not found.' });
    const quiz = quizRows[0];

    // Get all questions for this quiz
    const [questions] = await db.execute('SELECT id FROM questions WHERE quiz_id = ?', [quiz_id]);
    const total = questions.length;
    let correct = 0;

    // Evaluate each answer
    for (const q of questions) {
      const selectedOptionId = answers[q.id];
      if (selectedOptionId) {
        const [optRows] = await db.execute(
          'SELECT is_correct FROM options WHERE id = ? AND question_id = ?',
          [selectedOptionId, q.id]
        );
        if (optRows.length > 0 && optRows[0].is_correct === 1) correct++;
      }
    }

    const scorePercent = total > 0 ? Math.round((correct / total) * 10000) / 100 : 0;
    const passed = scorePercent >= quiz.pass_percentage;

    // Save result
    const [resultInsert] = await db.execute(
      `INSERT INTO results (user_id, quiz_id, total_questions, correct_answers, score_percent, is_passed, time_taken_sec)
       VALUES (?,?,?,?,?,?,?)`,
      [req.user.id, quiz_id, total, correct, scorePercent, passed ? 1 : 0, time_taken_sec || 0]
    );
    const resultId = resultInsert.insertId;

    let certificate = null;
    if (passed) {
      const year = new Date().getFullYear();
      const [countRows] = await db.execute('SELECT COUNT(*) AS cnt FROM certificates');
      const certNo = `CERT-${year}-${String(countRows[0].cnt + 1).padStart(5, '0')}`;

      await db.execute(
        'INSERT INTO certificates (result_id, user_id, quiz_id, certificate_no) VALUES (?,?,?,?)',
        [resultId, req.user.id, quiz_id, certNo]
      );
      certificate = { certificate_no: certNo, result_id: resultId };
    }

    res.json({
      result: { id: resultId, total, correct, scorePercent, passed, time_taken_sec },
      certificate,
      quiz_title: quiz.title
    });
  } catch (err) {
    console.error('Submit error:', err);
    res.status(500).json({ message: 'Failed to submit quiz.' });
  }
};

// GET /api/results/my - User's own history
const getMyResults = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT r.*, q.title AS quiz_title,
              c.certificate_no, c.id AS cert_id
       FROM results r
       JOIN quizzes q ON r.quiz_id = q.id
       LEFT JOIN certificates c ON c.result_id = r.id
       WHERE r.user_id = ?
       ORDER BY r.attempt_date DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch results.' });
  }
};

// GET /api/results/all - All results (admin)
const getAllResults = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT r.*, q.title AS quiz_title, u.full_name AS user_name, u.username,
              c.certificate_no
       FROM results r
       JOIN quizzes q ON r.quiz_id = q.id
       JOIN users u ON r.user_id = u.id
       LEFT JOIN certificates c ON c.result_id = r.id
       ORDER BY r.attempt_date DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch results.' });
  }
};

// GET /api/results/:id/certificate - Download PDF certificate
const downloadCertificate = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT c.*, u.full_name, q.title AS quiz_title, r.score_percent
       FROM certificates c
       JOIN users u ON c.user_id = u.id
       JOIN quizzes q ON c.quiz_id = q.id
       JOIN results r ON c.result_id = r.id
       WHERE c.result_id = ? AND c.user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (rows.length === 0)
      return res.status(404).json({ message: 'Certificate not found.' });

    const cert = rows[0];
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 40 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Certificate_${cert.certificate_no}.pdf"`);
    doc.pipe(res);

    // Background
    doc.rect(0, 0, 842, 595).fill('#0f172a');

    // Gold outer border
    doc.rect(20, 20, 802, 555).lineWidth(4).stroke('#c9a84c');

    // Inner border
    doc.rect(32, 32, 778, 531).lineWidth(1.5).strokeOpacity(0.4).stroke('#c9a84c');

    // Header text
    doc.fillColor('#c9a84c')
       .font('Times-Bold').fontSize(36)
       .text('CERTIFICATE', 40, 70, { align: 'center' });

    doc.fillColor('#94a3b8')
       .font('Times-Italic').fontSize(14)
       .text('OF ACHIEVEMENT', 40, 116, { align: 'center' });

    // Divider
    doc.moveTo(120, 148).lineTo(722, 148)
       .lineWidth(1).strokeOpacity(0.4).stroke('#c9a84c');

    // This certifies that
    doc.fillColor('#94a3b8').font('Times-Italic').fontSize(15)
       .text('This certifies that', 40, 165, { align: 'center' });

    // Name
    doc.fillColor('#ffffff').font('Times-Bold').fontSize(46)
       .text(cert.full_name, 40, 190, { align: 'center' });

    // Name underline
    const nameWidth = 400;
    doc.moveTo((842 - nameWidth) / 2, 248).lineTo((842 + nameWidth) / 2, 248)
       .lineWidth(1).strokeOpacity(0.5).stroke('#c9a84c');

    // Has completed
    doc.fillColor('#94a3b8').font('Times-Italic').fontSize(15)
       .text('has successfully completed the assessment on', 40, 262, { align: 'center' });

    // Quiz title
    doc.fillColor('#e2e8f0').font('Times-Bold').fontSize(26)
       .text(cert.quiz_title, 40, 290, { align: 'center' });

    // Score
    doc.fillColor('#22c55e').font('Times-Bold').fontSize(20)
       .text(`Score: ${parseFloat(cert.score_percent).toFixed(1)}%`, 40, 330, { align: 'center' });

    // Footer dividers
    doc.moveTo(80, 390).lineTo(360, 390)
       .moveTo(482, 390).lineTo(762, 390)
       .lineWidth(0.8).strokeOpacity(0.3).stroke('#c9a84c');

    // Footer info
    const dateStr = new Date(cert.issued_date).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });

    doc.fillColor('#64748b').font('Helvetica').fontSize(10)
       .text('Date Issued', 80, 405, { width: 160, align: 'center' });
    doc.fillColor('#94a3b8').font('Helvetica-Bold').fontSize(11)
       .text(dateStr, 80, 420, { width: 160, align: 'center' });

    doc.fillColor('#64748b').font('Helvetica').fontSize(10)
       .text('Certificate No.', 341, 405, { width: 160, align: 'center' });
    doc.fillColor('#c9a84c').font('Courier-Bold').fontSize(11)
       .text(cert.certificate_no, 341, 420, { width: 160, align: 'center' });

    doc.fillColor('#64748b').font('Helvetica').fontSize(10)
       .text('Issued By', 602, 405, { width: 160, align: 'center' });
    doc.fillColor('#94a3b8').font('Helvetica-Bold').fontSize(11)
       .text('QuizEngine Platform', 602, 420, { width: 160, align: 'center' });

    doc.end();
  } catch (err) {
    console.error('Certificate error:', err);
    res.status(500).json({ message: 'Failed to generate certificate.' });
  }
};

module.exports = { submitQuiz, getMyResults, getAllResults, downloadCertificate };
