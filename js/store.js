/**
 * Quiz Platform State & Database Store
 * Implements LocalStorage persistence with seeded initial data.
 */

const STORAGE_KEYS = {
  USERS: 'quiz_users',
  QUIZZES: 'quiz_data',
  ATTEMPTS: 'quiz_attempts',
  CURRENT_USER: 'quiz_current_user'
};

// Seed Users
const DEFAULT_USERS = [
  { id: 'u1', username: 'admin', password: 'password123', name: 'Platform Admin', role: 'admin' },
  { id: 'u2', username: 'student', password: 'password123', name: 'Alex Johnson', role: 'student' },
  { id: 'u3', username: 'maria', password: 'password123', name: 'Maria Gonzalez', role: 'student' },
  { id: 'u4', username: 'dev_user', password: 'password123', name: 'Sarah Connor', role: 'student' }
];

// Seed Quizzes
const DEFAULT_QUIZZES = [
  {
    id: 'q1',
    title: 'Modern Web Development (HTML/CSS/JS)',
    description: 'Test your understanding of core web technologies including CSS layouts, Flexbox/Grid, and modern ES6+ Javascript features.',
    category: 'Programming',
    duration: 10, // minutes
    pointsPerQuestion: 4,
    negativeMarks: 1, // -1 for incorrect
    questions: [
      {
        id: 'q1_1',
        questionText: 'Which of the following is NOT a valid CSS display property value?',
        options: ['flex', 'grid', 'inline-grid', 'absolute-center'],
        correctOption: 3,
        explanation: "'absolute-center' is not a valid CSS display value. Centering absolute items is done using position, transforms, or Flexbox/Grid properties."
      },
      {
        id: 'q1_2',
        questionText: 'What is the output of: console.log(typeof NaN);',
        options: ['"number"', '"nan"', '"undefined"', '"object"'],
        correctOption: 0,
        explanation: "NaN stands for 'Not-a-Number', but its data type is actually a number in JavaScript."
      },
      {
        id: 'q1_3',
        questionText: 'Which keyword is used to declare block-scoped variables in modern JavaScript?',
        options: ['var', 'let', 'const', 'Both let and const'],
        correctOption: 3,
        explanation: "Both 'let' and 'const' declare block-scoped variables, whereas 'var' is function-scoped."
      },
      {
        id: 'q1_4',
        questionText: 'What does the CSS property flex-shrink: 0 do?',
        options: [
          'Prevents the flex item from shrinking when space is tight.',
          'Forces the flex item to shrink twice as fast.',
          'Sets the item height to zero.',
          'Hides the flex container.'
        ],
        correctOption: 0,
        explanation: "flex-shrink controls how a flex item shrinks relative to others. Setting it to 0 prevents it from shrinking altogether."
      },
      {
        id: 'q1_5',
        questionText: 'Which array method in JS returns a new array with all elements that pass a test?',
        options: ['map()', 'filter()', 'forEach()', 'reduce()'],
        correctOption: 1,
        explanation: "filter() creates a shallow copy of a portion of a given array, filtered down to just the elements from the given array that pass the test."
      }
    ]
  },
  {
    id: 'q2',
    title: 'Data Structures & Algorithms Basics',
    description: 'An assessment covering core algorithms, time complexity (Big O notation), and fundamental data structures like stacks, queues, and trees.',
    category: 'Computer Science',
    duration: 15, // minutes
    pointsPerQuestion: 4,
    negativeMarks: 1,
    questions: [
      {
        id: 'q2_1',
        questionText: 'What is the worst-case time complexity of searching in a standard Binary Search Tree (BST)?',
        options: ['O(log n)', 'O(1)', 'O(n)', 'O(n log n)'],
        correctOption: 2,
        explanation: "In the worst case (skewed tree resembling a linked list), searching in a BST takes O(n) time."
      },
      {
        id: 'q2_2',
        questionText: 'Which data structure works on the LIFO (Last In First Out) principle?',
        options: ['Queue', 'Stack', 'Linked List', 'Hash Map'],
        correctOption: 1,
        explanation: "Stacks operate on LIFO, meaning the last element added is the first one removed."
      },
      {
        id: 'q2_3',
        questionText: 'What is the time complexity of inserting an item at the beginning of a singly linked list?',
        options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
        correctOption: 0,
        explanation: "Inserting at the beginning of a singly linked list requires adjusting pointers and does not depend on list size, hence O(1)."
      },
      {
        id: 'q2_4',
        questionText: 'Which sorting algorithm has a guaranteed worst-case time complexity of O(n log n)?',
        options: ['Bubble Sort', 'Insertion Sort', 'Quick Sort', 'Merge Sort'],
        correctOption: 3,
        explanation: "Merge Sort uses a divide-and-conquer strategy resulting in a guaranteed O(n log n) time complexity in all cases."
      }
    ]
  },
  {
    id: 'q3',
    title: 'General Technical Aptitude',
    description: 'Test your quantitative logic, pattern matching, and analytical problem-solving skills.',
    category: 'Aptitude',
    duration: 5,
    pointsPerQuestion: 5,
    negativeMarks: 2, // -2 for incorrect!
    questions: [
      {
        id: 'q3_1',
        questionText: 'Find the next number in the series: 2, 6, 12, 20, 30, ...',
        options: ['40', '42', '44', '46'],
        correctOption: 1,
        explanation: "The differences between successive terms are 4, 6, 8, 10... the next difference must be 12. 30 + 12 = 42."
      },
      {
        id: 'q3_2',
        questionText: 'If a clock shows 3:15, what is the angle between the hour and minute hands?',
        options: ['0 degrees', '7.5 degrees', '15 degrees', '22.5 degrees'],
        correctOption: 1,
        explanation: "Each minute, the minute hand moves 6 degrees, and the hour hand moves 0.5 degrees. At 3:15, the minute hand is at 90 degrees, and the hour hand has moved 15 * 0.5 = 7.5 degrees past 90. Thus, the angle is 7.5 degrees."
      },
      {
        id: 'q3_3',
        questionText: 'A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost?',
        options: ['$0.10', '$0.05', '$0.15', '$0.08'],
        correctOption: 1,
        explanation: "Let ball cost x. Bat is x + 1. Total = x + (x + 1) = 1.10 => 2x + 1 = 1.10 => 2x = 0.10 => x = 0.05. The ball costs $0.05."
      }
    ]
  }
];

