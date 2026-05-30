/**
 * Quiz Platform Play Engine & Evaluation System
 */
import { StateStore } from './store.js';

export const QuizEngine = {
  quiz: null,
  currentQuestionIndex: 0,
  answers: {},          // questionId => selectedOptionIndex (0-3)
  flagged: new Set(),   // Set of flagged questionIds
  visited: new Set(),   // Set of visited questionIds
  timeLeft: 0,          // remaining seconds
  timerInterval: null,
  warnings: 0,
  maxWarnings: 3,
  timeStarted: 0,
  isPlaying: false,

  renderPlay(containerId, quizId, onQuizFinished) {
    const container = document.getElementById(containerId);
    if (!container) return;

    this.quiz = StateStore.getQuizById(quizId);
    if (!this.quiz) {
      container.innerHTML = `<div class="card text-center"><p class="color-danger">Assessment not found</p></div>`;
      return;
    }

    // Reset Engine State
    this.currentQuestionIndex = 0;
    this.answers = {};
    this.flagged = new Set();
    this.visited = new Set();
    this.warnings = 0;
    this.timeLeft = this.quiz.duration * 60;
    this.timeStarted = Date.now();
    this.isPlaying = true;

    this.visited.add(this.quiz.questions[this.currentQuestionIndex].id);

    this.renderQuizWorkspace(container, onQuizFinished);
    this.startTimer(container, onQuizFinished);
    this.setupSecurityListeners(container, onQuizFinished);
  },

  renderQuizWorkspace(container, onQuizFinished) {
    if (!this.isPlaying) return;

    const currentQuestion = this.quiz.questions[this.currentQuestionIndex];
    const totalQuestions = this.quiz.questions.length;

    container.innerHTML = `
      <div class="quiz-workspace">
        
        <!-- Main Quiz Column -->
        <div class="quiz-main-panel">
          
          <!-- Header Bar: Question index & Timer -->
          <div class="quiz-header-bar">
            <div>
              <span style="font-size: 0.85rem; text-transform: uppercase; color: var(--text-secondary); font-weight: 600;">
                ${this.quiz.category} Assessment
              </span>
              <h2 style="font-size: 1.35rem; font-weight: 700; margin-top: 0.15rem;">${this.quiz.title}</h2>
            </div>
            
            <div class="timer-box" id="quiz-timer-display">
              <i class="fa-regular fa-clock"></i>
              <span id="timer-text">${this.formatTime(this.timeLeft)}</span>
            </div>
          </div>

          <!-- Warnings Box (Hidden by default unless warnings > 0) -->
          <div class="security-alert-box" id="warning-bar" style="display: ${this.warnings > 0 ? 'flex' : 'none'};">
            <i class="fa-solid fa-triangle-exclamation color-danger"></i>
            <div>
              <strong style="display: block;" class="color-danger">Security Warning (${this.warnings}/${this.maxWarnings})</strong>
              <span style="font-size: 0.85rem; color: var(--text-secondary);">
                Anti-cheating system triggered: Tab switch or window blur detected. Reaching ${this.maxWarnings} warnings will auto-submit your assessment.
              </span>
            </div>
          </div>

          <!-- Question Content Card -->
          <div class="card question-card">
            <div class="flex-space mb-2" style="font-size: 0.85rem; color: var(--text-secondary);">
              <span>Question ${this.currentQuestionIndex + 1} of ${totalQuestions}</span>
              <span>Points: +${this.quiz.pointsPerQuestion} | Incorrect: -${this.quiz.negativeMarks}</span>
            </div>

            <p class="question-text" id="question-text-el">${this.escapeHTML(currentQuestion.questionText)}</p>

            <div class="options-list">
              ${currentQuestion.options.map((opt, idx) => {
                const marker = String.fromCharCode(65 + idx); // A, B, C, D
                const isSelected = this.answers[currentQuestion.id] === idx;
                return `
                  <div class="option-item ${isSelected ? 'selected' : ''}" data-idx="${idx}">
                    <span class="option-marker">${marker}</span>
                    <span class="option-text">${this.escapeHTML(opt)}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Action buttons row -->
          <div class="action-buttons-row">
            <div>
              <button class="btn btn-secondary" id="quiz-prev-btn" ${this.currentQuestionIndex === 0 ? 'disabled' : ''}>
                <i class="fa-solid fa-arrow-left"></i> Previous
              </button>
            </div>
            
            <div class="flex-gap">
              <label class="btn btn-secondary" style="margin: 0; cursor: pointer; user-select: none;">
                <input type="checkbox" id="flag-review-checkbox" ${this.flagged.has(currentQuestion.id) ? 'checked' : ''} style="margin-right: 0.5rem; accent-color: var(--primary);">
                Flag for Review
              </label>

              <button class="btn btn-secondary" id="quiz-clear-btn">
                Clear Answer
              </button>
            </div>

            <div>
              ${this.currentQuestionIndex === totalQuestions - 1 ? `
                <button class="btn btn-success" id="quiz-submit-btn">
                  Submit Assessment <i class="fa-solid fa-check"></i>
                </button>
              ` : `
                <button class="btn btn-primary" id="quiz-next-btn">
                  Next <i class="fa-solid fa-arrow-right"></i>
                </button>
              `}
            </div>
          </div>

        </div>

        <!-- Sidebar Navigation Column -->
        <div class="quiz-nav-panel card">
          <h4 style="font-weight: 700; margin-bottom: 0.5rem;">Navigator</h4>
          <p style="font-size: 0.8rem; color: var(--text-secondary);">Jump to any question quickly:</p>
          
          <div class="nav-grid">
            ${this.quiz.questions.map((qn, idx) => {
              const isCurrent = idx === this.currentQuestionIndex;
              const isAnswered = this.answers[qn.id] !== undefined;
              const isFlagged = this.flagged.has(qn.id);
              const isVisited = this.visited.has(qn.id);

              let btnClass = '';
              if (isCurrent) btnClass += ' current';
              if (isFlagged) btnClass += ' flagged';
              else if (isAnswered) btnClass += ' answered';
              else if (isVisited) btnClass += ' visited';

              return `
                <button class="nav-btn${btnClass}" data-idx="${idx}">
                  ${idx + 1}
                </button>
              `;
            }).join('')}
          </div>

          <div class="nav-legend">
            <div class="legend-item">
              <span class="legend-dot" style="background: var(--bg-tertiary); border: 1px solid var(--primary);"></span>
              <span>Current Question</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot" style="background: var(--success-light); border: 1px solid var(--success);"></span>
              <span>Answered</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot" style="background: var(--warning-light); border: 1px solid var(--warning);"></span>
              <span>Flagged for Review</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot" style="background: var(--bg-tertiary); border: 1px solid var(--text-muted);"></span>
              <span>Visited (Unanswered)</span>
            </div>
          </div>
        </div>

      </div>
    `;

    this.setupWorkspaceListeners(container, onQuizFinished);
  },

  setupWorkspaceListeners(container, onQuizFinished) {
    const prevBtn = container.querySelector('#quiz-prev-btn');
    const nextBtn = container.querySelector('#quiz-next-btn');
    const submitBtn = container.querySelector('#quiz-submit-btn');
    const clearBtn = container.querySelector('#quiz-clear-btn');
    const flagCheckbox = container.querySelector('#flag-review-checkbox');
    const optionItems = container.querySelectorAll('.option-item');
    const navButtons = container.querySelectorAll('.nav-grid .nav-btn');

    // Option selections
    optionItems.forEach(item => {
      item.addEventListener('click', () => {
        const selectedIdx = parseInt(item.dataset.idx, 10);
        const currentQId = this.quiz.questions[this.currentQuestionIndex].id;
        
        this.answers[currentQId] = selectedIdx;
        this.renderQuizWorkspace(container, onQuizFinished);
      });
    });

    // Navigator grid buttons
    navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetIdx = parseInt(btn.dataset.idx, 10);
        this.changeQuestion(targetIdx, container, onQuizFinished);
      });
    });

    // Next / Prev actions
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        this.changeQuestion(this.currentQuestionIndex - 1, container, onQuizFinished);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.changeQuestion(this.currentQuestionIndex + 1, container, onQuizFinished);
      });
    }

    // Flag checkbox toggle
    if (flagCheckbox) {
      flagCheckbox.addEventListener('change', (e) => {
        const currentQId = this.quiz.questions[this.currentQuestionIndex].id;
        if (e.target.checked) {
          this.flagged.add(currentQId);
        } else {
          this.flagged.delete(currentQId);
        }
        // Re-render Navigator Grid state
        this.renderQuizWorkspace(container, onQuizFinished);
      });
    }

    // Clear Answer
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        const currentQId = this.quiz.questions[this.currentQuestionIndex].id;
        delete this.answers[currentQId];
        this.renderQuizWorkspace(container, onQuizFinished);
      });
    }

    // Submit Assessment button
    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        const unansweredCount = this.quiz.questions.length - Object.keys(this.answers).length;
        let confirmMsg = 'Are you sure you want to submit your assessment?';
        if (unansweredCount > 0) {
          confirmMsg = `You have ${unansweredCount} unanswered question(s). Are you sure you want to submit?`;
        }
        if (confirm(confirmMsg)) {
          this.finishQuiz(container, onQuizFinished);
        }
      });
    }
  },

  changeQuestion(index, container, onQuizFinished) {
    if (index >= 0 && index < this.quiz.questions.length) {
      this.currentQuestionIndex = index;
      const nextQId = this.quiz.questions[index].id;
      this.visited.add(nextQId);
      this.renderQuizWorkspace(container, onQuizFinished);
    }
  },

  startTimer(container, onQuizFinished) {
    if (this.timerInterval) clearInterval(this.timerInterval);
    
    this.timerInterval = setInterval(() => {
      this.timeLeft--;

      const display = container.querySelector('#quiz-timer-display');
      const text = container.querySelector('#timer-text');
      
      if (text) {
        text.textContent = this.formatTime(this.timeLeft);
      }

      if (display && this.timeLeft <= 60) {
        display.classList.add('timer-low');
      }

      if (this.timeLeft <= 0) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
        alert('Time is up! Your answers are being submitted automatically.');
        this.finishQuiz(container, onQuizFinished);
      }
    }, 1000);
  },

  setupSecurityListeners(container, onQuizFinished) {
    const handleBlur = () => {
      if (!this.isPlaying) return;
      this.warnings++;
      
      const warningBar = container.querySelector('#warning-bar');
      if (warningBar) {
        warningBar.style.display = 'flex';
        const titleEl = warningBar.querySelector('strong');
        if (titleEl) titleEl.textContent = `Security Warning (${this.warnings}/${this.maxWarnings})`;
      }

      // Add a pop alert if they switch
      if (this.warnings >= this.maxWarnings) {
        alert('Security Limit Exceeded: Quizify has automatically submitted your assessment due to repeated tab switches.');
        this.finishQuiz(container, onQuizFinished);
      } else {
        alert(`Quizify Security System Alert:\nLeaving the quiz tab is not permitted. Warning details logged. (Warning ${this.warnings}/${this.maxWarnings})`);
      }
    };

    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        handleBlur();
      }
    });

    // Save removal handles for later cleanup
    this.cleanupSecurity = () => {
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleBlur);
    };
  },

  finishQuiz(container, onQuizFinished) {
    this.isPlaying = false;
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.cleanupSecurity) this.cleanupSecurity();

    const currentUser = StateStore.getCurrentUser();
    const timeTaken = Math.round((Date.now() - this.timeStarted) / 1000);

    // Evaluate
    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;

    this.quiz.questions.forEach(q => {
      const selected = this.answers[q.id];
      if (selected === undefined) {
        unansweredCount++;
      } else if (selected === q.correctOption) {
        correctCount++;
      } else {
        incorrectCount++;
      }
    });

    // Score = correct * pts - incorrect * negative
    const pointsCorrect = correctCount * this.quiz.pointsPerQuestion;
    const penaltyIncorrect = incorrectCount * this.quiz.negativeMarks;
    const finalScore = Math.max(0, pointsCorrect - penaltyIncorrect); // prevent below 0 scores
    const maxScorePossible = this.quiz.questions.length * this.quiz.pointsPerQuestion;

    const attempt = {
      userId: currentUser.id,
      username: currentUser.username,
      quizId: this.quiz.id,
      quizTitle: this.quiz.title,
      score: finalScore,
      maxScore: maxScorePossible,
      correctCount,
      incorrectCount,
      unansweredCount,
      timeTaken,
      answers: this.answers
    };

    const savedAttempt = StateStore.saveAttempt(attempt);

    if (onQuizFinished) {
      onQuizFinished(savedAttempt.id);
    }
  },

  // Renders the summary details results page
  renderResult(containerId, attemptId, onBackToDashboard) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const attempts = StateStore.getAttempts();
    const attempt = attempts.find(a => a.id === attemptId);
    if (!attempt) {
      container.innerHTML = `<div class="card text-center"><p class="color-danger">Attempt record not found.</p></div>`;
      return;
    }

    const quiz = StateStore.getQuizById(attempt.quizId);
    
    // Calculate percentage
    const scorePct = attempt.maxScore > 0 ? Math.round((attempt.score / attempt.maxScore) * 100) : 0;
    const totalQuestionsCount = attempt.correctCount + attempt.incorrectCount + attempt.unansweredCount;
    const accuracy = totalQuestionsCount > 0 ? Math.round((attempt.correctCount / totalQuestionsCount) * 100) : 0;

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 2rem;">
        <div>
          <h2>Assessment Results</h2>
          <p style="color: var(--text-secondary); margin-top: 0.25rem;">Review your performance breakdown and explanation solutions.</p>
        </div>

        <div class="card results-header-card">
          <span class="badge badge-green" style="font-size: 0.85rem;">Completed Successfully</span>
          <h1 style="margin-top: 0.75rem; font-weight: 800;">${attempt.quizTitle}</h1>
          
          <div class="circle-score-progress" id="results-circle-progress">
            <div class="circle-score-inner">
              <div class="score-num">${attempt.score}/${attempt.maxScore}</div>
              <div class="score-label">Points</div>
            </div>
          </div>

          <p style="font-size: 1.1rem; font-weight: 600; color: ${scorePct >= 50 ? 'var(--success)' : 'var(--danger)'};">
            ${scorePct >= 80 ? 'Outstanding performance!' : scorePct >= 50 ? 'Passed Assessment' : 'Needs Improvement'} (${scorePct}%)
          </p>
        </div>

        <!-- Details Stats Cards -->
        <div class="grid-4 analytics-grid">
          <div class="result-card-stat">
            <span class="form-label" style="margin-bottom:0;">Correct Answers</span>
            <div class="val color-success">${attempt.correctCount}</div>
          </div>
          <div class="result-card-stat">
            <span class="form-label" style="margin-bottom:0;">Incorrect Answers</span>
            <div class="val color-danger">${attempt.incorrectCount}</div>
          </div>
          <div class="result-card-stat">
            <span class="form-label" style="margin-bottom:0;">Unanswered</span>
            <div class="val color-warning">${attempt.unansweredCount}</div>
          </div>
          <div class="result-card-stat">
            <span class="form-label" style="margin-bottom:0;">Time Taken</span>
            <div class="val color-info">${Math.floor(attempt.timeTaken / 60)}m ${attempt.timeTaken % 60}s</div>
          </div>
        </div>

        <div class="card" style="padding: 1.5rem 2rem;">
          <h3 class="mb-3">Detailed Question & Solution Review</h3>
          
          <div>
            ${quiz ? quiz.questions.map((qn, idx) => {
              const selectedIdx = attempt.answers[qn.id];
              const isCorrect = selectedIdx === qn.correctOption;
              const isUnanswered = selectedIdx === undefined;
              
              let stateClass = 'unanswered';
              let badgeMarkup = '<span class="badge badge-orange review-badge"><i class="fa-regular fa-circle-question"></i> Unanswered</span>';
              
              if (!isUnanswered) {
                if (isCorrect) {
                  stateClass = 'correct';
                  badgeMarkup = '<span class="badge badge-green review-badge"><i class="fa-solid fa-check"></i> Correct</span>';
                } else {
                  stateClass = 'incorrect';
                  badgeMarkup = '<span class="badge badge-red review-badge"><i class="fa-solid fa-xmark"></i> Incorrect</span>';
                }
              }

              return `
                <div class="question-review-item ${stateClass}">
                  <div class="flex-space" style="margin-bottom: 0.5rem;">
                    <span style="font-weight: 700; font-size: 1.05rem;">Question ${idx + 1}</span>
                    ${badgeMarkup}
                  </div>
                  <p class="mb-2" style="font-weight: 500; font-size: 1rem; line-height: 1.5;">${this.escapeHTML(qn.questionText)}</p>
                  
                  <div class="options-list" style="pointer-events: none; margin-bottom: 1rem;">
                    ${qn.options.map((opt, optIdx) => {
                      const marker = String.fromCharCode(65 + optIdx);
                      let optClass = '';
                      
                      if (optIdx === qn.correctOption) {
                        optClass = 'correct';
                      } else if (selectedIdx === optIdx && !isCorrect) {
                        optClass = 'incorrect';
                      }

                      return `
                        <div class="option-item ${optClass}" style="padding: 0.65rem 1rem;">
                          <span class="option-marker" style="width:20px; height:20px; font-size:0.75rem;">${marker}</span>
                          <span style="font-size:0.9rem;">${this.escapeHTML(opt)}</span>
                        </div>
                      `;
                    }).join('')}
                  </div>

                  ${qn.explanation ? `
                    <div class="review-explanation">
                      <strong>Solution Explanation:</strong><br>
                      <p style="margin-top:0.25rem;">${this.escapeHTML(qn.explanation)}</p>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('') : '<p class="color-warning">Question review records unavailable because the original assessment was modified.</p>'}
          </div>
        </div>

        <div style="text-align: center;">
          <button class="btn btn-primary" id="results-back-dashboard-btn" style="padding: 0.8rem 2rem;">
            <i class="fa-solid fa-house"></i> Return to Dashboard
          </button>
        </div>
      </div>
    `;

    // Conic gradient progress ring rendering
    setTimeout(() => {
      const ring = document.getElementById('results-circle-progress');
      if (ring) {
        ring.style.background = `conic-gradient(var(--success) ${scorePct}%, var(--bg-tertiary) ${scorePct}%)`;
      }
    }, 100);

    const backBtn = container.querySelector('#results-back-dashboard-btn');
    if (backBtn && onBackToDashboard) {
      backBtn.addEventListener('click', onBackToDashboard);
    }
  },

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  },

  escapeHTML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
};
