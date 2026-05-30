/**
 * Quiz Platform Student Dashboard View Controller
 */
import { StateStore } from './store.js';

export const DashboardController = {
  render(containerId, onStartQuiz, onReviewAttempt) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const currentUser = StateStore.getCurrentUser();
    if (!currentUser) return;

    // Fetch user details and reports
    const attempts = StateStore.getAttemptsForUser(currentUser.id);
    const leaderboard = StateStore.getLeaderboard();
    const quizzes = StateStore.getQuizzes();
    
    // Find student ranking
    const userRankIdx = leaderboard.findIndex(entry => entry.userId === currentUser.id);
    const rankDisplay = userRankIdx !== -1 ? `#${userRankIdx + 1}` : 'N/A';

    // Calculate aggregated stats
    const quizzesCount = attempts.length;
    let totalScoreObtained = 0;
    let totalMaxScore = 0;
    let totalCorrect = 0;
    let totalIncorrect = 0;
    
    attempts.forEach(att => {
      totalScoreObtained += att.score;
      totalMaxScore += att.maxScore;
      totalCorrect += att.correctCount;
      totalIncorrect += att.incorrectCount;
    });

    const averageAccuracy = quizzesCount > 0 
      ? Math.round((totalCorrect / (totalCorrect + totalIncorrect + attempts.reduce((acc, att) => acc + att.unansweredCount, 0))) * 100) 
      : 0;

    const scorePercentage = totalMaxScore > 0 
      ? Math.round((totalScoreObtained / totalMaxScore) * 100) 
      : 0;

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 2.5rem;">
        
        <!-- Welcome banner -->
        <div>
          <h1 style="font-weight: 800; letter-spacing: -0.5px;">Welcome back, ${currentUser.name}!</h1>
          <p style="color: var(--text-secondary); margin-top: 0.25rem;">Explore available assessments, track your scores, and compete on the global leaderboard.</p>
        </div>

        <!-- Metric Cards -->
        <div class="grid-4">
          <div class="card stat-card">
            <div class="stat-info">
              <span class="form-label" style="margin-bottom:0;">Quizzes Taken</span>
              <h3>${quizzesCount}</h3>
            </div>
            <div class="stat-icon" style="background: var(--primary-light); color: var(--primary);">
              <i class="fa-solid fa-clipboard-question"></i>
            </div>
          </div>

          <div class="card stat-card">
            <div class="stat-info">
              <span class="form-label" style="margin-bottom:0;">Average Score</span>
              <h3>${scorePercentage}%</h3>
            </div>
            <div class="stat-icon" style="background: var(--info-light); color: var(--info);">
              <i class="fa-solid fa-chart-line"></i>
            </div>
          </div>

          <div class="card stat-card">
            <div class="stat-info">
              <span class="form-label" style="margin-bottom:0;">Avg. Accuracy</span>
              <h3>${averageAccuracy}%</h3>
            </div>
            <div class="stat-icon" style="background: var(--success-light); color: var(--success);">
              <i class="fa-solid fa-bullseye"></i>
            </div>
          </div>

          <div class="card stat-card">
            <div class="stat-info">
              <span class="form-label" style="margin-bottom:0;">Global Rank</span>
              <h3>${rankDisplay}</h3>
            </div>
            <div class="stat-icon" style="background: var(--warning-light); color: var(--warning);">
              <i class="fa-solid fa-trophy"></i>
            </div>
          </div>
        </div>

        <!-- Dashboard Split Rows -->
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;" class="dashboard-split">
          
          <!-- Left side: Assessments & History -->
          <div style="display: flex; flex-direction: column; gap: 2rem;">
            
            <!-- Available Quizzes Section -->
            <div>
              <div class="flex-space mb-2">
                <h2>Available Assessments</h2>
                <span style="font-size: 0.9rem; color: var(--text-secondary);">${quizzes.length} Open Quizzes</span>
              </div>
              <div style="display: flex; flex-direction: column; gap: 1rem;" id="student-quiz-list">
                ${quizzes.length === 0 ? `
                  <div class="card text-center" style="padding: 3rem;">
                    <i class="fa-solid fa-hourglass-empty" style="font-size: 2.5rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                    <p style="color: var(--text-secondary);">No quizzes are currently active. Check back later!</p>
                  </div>
                ` : quizzes.map(quiz => {
                  const maxPoints = quiz.questions.length * quiz.pointsPerQuestion;
                  const hasNegative = quiz.negativeMarks > 0;
                  return `
                    <div class="card card-hover quiz-card">
                      <div class="quiz-card-header">
                        <div>
                          <span class="badge ${this.getCategoryBadgeClass(quiz.category)}">${quiz.category}</span>
                          <h3 style="margin-top: 0.5rem; font-weight: 700;">${quiz.title}</h3>
                        </div>
                        <button class="btn btn-primary start-quiz-btn" data-id="${quiz.id}">
                          Start Assessment <i class="fa-solid fa-play" style="font-size: 0.8rem;"></i>
                        </button>
                      </div>
                      <p style="color: var(--text-secondary); font-size: 0.9rem; line-height: 1.5;">${quiz.description}</p>
                      
                      <div class="quiz-card-meta">
                        <span><i class="fa-regular fa-clock"></i> ${quiz.duration} mins</span>
                        <span><i class="fa-regular fa-circle-question"></i> ${quiz.questions.length} Questions</span>
                        <span><i class="fa-solid fa-award"></i> Max Points: ${maxPoints}</span>
                        ${hasNegative 
                          ? `<span class="color-danger"><i class="fa-solid fa-circle-minus"></i> Neg. Marking: -${quiz.negativeMarks}</span>`
                          : `<span class="color-success"><i class="fa-solid fa-circle-check"></i> No Neg. Marking</span>`
                        }
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Quiz Attempt History Section -->
            <div>
              <h2 class="mb-2">Assessment History</h2>
              <div class="table-wrapper">
                ${attempts.length === 0 ? `
                  <div style="padding: 2.5rem; text-align: center; color: var(--text-secondary);">
                    <i class="fa-solid fa-history" style="font-size: 2rem; color: var(--text-muted); display: block; margin-bottom: 0.75rem;"></i>
                    You haven't attempted any assessments yet.
                  </div>
                ` : `
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Assessment</th>
                        <th>Score</th>
                        <th>Accuracy</th>
                        <th>Time Taken</th>
                        <th>Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${attempts.map(att => {
                        const dateStr = new Date(att.timestamp).toLocaleDateString(undefined, { 
                          month: 'short', 
                          day: 'numeric', 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        });
                        const mins = Math.floor(att.timeTaken / 60);
                        const secs = att.timeTaken % 60;
                        const durationStr = `${mins}m ${secs}s`;
                        
                        const totalQuestions = att.correctCount + att.incorrectCount + att.unansweredCount;
                        const accuracyPercent = totalQuestions > 0 
                          ? Math.round((att.correctCount / totalQuestions) * 100) 
                          : 0;

                        return `
                          <tr>
                            <td>
                              <div style="font-weight: 600;">${att.quizTitle}</div>
                            </td>
                            <td>
                              <div style="font-weight: 700; color: ${att.score >= (att.maxScore * 0.5) ? 'var(--success)' : 'var(--danger)'};">
                                ${att.score} / ${att.maxScore}
                              </div>
                              <div style="font-size: 0.75rem; color: var(--text-muted);">
                                ${att.correctCount} correct | ${att.incorrectCount} wrong
                              </div>
                            </td>
                            <td>
                              <span style="font-weight: 600;">${accuracyPercent}%</span>
                            </td>
                            <td>${durationStr}</td>
                            <td style="font-size: 0.85rem; color: var(--text-secondary);">${dateStr}</td>
                            <td>
                              <button class="btn btn-secondary review-attempt-btn" data-attempt-id="${att.id}" style="padding: 0.35rem 0.75rem; font-size: 0.8rem;">
                                <i class="fa-solid fa-magnifying-glass"></i> Review
                              </button>
                            </td>
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                `}
              </div>
            </div>

          </div>

          <!-- Right side: Global Leaderboard -->
          <div>
            <div class="card" style="position: sticky; top: 90px; padding: 1.25rem;">
              <h3 class="mb-2"><i class="fa-solid fa-trophy color-warning"></i> Global Leaderboard</h3>
              <p style="color: var(--text-secondary); font-size: 0.8rem; margin-bottom: 1.25rem;">
                Ranked by Total Points, fewest quizzes taken, and average accuracy.
              </p>
              
              <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                ${leaderboard.length === 0 ? `
                  <div style="text-align: center; color: var(--text-muted); padding: 1rem 0;">No rankings available yet.</div>
                ` : leaderboard.slice(0, 8).map((entry, idx) => {
                  const rank = idx + 1;
                  const isCurrentUser = entry.userId === currentUser.id;
                  
                  let rankClass = 'rank-other';
                  if (rank === 1) rankClass = 'rank-1';
                  else if (rank === 2) rankClass = 'rank-2';
                  else if (rank === 3) rankClass = 'rank-3';

                  return `
                    <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.65rem 0.85rem; border-radius: var(--radius-sm); border: 1px solid ${isCurrentUser ? 'var(--primary)' : 'transparent'}; background: ${isCurrentUser ? 'var(--primary-light)' : 'var(--bg-tertiary)'};">
                      <div class="flex-gap">
                        <span class="rank-badge ${rankClass}">${rank}</span>
                        <div>
                          <div style="font-weight: 600; font-size: 0.9rem; max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                            ${entry.name} ${isCurrentUser ? '<small class="color-primary">(You)</small>' : ''}
                          </div>
                          <div style="font-size: 0.7rem; color: var(--text-muted);">${entry.quizzesTaken} assessments</div>
                        </div>
                      </div>
                      <div style="text-align: right;">
                        <div style="font-weight: 800; font-size: 0.95rem; color: var(--primary);">${entry.totalScore} pts</div>
                        <div style="font-size: 0.7rem; color: var(--text-muted);">${entry.averageAccuracy}% acc</div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

        </div>
      </div>
    `;

    // Add listeners for Quiz buttons
    container.querySelectorAll('.start-quiz-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.closest('button').dataset.id;
        if (onStartQuiz) onStartQuiz(id);
      });
    });

    container.querySelectorAll('.review-attempt-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.closest('button').dataset.attemptId;
        if (onReviewAttempt) onReviewAttempt(id);
      });
    });
  },

  getCategoryBadgeClass(category) {
    switch (category) {
      case 'Programming': return 'badge-blue';
      case 'Computer Science': return 'badge-green';
      case 'Aptitude': return 'badge-orange';
      case 'General Science': return 'badge-blue';
      default: return 'badge-orange';
    }
  }
};

// Responsiveness CSS helper
const style = document.createElement('style');
style.textContent = `
  @media (max-width: 992px) {
    .dashboard-split {
      grid-template-columns: 1fr !important;
    }
  }
`;
document.head.appendChild(style);
