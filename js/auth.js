/**
 * Quiz Platform Authentication View Controller
 */
import { StateStore } from './store.js';

export const AuthController = {
  activeTab: 'login', // 'login' or 'register'

  render(containerId, onLoginSuccess) {
    const container = document.getElementById(containerId);
    if (!container) return;

    this.renderForm(container);
    this.setupListeners(container, onLoginSuccess);
  },

  renderForm(container) {
    container.innerHTML = `
      <div class="auth-wrapper">
        <div class="card auth-card">
          <div style="text-align: center; margin-bottom: 1.5rem;">
            <div class="logo-icon" style="margin: 0 auto 0.75rem auto; width: 48px; height: 48px; font-size: 1.5rem;">
              <i class="fa-solid fa-graduation-cap"></i>
            </div>
            <h2 style="font-weight: 800;">Welcome to Quizify</h2>
            <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.25rem;">Secure Online Assessment Portal</p>
          </div>

          <div class="auth-tabs">
            <div class="auth-tab ${this.activeTab === 'login' ? 'active' : ''}" id="tab-login">Login</div>
            <div class="auth-tab ${this.activeTab === 'register' ? 'active' : ''}" id="tab-register">Register</div>
          </div>

          <form id="auth-form-element">
            <div id="auth-error-msg" class="security-alert-box" style="display: none; padding: 0.75rem; font-size: 0.85rem; margin-bottom: 1rem;">
              <i class="fa-solid fa-triangle-exclamation"></i>
              <span class="error-text"></span>
            </div>

            ${this.activeTab === 'register' ? `
              <div class="form-group">
                <label class="form-label" for="auth-fullname">Full Name</label>
                <input type="text" id="auth-fullname" class="form-control" placeholder="Enter your full name" required>
              </div>
            ` : ''}

            <div class="form-group">
              <label class="form-label" for="auth-username">Username</label>
              <input type="text" id="auth-username" class="form-control" placeholder="Enter username" required autocomplete="username">
            </div>

            <div class="form-group">
              <label class="form-label" for="auth-password">Password</label>
              <input type="password" id="auth-password" class="form-control" placeholder="Enter password" required autocomplete="current-password">
            </div>

            ${this.activeTab === 'register' ? `
              <div class="form-group">
                <label class="form-label" for="auth-role">Account Type</label>
                <select id="auth-role" class="form-control">
                  <option value="student">Student / Participant</option>
                  <option value="admin">Administrator / Instructor</option>
                </select>
              </div>
            ` : ''}

            <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 0.5rem; padding: 0.8rem;">
              ${this.activeTab === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div style="margin-top: 1.5rem; text-align: center; font-size: 0.85rem; color: var(--text-muted);">
            ${this.activeTab === 'login' 
              ? 'Demo credentials: <strong>student</strong> / <strong>password123</strong> (Student) or <strong>admin</strong> / <strong>password123</strong> (Admin)' 
              : 'Sign up to create custom student or instructor profiles.'}
          </div>
        </div>
      </div>
    `;
  },

  setupListeners(container, onLoginSuccess) {
    const tabLogin = container.querySelector('#tab-login');
    const tabRegister = container.querySelector('#tab-register');
    const authForm = container.querySelector('#auth-form-element');
    const errorMsg = container.querySelector('#auth-error-msg');
    const errorText = container.querySelector('#auth-error-msg .error-text');

    const switchTab = (tab) => {
      this.activeTab = tab;
      this.renderForm(container);
      this.setupListeners(container, onLoginSuccess);
    };

    if (tabLogin) tabLogin.addEventListener('click', () => switchTab('login'));
    if (tabRegister) tabRegister.addEventListener('click', () => switchTab('register'));

    if (authForm) {
      authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        errorMsg.style.display = 'none';

        const username = container.querySelector('#auth-username').value.trim();
        const password = container.querySelector('#auth-password').value;

        try {
          let user;
          if (this.activeTab === 'login') {
            user = StateStore.loginUser(username, password);
          } else {
            const fullname = container.querySelector('#auth-fullname').value.trim();
            const role = container.querySelector('#auth-role').value;
            user = StateStore.registerUser(username, fullname, password, role);
            // Log in immediately after registration
            StateStore.setCurrentUser(user);
          }
          
          if (onLoginSuccess) {
            onLoginSuccess(user);
          }
        } catch (err) {
          errorText.textContent = err.message;
          errorMsg.style.display = 'flex';
          
          // Micro-animation shake effect on error
          authForm.classList.add('shake-effect');
          setTimeout(() => authForm.classList.remove('shake-effect'), 500);
        }
      });
    }
  }
};

// Add standard shake effect styles dynamically if not existing
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%, 60% { transform: translateX(-6px); }
    40%, 80% { transform: translateX(6px); }
  }
  .shake-effect {
    animation: shake 0.4s ease-in-out;
  }
`;
document.head.appendChild(style);
