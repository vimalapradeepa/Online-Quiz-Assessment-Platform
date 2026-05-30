/**
 * Quiz Platform Instructor / Admin Dashboard View Controller
 */
import { StateStore } from './store.js';

export const AdminController = {
  activeQuizIdForQuestions: null, // Track which quiz questions we are managing
  chartInstance: null,            // Keep track of Chart.js instance to destroy/recreate

  render(containerId, onStateChange) {
    const container = document.getElementById(containerId);
    if (!container) return;

    this.renderMainDashboard(container, onStateChange);
  },

  renderMainDashboard(container, onStateChange) {
    const stats = StateStore.getAdminStats();
    const quizzes = StateStore.getQuizzes();

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 2.5rem;">
        
        <!-- Admin Welcome Header -->
        <div class="admin-header-row">
          <div>
            <h1 style="font-weight: 800; letter-spacing: -0.5px;">Instructor Dashboard</h1>
            <p style="color: var(--text-secondary); margin-top: 0.25rem;">Monitor candidate metrics, construct assessments, and import questions.</p>
          </div>
          <button class="btn btn-primary" id="admin-create-quiz-btn">
            <i class="fa-solid fa-plus"></i> Create Quiz
          </button>
        </div>

        <!-- Metric Statistics Cards -->
        <div class="grid-4">
          <div class="card stat-card">
            <div class="stat-info">
              <span class="form-label" style="margin-bottom:0;">Registered Candidates</span>
              <h3>${stats.totalStudents}</h3>
            </div>
            <div class="stat-icon" style="background: var(--primary-light); color: var(--primary);">
              <i class="fa-solid fa-user-graduate"></i>
            </div>
          </div>

          <div class="card stat-card">
            <div class="stat-info">
              <span class="form-label" style="margin-bottom:0;">Active Quizzes</span>
              <h3>${stats.totalQuizzes}</h3>
            </div>
            <div class="stat-icon" style="background: var(--info-light); color: var(--info);">
              <i class="fa-solid fa-file-invoice"></i>
            </div>
          </div>

          <div class="card stat-card">
            <div class="stat-info">
              <span class="form-label" style="margin-bottom:0;">Completed Attempts</span>
              <h3>${stats.totalAttemptsCount}</h3>
            </div>
            <div class="stat-icon" style="background: var(--success-light); color: var(--success);">
              <i class="fa-solid fa-circle-check"></i>
            </div>
          </div>

          <div class="card stat-card">
            <div class="stat-info">
              <span class="form-label" style="margin-bottom:0;">Average Performance</span>
              <h3>${stats.avgScorePercent}%</h3>
            </div>
            <div class="stat-icon" style="background: var(--warning-light); color: var(--warning);">
              <i class="fa-solid fa-chart-pie"></i>
            </div>
          </div>
        </div>

        <!-- Analytics Chart and Active Quizzes Table -->
        <div class="grid-2" style="grid-template-columns: 1fr 1fr; align-items: start;">
          
          <!-- Chart Card -->
          <div class="card" style="min-height: 380px; display: flex; flex-direction: column;">
            <h3 class="mb-3">Assessment Metrics</h3>
            <div style="position: relative; flex: 1; min-height: 250px;">
              <canvas id="quiz-performance-chart"></canvas>
            </div>
          </div>

          <!-- Assessments Management Table -->
          <div class="card" style="min-height: 380px;">
            <h3 class="mb-2">Assessments List</h3>
            <div style="max-height: 280px; overflow-y: auto;">
              <table class="data-table" style="font-size: 0.9rem;">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Questions</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${quizzes.length === 0 ? `
                    <tr><td colspan="4" class="text-center" style="color: var(--text-muted); padding: 2rem;">No assessments created yet.</td></tr>
                  ` : quizzes.map(quiz => `
                    <tr>
                      <td>
                        <div style="font-weight: 600;">${quiz.title}</div>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">${quiz.duration} mins | +${quiz.pointsPerQuestion}, -${quiz.negativeMarks}</div>
                      </td>
                      <td><span class="badge badge-blue" style="font-size: 0.7rem;">${quiz.category}</span></td>
                      <td style="font-weight: 700; text-align: center;">${quiz.questions.length}</td>
                      <td>
                        <div style="display: flex; gap: 0.35rem;">
                          <button class="btn btn-secondary manage-questions-btn" data-id="${quiz.id}" style="padding: 0.35rem 0.5rem; font-size: 0.75rem;" title="Manage Questions">
                            <i class="fa-solid fa-list-check"></i>
                          </button>
                          <button class="btn btn-secondary edit-quiz-btn" data-id="${quiz.id}" style="padding: 0.35rem 0.5rem; font-size: 0.75rem;" title="Edit Quiz Info">
                            <i class="fa-solid fa-pen-to-square"></i>
                          </button>
                          <button class="btn btn-danger delete-quiz-btn" data-id="${quiz.id}" style="padding: 0.35rem 0.5rem; font-size: 0.75rem;" title="Delete Quiz">
                            <i class="fa-solid fa-trash-can"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        <!-- Question Management Section (Conditional view) -->
        <div id="questions-management-container" class="card" style="display: none; padding: 2rem;">
          <!-- Will be rendered dynamically via renderQuestionsList -->
        </div>

      </div>
    `;

    // Render Performance Analytics Chart
    this.renderChart(stats.quizStats);

    // Bind Listeners
    this.bindMainDashboardListeners(container, onStateChange);
  },

  renderChart(quizStats) {
    const ctx = document.getElementById('quiz-performance-chart');
    if (!ctx) return;

    if (this.chartInstance) {
      this.chartInstance.destroy();
    }

    const labels = quizStats.map(stat => stat.title.length > 20 ? stat.title.substring(0, 18) + '...' : stat.title);
    const attemptCounts = quizStats.map(stat => stat.attemptsCount);
    const avgScores = quizStats.map(stat => stat.attemptsCount > 0 ? Math.round((stat.averageScore / stat.maxScore) * 100) : 0);

    // CSS styling variables mapping
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const textGridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
    const textLabelColor = isDark ? '#9ca3af' : '#475569';

    this.chartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Attempts Count',
            data: attemptCounts,
            backgroundColor: 'rgba(6, 182, 212, 0.5)', // Cyan
            borderColor: '#06b6d4',
            borderWidth: 2,
            yAxisID: 'y'
          },
          {
            label: 'Avg Score (%)',
            data: avgScores,
            backgroundColor: 'rgba(99, 102, 241, 0.5)', // Indigo
            borderColor: '#6366f1',
            borderWidth: 2,
            yAxisID: 'y1',
            type: 'line',
            tension: 0.3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            grid: { color: textGridColor },
            ticks: { color: textLabelColor, font: { family: 'Plus Jakarta Sans', size: 10 } }
          },
          y: {
            grid: { color: textGridColor },
            ticks: { color: textLabelColor },
            title: { display: true, text: 'Attempts Count', color: textLabelColor },
            position: 'left'
          },
          y1: {
            grid: { drawOnChartArea: false },
            ticks: { color: textLabelColor, callback: value => value + '%' },
            title: { display: true, text: 'Average Score Percentage', color: textLabelColor },
            position: 'right',
            min: 0,
            max: 100
          }
        },
        plugins: {
          legend: {
            labels: { color: textLabelColor, font: { family: 'Plus Jakarta Sans', weight: 'bold' } }
          }
        }
      }
    });
  },

  bindMainDashboardListeners(container, onStateChange) {
    // Create Quiz Button
    const createBtn = container.querySelector('#admin-create-quiz-btn');
    if (createBtn) {
      createBtn.addEventListener('click', () => {
        this.openQuizModal(null);
      });
    }

    // Edit Quiz Button
    container.querySelectorAll('.edit-quiz-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.closest('button').dataset.id;
        this.openQuizModal(id);
      });
    });

    // Delete Quiz Button
    container.querySelectorAll('.delete-quiz-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.closest('button').dataset.id;
        const qz = StateStore.getQuizById(id);
        if (confirm(`CRITICAL WARNING:\nAre you sure you want to delete "${qz.title}"?\nThis will permanently delete the assessment and all student attempt logs!`)) {
          StateStore.deleteQuiz(id);
          this.showToast('Quiz deleted successfully', 'success');
          this.renderMainDashboard(container, onStateChange);
          if (onStateChange) onStateChange();
        }
      });
    });

    // Manage Questions Button
    container.querySelectorAll('.manage-questions-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.closest('button').dataset.id;
        this.activeQuizIdForQuestions = id;
        this.renderQuestionsList(container, onStateChange);
      });
    });

    // Global Modal triggers
    this.setupModalBinds(container, onStateChange);
  },

  renderQuestionsList(container, onStateChange) {
    const qListContainer = document.getElementById('questions-management-container');
    if (!qListContainer) return;

    const quiz = StateStore.getQuizById(this.activeQuizIdForQuestions);
    if (!quiz) {
      qListContainer.style.display = 'none';
      return;
    }

    qListContainer.innerHTML = `
      <div class="admin-header-row" style="margin-bottom: 1.5rem;">
        <div>
          <h2 style="font-size: 1.35rem; font-weight: 700;">Manage Questions</h2>
          <p style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 0.15rem;">Quiz: <strong>${quiz.title}</strong> (${quiz.questions.length} questions)</p>
        </div>
        <div class="flex-gap">
          <button class="btn btn-secondary" id="bulk-upload-questions-btn">
            <i class="fa-solid fa-cloud-arrow-up"></i> Bulk Upload
          </button>
          <button class="btn btn-primary" id="add-question-manual-btn">
            <i class="fa-solid fa-plus"></i> Add Question
          </button>
        </div>
      </div>

      <div class="question-list-container">
        ${quiz.questions.length === 0 ? `
          <div style="text-align:center; padding: 2rem; color: var(--text-muted);">
            <i class="fa-solid fa-question-circle" style="font-size: 2.5rem; display:block; margin-bottom:0.75rem;"></i>
            No questions exist in this quiz yet. Add questions manually or upload in bulk.
          </div>
        ` : quiz.questions.map((qn, idx) => `
          <div class="question-list-item">
            <div style="flex: 1; margin-right: 2rem;">
              <div style="font-weight: 700; font-size: 0.95rem; color: var(--primary);">Question ${idx + 1}</div>
              <p style="font-size: 0.95rem; font-weight: 500; margin: 0.25rem 0; line-height: 1.4;">${this.escapeHTML(qn.questionText)}</p>
              <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.5rem 1rem; margin-top: 0.5rem; font-size: 0.8rem; color: var(--text-secondary);">
                ${qn.options.map((opt, optIdx) => {
                  const isCorrect = optIdx === qn.correctOption;
                  return `<div style="${isCorrect ? 'font-weight:700; color:var(--success);' : ''}">
                    ${String.fromCharCode(65 + optIdx)}. ${this.escapeHTML(opt)} ${isCorrect ? '<i class="fa-solid fa-circle-check"></i>' : ''}
                  </div>`;
                }).join('')}
              </div>
            </div>
            
            <div class="question-actions-cell">
              <button class="btn btn-secondary edit-qn-btn" data-qn-id="${qn.id}" style="padding: 0.4rem;" title="Edit question"><i class="fa-solid fa-pen"></i></button>
              <button class="btn btn-danger delete-qn-btn" data-qn-id="${qn.id}" style="padding: 0.4rem;" title="Delete question"><i class="fa-solid fa-trash"></i></button>
            </div>
          </div>
        `).join('')}
      </div>

      <div style="margin-top: 2rem; text-align: right;">
        <button class="btn btn-secondary" id="hide-questions-panel-btn">
          <i class="fa-solid fa-circle-chevron-up"></i> Hide Questions Panel
        </button>
      </div>
    `;

    qListContainer.style.display = 'block';

    // Scroll questions container into view smoothly
    qListContainer.scrollIntoView({ behavior: 'smooth' });

    // Question Actions Bindings
    qListContainer.querySelector('#hide-questions-panel-btn').addEventListener('click', () => {
      qListContainer.style.display = 'none';
      this.activeQuizIdForQuestions = null;
    });

    qListContainer.querySelector('#add-question-manual-btn').addEventListener('click', () => {
      this.openQuestionModal(null);
    });

    qListContainer.querySelector('#bulk-upload-questions-btn').addEventListener('click', () => {
      this.openUploadModal();
    });

    qListContainer.querySelectorAll('.edit-qn-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const qnId = e.target.closest('button').dataset.qnId;
        this.openQuestionModal(qnId);
      });
    });

    qListContainer.querySelectorAll('.delete-qn-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const qnId = e.target.closest('button').dataset.qnId;
        if (confirm('Are you sure you want to delete this question?')) {
          StateStore.deleteQuestionFromQuiz(this.activeQuizIdForQuestions, qnId);
          this.showToast('Question deleted successfully', 'success');
          this.renderQuestionsList(container, onStateChange);
          if (onStateChange) onStateChange();
        }
      });
    });
  },

  // Modal Handlers & Submit Integrations
  setupModalBinds(container, onStateChange) {
    // 1. Quiz creation / editing bindings
    const quizForm = document.getElementById('quiz-form');
    const quizModal = document.getElementById('quiz-modal');

    const handleQuizModalClose = () => {
      quizModal.classList.remove('active');
      quizForm.reset();
    };

    document.getElementById('close-quiz-modal-btn').onclick = handleQuizModalClose;
    document.getElementById('cancel-quiz-btn').onclick = handleQuizModalClose;

    quizForm.onsubmit = (e) => {
      e.preventDefault();
      const id = document.getElementById('edit-quiz-id').value;
      const title = document.getElementById('quiz-title').value.trim();
      const category = document.getElementById('quiz-category').value;
      const description = document.getElementById('quiz-description').value.trim();
      const duration = parseInt(document.getElementById('quiz-duration').value, 10);
      const points = parseInt(document.getElementById('quiz-points').value, 10);
      const negative = parseInt(document.getElementById('quiz-negative').value, 10);

      const quizData = {
        title,
        category,
        description,
        duration,
        pointsPerQuestion: points,
        negativeMarks: negative
      };

      if (id) quizData.id = id;

      try {
        StateStore.saveQuiz(quizData);
        this.showToast(id ? 'Quiz updated' : 'Quiz created successfully', 'success');
        handleQuizModalClose();
        this.renderMainDashboard(container, onStateChange);
        if (onStateChange) onStateChange();
      } catch (err) {
        alert(err.message);
      }
    };

    // 2. Question Form bindings
    const questionForm = document.getElementById('question-form');
    const questionModal = document.getElementById('question-modal');

    const handleQuestionModalClose = () => {
      questionModal.classList.remove('active');
      questionForm.reset();
    };

    document.getElementById('close-question-modal-btn').onclick = handleQuestionModalClose;
    document.getElementById('cancel-question-btn').onclick = handleQuestionModalClose;

    questionForm.onsubmit = (e) => {
      e.preventDefault();
      const qnId = document.getElementById('edit-question-id').value;
      const qText = document.getElementById('question-text').value.trim();
      const optA = document.getElementById('option-a').value.trim();
      const optB = document.getElementById('option-b').value.trim();
      const optC = document.getElementById('option-c').value.trim();
      const optD = document.getElementById('option-d').value.trim();
      const correctVal = parseInt(document.getElementById('correct-option').value, 10);
      const explain = document.getElementById('question-explanation').value.trim();

      const questionData = {
        questionText: qText,
        options: [optA, optB, optC, optD],
        correctOption: correctVal,
        explanation: explain
      };

      try {
        if (qnId) {
          StateStore.updateQuestionInQuiz(this.activeQuizIdForQuestions, qnId, questionData);
          this.showToast('Question updated', 'success');
        } else {
          StateStore.addQuestionToQuiz(this.activeQuizIdForQuestions, questionData);
          this.showToast('Question added', 'success');
        }
        handleQuestionModalClose();
        this.renderQuestionsList(container, onStateChange);
        if (onStateChange) onStateChange();
      } catch (err) {
        alert(err.message);
      }
    };

    // 3. Bulk uploader JSON files bindings
    const uploadModal = document.getElementById('upload-overlay') || document.getElementById('upload-modal');
    const dragArea = document.getElementById('drag-drop-area');
    const fileInput = document.getElementById('file-uploader-input');
    const statusText = document.getElementById('upload-file-status');
    const processBtn = document.getElementById('process-upload-btn');
    let parsedQuestions = null;

    const handleUploadModalClose = () => {
      uploadModal.classList.remove('active');
      statusText.innerHTML = '';
      parsedQuestions = null;
      processBtn.disabled = true;
      fileInput.value = '';
    };

    document.getElementById('close-upload-modal-btn').onclick = handleUploadModalClose;
    document.getElementById('cancel-upload-btn').onclick = handleUploadModalClose;

    dragArea.onclick = () => fileInput.click();

    // Drag-Drop effects
    dragArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      dragArea.classList.add('dragover');
    });

    dragArea.addEventListener('dragleave', () => {
      dragArea.classList.remove('dragover');
    });

    dragArea.addEventListener('drop', (e) => {
      e.preventDefault();
      dragArea.classList.remove('dragover');
      if (e.dataTransfer.files.length > 0) {
        this.handleFileUpload(e.dataTransfer.files[0], statusText, processBtn, (data) => {
          parsedQuestions = data;
        });
      }
    });

    fileInput.onchange = () => {
      if (fileInput.files.length > 0) {
        this.handleFileUpload(fileInput.files[0], statusText, processBtn, (data) => {
          parsedQuestions = data;
        });
      }
    };

    processBtn.onclick = () => {
      if (!parsedQuestions) return;
      
      try {
        parsedQuestions.forEach(qn => {
          StateStore.addQuestionToQuiz(this.activeQuizIdForQuestions, qn);
        });
        
        this.showToast(`Imported ${parsedQuestions.length} questions successfully!`, 'success');
        handleUploadModalClose();
        this.renderQuestionsList(container, onStateChange);
        if (onStateChange) onStateChange();
      } catch (err) {
        this.showToast('Import failed. Format mismatch.', 'danger');
      }
    };
  },

  handleFileUpload(file, statusText, processBtn, callback) {
    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
      statusText.innerHTML = `<span class="color-danger"><i class="fa-solid fa-triangle-exclamation"></i> Only JSON file uploads are supported.</span>`;
      processBtn.disabled = true;
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (!Array.isArray(data)) {
          throw new Error('Must be a JSON Array');
        }
        // Basic element validity check
        data.forEach((item, idx) => {
          if (!item.questionText || !Array.isArray(item.options) || item.options.length !== 4 || item.correctOption === undefined) {
            throw new Error(`Invalid schema at item index ${idx}`);
          }
        });

        statusText.innerHTML = `<span class="color-success"><i class="fa-solid fa-circle-check"></i> Found ${data.length} valid questions inside "${file.name}"</span>`;
        processBtn.disabled = false;
        callback(data);
      } catch (err) {
        statusText.innerHTML = `<span class="color-danger"><i class="fa-solid fa-triangle-exclamation"></i> Error parsing JSON schema: ${err.message}</span>`;
        processBtn.disabled = true;
      }
    };
    reader.readAsText(file);
  },

  openQuizModal(quizId) {
    const modal = document.getElementById('quiz-modal');
    const titleEl = document.getElementById('quiz-modal-title');
    const idField = document.getElementById('edit-quiz-id');
    
    idField.value = quizId || '';
    
    if (quizId) {
      const qz = StateStore.getQuizById(quizId);
      titleEl.textContent = 'Edit Assessment Details';
      document.getElementById('quiz-title').value = qz.title;
      document.getElementById('quiz-category').value = qz.category;
      document.getElementById('quiz-description').value = qz.description;
      document.getElementById('quiz-duration').value = qz.duration;
      document.getElementById('quiz-points').value = qz.pointsPerQuestion;
      document.getElementById('quiz-negative').value = qz.negativeMarks;
    } else {
      titleEl.textContent = 'Create Assessment';
      document.getElementById('quiz-form').reset();
      idField.value = '';
    }

    modal.classList.add('active');
  },

  openQuestionModal(questionId) {
    const modal = document.getElementById('question-modal');
    const titleEl = document.getElementById('question-modal-title');
    const idField = document.getElementById('edit-question-id');
    
    idField.value = questionId || '';
    
    if (questionId) {
      const quiz = StateStore.getQuizById(this.activeQuizIdForQuestions);
      const qn = quiz.questions.find(q => q.id === questionId);
      
      titleEl.textContent = 'Edit MCQ Question';
      document.getElementById('question-text').value = qn.questionText;
      document.getElementById('option-a').value = qn.options[0];
      document.getElementById('option-b').value = qn.options[1];
      document.getElementById('option-c').value = qn.options[2];
      document.getElementById('option-d').value = qn.options[3];
      document.getElementById('correct-option').value = qn.correctOption;
      document.getElementById('question-explanation').value = qn.explanation || '';
    } else {
      titleEl.textContent = 'Add MCQ Question';
      document.getElementById('question-form').reset();
      idField.value = '';
    }

    modal.classList.add('active');
  },

  openUploadModal() {
    const modal = document.getElementById('upload-modal');
    modal.classList.add('active');
  },

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.style.background = type === 'success' ? 'var(--success-light)' : type === 'danger' ? 'var(--danger-light)' : 'var(--primary-light)';
    toast.style.border = `1px solid ${type === 'success' ? 'var(--success)' : type === 'danger' ? 'var(--danger)' : 'var(--primary)'}`;
    toast.style.color = 'var(--text-primary)';
    toast.style.padding = '0.75rem 1.25rem';
    toast.style.borderRadius = 'var(--radius-sm)';
    toast.style.boxShadow = 'var(--shadow-md)';
    toast.style.display = 'flex';
    toast.style.alignItems = 'center';
    toast.style.gap = '0.75rem';
    toast.style.minWidth = '250px';
    toast.style.fontSize = '0.9rem';
    toast.style.fontWeight = '600';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
    toast.style.transition = 'all 0.3s ease';
    toast.style.pointerEvents = 'auto';

    let icon = '<i class="fa-solid fa-circle-info color-primary"></i>';
    if (type === 'success') icon = '<i class="fa-solid fa-circle-check color-success"></i>';
    if (type === 'danger') icon = '<i class="fa-solid fa-circle-exclamation color-danger"></i>';

    toast.innerHTML = `${icon} <span>${message}</span>`;
    container.appendChild(toast);

    // Fade In
    setTimeout(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    }, 10);

    // Fade Out & Delete
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-20px)';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  escapeHTML(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
};
