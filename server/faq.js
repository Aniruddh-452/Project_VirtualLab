// server/faq.js
// Predefined FAQ Knowledge Base & Intelligent Keyword/Semantic Matcher
// Answers ONLY from verified FAQ entries (no hallucination).

const FAQ_CATEGORIES = [
  { id: "all", label: "All Topics" },
  { id: "experiments", label: "Experiments" },
  { id: "procedures", label: "Procedures" },
  { id: "equipment", label: "Tools & Simulators" },
  { id: "theory", label: "Theory" },
  { id: "troubleshooting", label: "Troubleshooting" }
];

const FAQS = [
  // ---------- EXPERIMENTS ----------
  {
    id: "exp-available-labs",
    category: "experiments",
    question: "What labs and programming languages are available in SAASC Virtual Lab?",
    keywords: ["labs", "languages", "subjects", "curriculum", "programs", "c", "python", "java", "html", "sql", "8085", "dsa", "php", "r", "bash", "ai", "ml"],
    answer:
      "SAASC Virtual Lab includes 12 CS Labs (120 built-in programs) organized by degree and semester:\n" +
      "• BSc CS I: C Lab, HTML & CSS Lab (Sem 1), Python Lab (Sem 2)\n" +
      "• BSc CS II: Java Lab, DSA Lab (Sem 3), PHP Lab (Sem 4)\n" +
      "• BSc CS III: R Lab (Sem 5), SQL Lab (Sem 6)\n" +
      "• MSc CS I: Linux Bash Lab (Sem 1), Fullstack Lab (Sem 2)\n" +
      "• MSc CS II: AI & ML Lab (Sem 3), Microprocessor 8085 Lab (Sem 4)"
  },
  {
    id: "exp-sql-tables",
    category: "experiments",
    question: "Which tables can I query in the SQL Lab experiments?",
    keywords: ["sql", "tables", "database", "college_students", "college_courses", "college_enrollments", "sqlite", "sandbox"],
    answer:
      "The SQL Lab runs on a safe local SQLite Sandbox with three pre-populated college tables:\n" +
      "1. college_students (id, name, department, year, cgpa, ...)\n" +
      "2. college_courses (id, code, title, credits, ...)\n" +
      "3. college_enrollments (id, student_id, course_id, grade, ...)\n" +
      "System tables (like student_users, staff_users, or submissions) are blocked for security."
  },
  {
    id: "exp-8085-programs",
    category: "experiments",
    question: "How do Microprocessor 8085 Lab experiments work?",
    keywords: ["8085", "microprocessor", "assembly", "simulator", "registers", "mvi", "add", "hlt", "memory"],
    answer:
      "In the Microprocessor 8085 Lab (MSc CS II · Sem 4), you write 8085 assembly instructions (like MVI A, 05H; MVI B, 03H; ADD B; STA 2050H; HLT). The built-in 8085 Simulator executes your instructions and displays live register values (A, B, C, D, E, H, L, PC, SP), CPU flags (S, Z, AC, P, CY), and memory contents."
  },
  {
    id: "exp-dsa-visualizer",
    category: "experiments",
    question: "What can I do in the DSA Lab?",
    keywords: ["dsa", "data structures", "algorithms", "visualizer", "sorting", "stack", "queue", "tree", "graph", "linked list"],
    answer:
      "The DSA Lab (BSc CS II · Sem 3) combines code execution with an interactive DSA Visualizer. You can run standard C/C++/Python/Java implementations of sorting, searching, stacks, queues, linked lists, and trees, and step through visual animations to see how elements move."
  },

  // ---------- PROCEDURES ----------
  {
    id: "proc-run-code",
    category: "procedures",
    question: "How do I run a lab program and provide input (stdin)?",
    keywords: ["run", "execute", "compile", "stdin", "input", "scanf", "output", "terminal", "console"],
    answer:
      "1. Open any lab from your dashboard and select a program (or create a custom file).\n" +
      "2. Edit the code in the Monaco Editor.\n" +
      "3. For programs that read input (like scanf or input()), either type values in the Stdin box before clicking Run, or use the Live Interactive Terminal to type input while the program is running."
  },
  {
    id: "proc-submit-record",
    category: "procedures",
    question: "How do I submit my lab record to Staff for marks?",
    keywords: ["submit", "record", "assignment", "marks", "grade", "staff", "faculty", "upload"],
    answer:
      "1. Write and test your program in the Lab Editor until you get the expected output.\n" +
      "2. Click 'Submit Record' (or 'Submit to Staff') inside the lab workspace.\n" +
      "3. Your code, output, and timestamp are saved to the database so your Staff/Faculty can inspect the code and assign marks."
  },
  {
    id: "proc-take-quiz",
    category: "procedures",
    question: "How do lab quizzes work and where can I see my score?",
    keywords: ["quiz", "mcq", "test", "score", "marks", "answers", "viva"],
    answer:
      "Each lab has a built-in Quiz section with multiple-choice questions related to that lab's concepts. Select your answers and click Submit Quiz to see your score immediately. Your quiz history and scores are saved under your Student profile and visible to Staff."
  },
  {
    id: "proc-save-files",
    category: "procedures",
    question: "Can I save my own custom code files?",
    keywords: ["save", "custom", "file", "files", "create", "delete", "download", "local"],
    answer:
      "Yes! Inside the Lab Editor, you can create and save custom files per lab (stored in the database), or export/work with local folders. Saved files appear in your lab file list so you can reopen or delete them anytime."
  },

  // ---------- TOOLS & SIMULATORS (EQUIPMENT) ----------
  {
    id: "eq-editor-features",
    category: "equipment",
    question: "What features does the Virtual Lab Code Editor have?",
    keywords: ["editor", "monaco", "ide", "syntax", "highlighting", "autocomplete", "tools"],
    answer:
      "The Virtual Lab uses the Monaco Editor (the same editor engine as VS Code), providing syntax highlighting, auto-indentation, bracket matching, line numbers, and language-specific templates for C, Python, Java, HTML/CSS, PHP, R, SQL, Bash, and 8085 Assembly."
  },
  {
    id: "eq-execution-engine",
    category: "equipment",
    question: "How does the Virtual Lab compile and run code?",
    keywords: ["compiler", "engine", "wandbox", "local", "gcc", "python3", "java", "preview", "sandbox"],
    answer:
      "• C, C++, Python, Java, PHP, R, and Bash run through the server's local compiler/interpreter (when installed) or the Wandbox cloud compiler API.\n" +
      "• HTML/CSS/JS runs directly in a live sandboxed browser Preview pane.\n" +
      "• SQL runs in the local SQLite Sandbox.\n" +
      "• 8085 Assembly runs in the built-in 8085 Microprocessor Simulator."
  },
  {
    id: "eq-portals",
    category: "equipment",
    question: "What is the difference between Student, Staff, and Admin portals?",
    keywords: ["portal", "student", "staff", "admin", "role", "switch", "menu", "hamburger"],
    answer:
      "Click the ☰ menu button in the top-left corner to switch portals:\n" +
      "• Student Portal: Run labs, use simulators, take quizzes, and submit records.\n" +
      "• Staff / Faculty Portal: View student submissions by class/semester, inspect code, and give marks.\n" +
      "• Admin Portal: View all 3 user databases (students.db, staff.db, admin.db), manage users, and inspect audit logs."
  },

  // ---------- THEORY ----------
  {
    id: "thy-c-pointers",
    category: "theory",
    question: "What is the difference between a variable and a pointer in C?",
    keywords: ["pointer", "pointers", "address", "memory", "c", "dereference", "&", "*"],
    answer:
      "A normal variable stores a value directly (e.g., int a = 10;), while a pointer stores the memory address of another variable (e.g., int *p = &a;). Using & gives the address of a variable, and using * (dereference) reads or modifies the value stored at that address—useful for call-by-reference like swapping two numbers."
  },
  {
    id: "thy-dsa-complexity",
    category: "theory",
    question: "What does Big-O time complexity mean in DSA?",
    keywords: ["big-o", "complexity", "time", "space", "o(n)", "o(log n)", "o(n^2)", "algorithm", "dsa"],
    answer:
      "Big-O notation describes how an algorithm's runtime or memory grows as input size (n) increases:\n" +
      "• O(1): Constant time (e.g., array index lookup)\n" +
      "• O(log n): Logarithmic (e.g., Binary Search)\n" +
      "• O(n): Linear (e.g., Linear Search)\n" +
      "• O(n log n): Efficient sorting (Merge Sort, Quick Sort average)\n" +
      "• O(n²): Nested loops (Bubble Sort, Selection Sort)"
  },
  {
    id: "thy-sql-select-join",
    category: "theory",
    question: "How do SELECT, WHERE, and JOIN work in SQL?",
    keywords: ["select", "where", "join", "inner join", "group by", "sql", "query", "theory"],
    answer:
      "• SELECT chooses which columns to display.\n" +
      "• WHERE filters rows matching a condition (e.g., WHERE cgpa >= 8.0).\n" +
      "• JOIN combines rows from two tables using a related key (e.g., JOIN college_enrollments ON college_students.id = college_enrollments.student_id)."
  },
  {
    id: "thy-8085-flags",
    category: "theory",
    question: "What are the 5 status flags in the 8085 Microprocessor?",
    keywords: ["flags", "8085", "zero", "carry", "sign", "parity", "auxiliary", "psw"],
    answer:
      "The 8085 Microprocessor has 5 condition flags updated after arithmetic/logic operations:\n" +
      "• S (Sign): Set to 1 if the result's MSB (bit 7) is 1 (negative in 2's complement).\n" +
      "• Z (Zero): Set to 1 if the result is 00H.\n" +
      "• AC (Auxiliary Carry): Set when there is a carry from bit 3 to bit 4 (used in BCD).\n" +
      "• P (Parity): Set to 1 if the result has an even number of 1-bits.\n" +
      "• CY (Carry): Set when an addition produces a carry out of bit 7 or subtraction needs a borrow."
  },

  // ---------- TROUBLESHOOTING ----------
  {
    id: "trb-500-error",
    category: "troubleshooting",
    question: "Why do I get 'Request failed with status code 500' when logging in?",
    keywords: ["500", "status code 500", "login error", "server", "backend", "crash", "connect"],
    answer:
      "A 500 error during login usually means the backend Express server on port 5000 is not running or failed to start. Make sure both the backend (port 5000) and frontend (port 5173) are running via start.bat or 'docker compose up'. Also check that port 5000 is not blocked."
  },
  {
    id: "trb-stdin-hang",
    category: "troubleshooting",
    question: "Why does my C/Python/Java program seem stuck or output garbage for scanf/input?",
    keywords: ["stuck", "hang", "timeout", "garbage", "scanf", "input", "waiting", "eof"],
    answer:
      "If your program uses scanf(), cin, Scanner, or input() without receiving data, it waits for input or reads uninitialized values. Enter the required test values in the Stdin box (separated by spaces or newlines) BEFORE clicking Run, or use the Live Interactive Terminal to type input interactively."
  },
  {
    id: "trb-sql-forbidden",
    category: "troubleshooting",
    question: "Why does SQL Lab say 'SQL Lab sandbox only allows queries on college_* tables'?",
    keywords: ["forbidden", "only allows", "sql error", "sandbox", "student_users", "blocked"],
    answer:
      "For security, the SQL Lab sandbox blocks access to authentication and system tables (like student_users, staff_users, admin_users, submissions, or audit_logs). Only query the three practice tables: college_students, college_courses, and college_enrollments."
  },
  {
    id: "trb-session-expired",
    category: "troubleshooting",
    question: "Why am I asked to log in again after refreshing the page?",
    keywords: ["refresh", "reload", "session", "expired", "logout", "token", "login again"],
    answer:
      "By design, SAASC Virtual Lab keeps your session token strictly in memory (never in localStorage) for security. Refreshing or closing the browser tab clears the session, so you simply sign in again on the login screen."
  },
  {
    id: "trb-register-unique",
    category: "troubleshooting",
    question: "What does 'Email or ID is already registered in this database' mean?",
    keywords: ["unique", "already registered", "duplicate", "409", "register", "signup"],
    answer:
      "Each Roll No / Staff ID / Admin ID and email must be unique within its portal database. If you already registered, switch from the Register tab to the Login tab and sign in with your existing ID/email and password."
  }
];

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
  "do", "does", "did", "can", "could", "will", "would", "should", "may",
  "i", "me", "my", "we", "you", "your", "it", "its", "this", "that",
  "in", "on", "at", "to", "for", "of", "with", "by", "from", "and", "or",
  "what", "how", "why", "where", "when", "which", "who", "please", "tell", "explain"
]);