// Seed Attempts
const DEFAULT_ATTEMPTS = [
  {
    id: 'a1',
    userId: 'u3', // maria
    username: 'maria',
    quizId: 'q1',
    quizTitle: 'Modern Web Development (HTML/CSS/JS)',
    score: 15, // 4 correct (+16), 1 incorrect (-1)
    maxScore: 20,
    correctCount: 4,
    incorrectCount: 1,
    unansweredCount: 0,
    timeTaken: 240, // 4 minutes
    timestamp: Date.now() - 3600000 * 2, // 2 hours ago
    answers: { 'q1_1': 3, 'q1_2': 0, 'q1_3': 3, 'q1_4': 0, 'q1_5': 0 } // Q5 was incorrect
  },
  {
    id: 'a2',
    userId: 'u4', // dev_user (Sarah)
    username: 'dev_user',
    quizId: 'q1',
    quizTitle: 'Modern Web Development (HTML/CSS/JS)',
    score: 20, // 5 correct
    maxScore: 20,
    correctCount: 5,
    incorrectCount: 0,
    unansweredCount: 0,
    timeTaken: 180, // 3 minutes
    timestamp: Date.now() - 3600000, // 1 hour ago
    answers: { 'q1_1': 3, 'q1_2': 0, 'q1_3': 3, 'q1_4': 0, 'q1_5': 1 }
  },
  {
    id: 'a3',
    userId: 'u3', // maria
    username: 'maria',
    quizId: 'q2',
    quizTitle: 'Data Structures & Algorithms Basics',
    score: 11, // 3 correct (+12), 1 incorrect (-1)
    maxScore: 16,
    correctCount: 3,
    incorrectCount: 1,
    unansweredCount: 0,
    timeTaken: 480, // 8 minutes
    timestamp: Date.now() - 1800000, // 30 mins ago
    answers: { 'q2_1': 2, 'q2_2': 1, 'q2_3': 0, 'q2_4': 2 } // Q4 incorrect
  }
];

