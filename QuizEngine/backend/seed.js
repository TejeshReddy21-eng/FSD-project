/**
 * seed.js — Run ONCE after setting up the database
 * Usage: node seed.js
 * This creates admin + sample users and quizzes with proper bcrypt passwords
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db     = require('./config/db');

async function seed() {
  console.log('🌱 Seeding QuizEngine database...\n');

  // Clear existing data (order matters due to FK constraints)
  await db.execute('SET FOREIGN_KEY_CHECKS=0');
  for (const t of ['certificates','results','options','questions','quizzes','users']) {
    await db.execute(`TRUNCATE TABLE ${t}`);
    console.log(`  🗑  Cleared ${t}`);
  }
  await db.execute('SET FOREIGN_KEY_CHECKS=1');
  console.log('');

  // Create users
  const adminHash = await bcrypt.hash('admin123', 10);
  const userHash  = await bcrypt.hash('test123',  10);

  const [a] = await db.execute(
    "INSERT INTO users (full_name,email,username,password,role) VALUES (?,?,?,?,?)",
    ['Administrator','admin@quizengine.com','admin',adminHash,'admin']
  );
  const adminId = a.insertId;

  const users = [
    ['Alice Johnson',  'alice@test.com', 'alice'],
    ['Bob Smith',      'bob@test.com',   'bob'],
    ['Carol Williams', 'carol@test.com', 'carol'],
  ];
  for (const [name, email, uname] of users) {
    await db.execute(
      "INSERT INTO users (full_name,email,username,password) VALUES (?,?,?,?)",
      [name, email, uname, userHash]
    );
    console.log(`  👤 Created user: ${uname}`);
  }

  // Create quizzes
  const quizzes = [
    { title:'JavaScript Fundamentals', desc:'Test your core JavaScript knowledge including ES6+, closures, and async programming.', duration:15, pass:60 },
    { title:'HTML & CSS Basics',        desc:'Covers HTML5 semantic elements, CSS flexbox, grid layouts, and responsive design.',  duration:10, pass:60 },
    { title:'Node.js & Express APIs',   desc:'Backend development with Node.js, Express routing, middleware, and REST APIs.',      duration:20, pass:70 },
  ];

  for (const q of quizzes) {
    const [r] = await db.execute(
      "INSERT INTO quizzes (title,description,duration_min,pass_percentage,created_by) VALUES (?,?,?,?,?)",
      [q.title, q.desc, q.duration, q.pass, adminId]
    );
    q.id = r.insertId;
    console.log(`  📚 Created quiz: ${q.title}`);
  }

  // Quiz 1 — JavaScript
  const jsQuestions = [
    { q:'Which keyword declares a block-scoped variable in JavaScript?', opts:['var','let','define','set'], correct:1 },
    { q:'What does the === operator check?', opts:['Only value equality','Value AND type equality','Reference equality','Type only'], correct:1 },
    { q:'Which method converts a JSON string to an object?', opts:['JSON.parse()','JSON.stringify()','JSON.convert()','JSON.decode()'], correct:0 },
    { q:'What is the output of typeof null?', opts:['null','undefined','object','string'], correct:2 },
    { q:'Which array method returns a NEW array with transformed elements?', opts:['forEach()','filter()','map()','reduce()'], correct:2 },
  ];

  // Quiz 2 — HTML/CSS
  const htmlQuestions = [
    { q:'Which HTML tag creates the largest heading?', opts:['<h6>','<h1>','<heading>','<head>'], correct:1 },
    { q:'What does CSS stand for?', opts:['Colorful Style Sheets','Creative Style Sheets','Cascading Style Sheets','Computer Style Sheets'], correct:2 },
    { q:'Which CSS property changes text color?', opts:['font-color','text-color','color','foreground-color'], correct:2 },
    { q:'Which HTML attribute provides a unique identifier?', opts:['class','id','name','key'], correct:1 },
    { q:'What is the correct CSS for a flexbox container?', opts:['display: flex-box','display: flexbox','display: flex','flex: display'], correct:2 },
  ];

  // Quiz 3 — Node.js
  const nodeQuestions = [
    { q:'Which function creates an Express application?', opts:['express.create()','new Express()','express()','Express.init()'], correct:2 },
    { q:'What does req.params contain in Express?', opts:['Query string values','Route parameters','Request body','Request headers'], correct:1 },
    { q:'Which HTTP method fully replaces a resource?', opts:['POST','PATCH','PUT','UPDATE'], correct:2 },
    { q:'What is middleware in Express?', opts:['A route handler only','A database connector','A function with req, res, and next access','An HTTP method'], correct:2 },
    { q:'Which npm package connects Node.js to MySQL efficiently?', opts:['mysql-node','mysql2','node-mysql','db-mysql'], correct:1 },
  ];

  const allQSets = [
    [quizzes[0].id, jsQuestions],
    [quizzes[1].id, htmlQuestions],
    [quizzes[2].id, nodeQuestions],
  ];

  for (const [quizId, qs] of allQSets) {
    for (const item of qs) {
      const [qr] = await db.execute(
        "INSERT INTO questions (quiz_id,question_text,marks) VALUES (?,?,1)",
        [quizId, item.q]
      );
      for (let i = 0; i < item.opts.length; i++) {
        await db.execute(
          "INSERT INTO options (question_id,option_text,is_correct) VALUES (?,?,?)",
          [qr.insertId, item.opts[i], i === item.correct ? 1 : 0]
        );
      }
    }
    console.log(`  ❓ Added 5 questions to quiz ${quizId}`);
  }

  console.log('\n✅ Seed complete!\n');
  console.log('Login credentials:');
  console.log('  Admin  → username: admin  | password: admin123');
  console.log('  User   → username: alice  | password: test123');
  console.log('  User   → username: bob    | password: test123');
  process.exit(0);
}

seed().catch(err => { console.error('❌ Seed failed:', err.message); process.exit(1); });