const SYNONYMS = {
  signin: "login",
  "sign": "login",
  signup: "register",
  account: "register",
  error: "troubleshooting",
  bug: "troubleshooting",
  issue: "troubleshooting",
  problem: "troubleshooting",
  fail: "troubleshooting",
  failed: "troubleshooting",
  crash: "troubleshooting",
  execute: "run",
  compile: "run",
  assignment: "submit",
  upload: "submit",
  grade: "marks",
  grading: "marks",
  score: "marks",
  mcq: "quiz",
  test: "quiz",
  viva: "quiz",
  assembly: "8085",
  microprocessor: "8085",
  db: "sql",
  database: "sql",
  query: "sql"
};

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9_+*]+/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => SYNONYMS[t] || t)
    .filter((t) => !STOP_WORDS.has(t));
}

function scoreFaq(query, queryTokens, faq) {
  const qLower = query.toLowerCase().trim();
  const faqQTokens = new Set(tokenize(faq.question));
  const faqKwTokens = new Set(faq.keywords.flatMap((k) => tokenize(k)));
  const faqAnsTokens = new Set(tokenize(faq.answer));

  let score = 0;

  // Exact or substring question match
  if (faq.question.toLowerCase() === qLower) score += 100;
  else if (qLower.length >= 5 && faq.question.toLowerCase().includes(qLower)) score += 25;

  // Token overlap with weighted importance
  for (const tok of queryTokens) {
    if (faqKwTokens.has(tok)) score += 6;
    if (faqQTokens.has(tok)) score += 5;
    if (faqAnsTokens.has(tok)) score += 2;
  }

  // Exact multi-word keyword phrase bonus
  for (const kw of faq.keywords) {
    if (kw.includes(" ") && qLower.includes(kw.toLowerCase())) {
      score += 10;
    }
  }

  // Normalize slightly by query length to avoid long queries falsely matching weak entries
  const coverage = queryTokens.length > 0 ? score / Math.max(1, queryTokens.length) : 0;
  return { score, coverage };
}

