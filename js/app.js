/**
 * Quiz Platform Main Application Router & Entry Controller
 */
import { StateStore } from './store.js';
import { AuthController } from './auth.js';
import { DashboardController } from './dashboard.js';
import { AdminController } from './admin.js';
import { QuizEngine } from './quiz.js';

const App = {
  currentRoute: 'auth', // 'auth', 'student-dashboard', 'admin-dashboard', 'quiz-play', 'quiz-result'
  currentParams: null,  // Holds route parameters like quizId or attemptId
  theme: 'dark',        // 'dark' or 'light'

  init() {
    // 1. Initialize StateStore
    StateStore.init();

    // 2. Initialize Theme
    this.initTheme();

    // 3. Bind Global Header / Navbar UI elements
    this.bindGlobalListeners();

    // 4. Determine Initial Route based on Auth Session
    this.checkSessionAndRoute();
  },

  initTheme() {
    const savedTheme = localStorage.getItem('quiz_theme') || 'dark';
    this.theme = savedTheme;
    document.documentElement.setAttribute('data-theme', savedTheme);
    this.updateThemeIcon();
  },

  updateThemeIcon() {
    const sunIcon = document.getElementById('theme-icon-sun');
    const moonIcon = document.getElementById('theme-icon-moon');
    if (!sunIcon || !moonIcon) return;

    if (this.theme === 'light') {
      sunIcon.style.display = 'block';
      moonIcon.style.display = 'none';
    } else {
      sunIcon.style.display = 'none';
      moonIcon.style.display = 'block';
    }
  },

  toggleTheme() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', this.theme);
    localStorage.setItem('quiz_theme', this.theme);
    this.updateThemeIcon();

    // Re-render chart in admin view if currently in admin-dashboard (since Chart.js colors are grid-dependent)
    if (this.currentRoute === 'admin-dashboard') {
      this.navigate('admin-dashboard');
    }
  },

  bindGlobalListeners() {
    // Theme Toggle
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => this.toggleTheme());
    }

    // Logout Action
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        StateStore.logout();
        this.navigate('auth');
      });
    }

    // Quick Role Switchers (Developer ease-of-use tools)
    const switchStudent = document.getElementById('quick-switch-student');
    const switchAdmin = document.getElementById('quick-switch-admin');

    if (switchStudent) {
      switchStudent.addEventListener('click', () => {
        const users = StateStore.getUsers();
        const std = users.find(u => u.role === 'student');
        if (std) {
          StateStore.setCurrentUser(std);
          this.navigate('student-dashboard');
        }
      });
    }

    if (switchAdmin) {
      switchAdmin.addEventListener('click', () => {
        const users = StateStore.getUsers();
        const adm = users.find(u => u.role === 'admin');
        if (adm) {
          StateStore.setCurrentUser(adm);
          this.navigate('admin-dashboard');
        }
      });
    }
  },

  checkSessionAndRoute() {
    const currentUser = StateStore.getCurrentUser();
    if (!currentUser) {
      this.navigate('auth');
    } else if (currentUser.role === 'admin') {
      this.navigate('admin-dashboard');
    } else {
      this.navigate('student-dashboard');
    }
  },

  navigate(route, params = null) {
    // Prevent leaving quiz play without confirmation (safeguard)
    if (this.currentRoute === 'quiz-play' && route !== 'quiz-play' && QuizEngine.isPlaying) {
      if (!confirm('Warning: If you navigate away, your quiz progress will be submitted as-is. Are you sure?')) {
        return;
      }
      // If confirmed, finish quiz immediately
      QuizEngine.finishQuiz(document.getElementById('main-content'), null);
    }

    this.currentRoute = route;
    this.currentParams = params;
    this.updateLayoutLayout();
    this.renderRouteView();
  },

  updateLayoutLayout() {
    const header = document.getElementById('app-header');
    const sidebar = document.getElementById('app-sidebar');
    const currentUser = StateStore.getCurrentUser();

    if (this.currentRoute === 'auth' || !currentUser) {
      header.style.display = 'none';
      sidebar.style.display = 'none';
      return;
    }

    // Populate user profile info in navigation header
    header.style.display = 'flex';
    document.getElementById('user-display-name').textContent = currentUser.name;
    document.getElementById('user-display-role').textContent = currentUser.role;
    
    // First letter avatar
    const avatar = document.getElementById('avatar-letter');
    avatar.textContent = currentUser.name.charAt(0).toUpperCase();
    avatar.style.background = currentUser.role === 'admin' ? 'var(--info)' : 'var(--primary)';

    // Show sidebar (Unless user is actively taking a quiz - for maximum quiz focus area)
    if (this.currentRoute === 'quiz-play') {
      sidebar.style.display = 'none';
    } else {
      sidebar.style.display = 'flex';
      this.renderSidebarMenu(currentUser);
    }
  },

  renderSidebarMenu(user) {
    const navList = document.getElementById('sidebar-nav-list');
    if (!navList) return;

    if (user.role === 'admin') {
      navList.innerHTML = `
        <li>
          <div class="sidebar-link ${this.currentRoute === 'admin-dashboard' ? 'active' : ''}" id="side-admin-dash">
            <i class="fa-solid fa-chart-line"></i> Dashboard Stats
          </div>
        </li>
      `;

      const sideAdminDash = navList.querySelector('#side-admin-dash');
      if (sideAdminDash) {
        sideAdminDash.addEventListener('click', () => this.navigate('admin-dashboard'));
      }

    } else {
      // Student Sidebar Links
      navList.innerHTML = `
        <li>
          <div class="sidebar-link ${this.currentRoute === 'student-dashboard' ? 'active' : ''}" id="side-student-dash">
            <i class="fa-solid fa-graduation-cap"></i> Assessments
          </div>
        </li>
      `;

      const sideStudentDash = navList.querySelector('#side-student-dash');
      if (sideStudentDash) {
        sideStudentDash.addEventListener('click', () => this.navigate('student-dashboard'));
      }
    }
  },

  renderRouteView() {
    const mainContent = document.getElementById('main-content');
    if (!mainContent) return;

    switch (this.currentRoute) {
      case 'auth':
        AuthController.render('main-content', (user) => {
          if (user.role === 'admin') {
            this.navigate('admin-dashboard');
          } else {
            this.navigate('student-dashboard');
          }
        });
        break;

      case 'student-dashboard':
        DashboardController.render(
          'main-content',
          (quizId) => this.navigate('quiz-play', { quizId }),
          (attemptId) => this.navigate('quiz-result', { attemptId })
        );
        break;

      case 'admin-dashboard':
        AdminController.render('main-content', () => {
          // Callback when dashboard state modifies (e.g. quiz deleted / created)
        });
        break;

      case 'quiz-play':
        if (!this.currentParams || !this.currentParams.quizId) {
          this.navigate('student-dashboard');
          return;
        }
        QuizEngine.renderPlay(
          'main-content', 
          this.currentParams.quizId, 
          (attemptId) => this.navigate('quiz-result', { attemptId })
        );
        break;

      case 'quiz-result':
        if (!this.currentParams || !this.currentParams.attemptId) {
          this.navigate('student-dashboard');
          return;
        }
        QuizEngine.renderResult(
          'main-content', 
          this.currentParams.attemptId, 
          () => this.navigate('student-dashboard')
        );
        break;

      default:
        mainContent.innerHTML = `<div class="card"><p class="color-danger">404 - View Not Found</p></div>`;
    }
  }
};

// Initialize App on DOM Content Loaded
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