export const StateStore = {
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.QUIZZES)) {
      localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(DEFAULT_QUIZZES));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ATTEMPTS)) {
      localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(DEFAULT_ATTEMPTS));
    }
  },

  // Auth Operations
  getCurrentUser() {
    const userStr = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return userStr ? JSON.parse(userStr) : null;
  },

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  getUsers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
  },

  registerUser(username, name, password, role = 'student') {
    const users = this.getUsers();
    if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
      throw new Error('Username already exists');
    }
    const newUser = {
      id: 'u_' + Math.random().toString(36).substr(2, 9),
      username,
      name,
      password,
      role
    };
    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    return newUser;
  },

  loginUser(username, password) {
    const users = this.getUsers();
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
    if (!user) {
      throw new Error('Invalid username or password');
    }
    this.setCurrentUser(user);
    return user;
  },

  logout() {
    this.setCurrentUser(null);
  },

  // Quiz Operations
  getQuizzes() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.QUIZZES) || '[]');
  },

  getQuizById(id) {
    const quizzes = this.getQuizzes();
    return quizzes.find(q => q.id === id) || null;
  },

  saveQuiz(quizData) {
    const quizzes = this.getQuizzes();
    if (quizData.id) {
      // Edit
      const index = quizzes.findIndex(q => q.id === quizData.id);
      if (index !== -1) {
        quizzes[index] = { ...quizzes[index], ...quizData };
      } else {
        throw new Error('Quiz not found');
      }
    } else {
      // Add
      quizData.id = 'q_' + Math.random().toString(36).substr(2, 9);
      if (!quizData.questions) quizData.questions = [];
      quizzes.push(quizData);
    }
    localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(quizzes));
    return quizData;
  },

  deleteQuiz(id) {
    let quizzes = this.getQuizzes();
    quizzes = quizzes.filter(q => q.id !== id);
    localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(quizzes));
    
    // Clean up attempts for this quiz
    let attempts = this.getAttempts();
    attempts = attempts.filter(a => a.quizId !== id);
    localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(attempts));
  },

  // Question Operations
  addQuestionToQuiz(quizId, questionData) {
    const quizzes = this.getQuizzes();
    const quizIndex = quizzes.findIndex(q => q.id === quizId);
    if (quizIndex === -1) throw new Error('Quiz not found');
    
    if (!questionData.id) {
      questionData.id = 'qn_' + Math.random().toString(36).substr(2, 9);
    }
    
    quizzes[quizIndex].questions.push(questionData);
    localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(quizzes));
    return questionData;
  },

  updateQuestionInQuiz(quizId, questionId, questionData) {
    const quizzes = this.getQuizzes();
    const quizIndex = quizzes.findIndex(q => q.id === quizId);
    if (quizIndex === -1) throw new Error('Quiz not found');
    
    const questionIndex = quizzes[quizIndex].questions.findIndex(q => q.id === questionId);
    if (questionIndex === -1) throw new Error('Question not found');
    
    quizzes[quizIndex].questions[questionIndex] = {
      ...quizzes[quizIndex].questions[questionIndex],
      ...questionData,
      id: questionId // secure ID
    };
    
    localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(quizzes));
  },

  deleteQuestionFromQuiz(quizId, questionId) {
    const quizzes = this.getQuizzes();
    const quizIndex = quizzes.findIndex(q => q.id === quizId);
    if (quizIndex === -1) throw new Error('Quiz not found');
    
    quizzes[quizIndex].questions = quizzes[quizIndex].questions.filter(q => q.id !== questionId);
    localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(quizzes));
  },

  // Attempt Operations
  getAttempts() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTEMPTS) || '[]');
  },

  getAttemptsForUser(userId) {
    const attempts = this.getAttempts();
    return attempts.filter(a => a.userId === userId).sort((a, b) => b.timestamp - a.timestamp);
  },

  saveAttempt(attemptData) {
    const attempts = this.getAttempts();
    attemptData.id = 'a_' + Math.random().toString(36).substr(2, 9);
    attemptData.timestamp = Date.now();
    attempts.push(attemptData);
    localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(attempts));
    return attemptData;
  },

  // Reports / Analytics
  getLeaderboard() {
    const attempts = this.getAttempts();
    const users = this.getUsers().filter(u => u.role === 'student');
    
    // Group attempts by user to find statistics
    const userStats = users.map(user => {
      const userAttempts = attempts.filter(a => a.userId === user.id);
      const quizzesTaken = userAttempts.length;
      
      let totalScore = 0;
      let maxPossibleScore = 0;
      let totalCorrect = 0;
      let totalQuestions = 0;
      
      userAttempts.forEach(att => {
        totalScore += att.score;
        maxPossibleScore += att.maxScore;
        totalCorrect += att.correctCount;
        totalQuestions += (att.correctCount + att.incorrectCount + att.unansweredCount);
      });
      
      const averageAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
      
      return {
        userId: user.id,
        name: user.name,
        username: user.username,
        quizzesTaken,
        totalScore,
        averageAccuracy,
        lastActive: userAttempts.length > 0 ? Math.max(...userAttempts.map(a => a.timestamp)) : null
      };
    });
    
    // Sort: totalScore DESC, quizzesTaken ASC (fewer quizzes to get same score is better), averageAccuracy DESC
    return userStats
      .filter(stat => stat.quizzesTaken > 0)
      .sort((a, b) => {
        if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
        if (a.quizzesTaken !== b.quizzesTaken) return a.quizzesTaken - b.quizzesTaken;
        return b.averageAccuracy - a.averageAccuracy;
      });
  },

  getAdminStats() {
    const quizzes = this.getQuizzes();
    const attempts = this.getAttempts();
    const users = this.getUsers().filter(u => u.role === 'student');

    const totalStudents = users.length;
    const totalQuizzes = quizzes.length;
    const totalAttemptsCount = attempts.length;

    // Average Score Percentage
    let scoreSumRatio = 0;
    attempts.forEach(a => {
      if (a.maxScore > 0) {
        scoreSumRatio += (a.score / a.maxScore);
      }
    });
    const avgScorePercent = totalAttemptsCount > 0 ? Math.round((scoreSumRatio / totalAttemptsCount) * 100) : 0;

    // Passing attempts (let's say >= 50% score is pass)
    const passCount = attempts.filter(a => a.maxScore > 0 && (a.score / a.maxScore) >= 0.50).length;
    const passRate = totalAttemptsCount > 0 ? Math.round((passCount / totalAttemptsCount) * 100) : 0;

    // Quiz-wise performance data for graphs
    const quizStats = quizzes.map(q => {
      const quizAttempts = attempts.filter(a => a.quizId === q.id);
      const attemptsNum = quizAttempts.length;
      
      let scoreSum = 0;
      let highestScore = 0;
      
      quizAttempts.forEach(att => {
        scoreSum += att.score;
        if (att.score > highestScore) highestScore = att.score;
      });
      
      const maxPossible = q.questions.length * q.pointsPerQuestion;
      const averageScore = attemptsNum > 0 ? Math.round((scoreSum / attemptsNum) * 10) / 10 : 0;

      return {
        quizId: q.id,
        title: q.title,
        attemptsCount: attemptsNum,
        averageScore,
        highestScore,
        maxScore: maxPossible
      };
    });

    return {
      totalStudents,
      totalQuizzes,
      totalAttemptsCount,
      avgScorePercent,
      passRate,
      quizStats
    };
  }
};