function getSuggestedQuestions(category = "all", limit = 5) {
  const pool = category && category !== "all"
    ? FAQS.filter((f) => f.category === category)
    : FAQS;
  return pool.slice(0, limit).map((f) => ({
    id: f.id,
    category: f.category,
    question: f.question
  }));
}

function answerFaqQuestion(questionText) {
  const query = String(questionText || "").trim();
  if (!query) {
    return {
      matched: false,
      answer: "Please type a question about labs, procedures, tools, theory, or troubleshooting.",
      category: null,
      suggestions: getSuggestedQuestions("all", 4)
    };
  }

  // Friendly greeting response when user says hi/hello/help
  if (/^(hi|hello|hlo|hey|hola|namaste|good\s*(morning|afternoon|evening)|help)(\s+ai)?(\s+can\s+you\s+help\s+me)?[!?.]*$/i.test(query)) {
    return {
      matched: true,
      faqId: "greeting",
      category: "procedures",
      question: query,
      answer:
        "Hello! Yes, I'm here to help you with SAASC Virtual Lab.\n" +
        "You can ask me about:\n" +
        "• Lab Experiments (C, Python, Java, HTML, SQL, DSA, 8085)\n" +
        "• Procedures (Running code, Stdin input, Submitting records, Quizzes)\n" +
        "• Tools & Simulators (Monaco Editor, 8085 Simulator, SQLite Sandbox)\n" +
        "• CS Theory & Troubleshooting (500 errors, session/login issues)",
      suggestions: getSuggestedQuestions("all", 4)
    };
  }

  const queryTokens = tokenize(query);
  const ranked = FAQS.map((faq) => {
    const { score, coverage } = scoreFaq(query, queryTokens, faq);
    return { faq, score, coverage };
  }).sort((a, b) => b.score - a.score);

  const best = ranked[0];
  // Require meaningful signal so unrelated questions trigger the safe fallback
  const isConfident = best && best.score >= 6 && best.coverage >= 2.5;

  if (!isConfident) {
    return {
      matched: false,
      answer:
        "I couldn't find an exact match in the Virtual Lab FAQ knowledge base for that question. " +
        "I can only answer based on verified Virtual Lab FAQs (experiments, procedures, tools/simulators, theory, and troubleshooting).\n\n" +
        "Try one of the suggested questions below or rephrase with keywords like C, SQL, 8085, submit, quiz, or 500 error.",
      category: null,
      suggestions: getSuggestedQuestions("all", 4)
    };
  }

  const related = ranked
    .slice(1)
    .filter((r) => r.faq.category === best.faq.category || r.score >= 6)
    .slice(0, 3)
    .map((r) => ({ id: r.faq.id, category: r.faq.category, question: r.faq.question }));

  return {
    matched: true,
    faqId: best.faq.id,
    category: best.faq.category,
    question: best.faq.question,
    answer: best.faq.answer,
    suggestions: related
  };
}

module.exports = {
  FAQ_CATEGORIES,
  FAQS,
  getSuggestedQuestions,
  answerFaqQuestion
};
