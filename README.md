# Quizify | Online Quiz & Assessment Platform

Quizify is a high-fidelity, secure, and interactive web-based MCQ assessment platform. Built as a responsive Single Page Application (SPA), it enables educational institutions and organizations to conduct timed quizzes, track rankings via a real-time leaderboard, and analyze performance metrics using dynamic charts.

---

## 🌟 Key Features

### 👤 Role-Based Portals & Authentication
- **Student Dashboard**: 
  - Analytics on quizzes taken, overall accuracy, and global rank.
  - Interactive grid displaying open assessments with tags showing category, duration, and score parameters.
  - Complete history card log of past quiz attempts with a detail review screen.
  - Real-time **Global Leaderboard** ranking participants by points, average accuracy, and assessment counts.
- **Instructor / Admin Portal**:
  - Live statistics display counting students, assessments, and attempts.
  - Interactive double-axis analytics chart (powered by Chart.js) comparing quiz attempt counts with average score percentages.
  - **Assessment Creator & Editor**: Full CRUD interface for custom timed quizzes.
  - **Question Editor**: Custom form to manage quiz options, correct answers, and explanatory solutions.
  - **Bulk JSON Uploader**: Drag-and-drop zone to import batches of MCQs with built-in format validations.

### ⏱️ Interactive Timed Quiz Engine
- **Visual Timer System**: Displays countdown with pulse animations and red-alert states when time runs low.
- **Interactive Question Navigator**: Grid tracking question states (Answered, Visited, Flagged for Review, Current).
- **Anti-Cheat Monitoring**: Tracks tab visibility and window focus. Displays security warnings on infraction and automatically submits the attempt if warnings exceed the threshold (3 warnings).
- **Negative Marking Support**: Configurable penalty metrics for incorrect selections.
- **Detailed Solution Explanations**: Immediate post-submit reviews detailing correct choices, selected answers, and conceptual breakdowns.

### 🎨 Modern Premium Aesthetics
- Dynamic **Light / Dark Mode** theme switcher.
- Curated HSL color palette featuring deep space backgrounds, glowing accents, and glassmorphism.
- Responsive design tailored for mobile screens, tablets, and desktop displays.

---

## 📂 Project Architecture

```text
quiz-platform/
├── index.html            # Core HTML template shell (SPA views and modal definitions)
├── style.css             # Unified style sheet (theme variables, CSS layouts, and animations)
├── package.json          # Vite bundler dependencies & local development script
├── README.md             # Documentation overview
└── js/
    ├── app.js            # SPA route controller, layout manager, and theme toggle hook
    ├── store.js          # Persistent local storage database containing pre-seeded data
    ├── auth.js           # Authentication dialog rendering and validations
    ├── dashboard.js      # Student dashboard and leaderboard layout renderer
    ├── admin.js          # Admin reports dashboard, Chart.js bindings, and uploader forms
    └── quiz.js           # Quiz engine, timer tick loops, tab blur monitor, and score summaries
```

---

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/vimalapradeepa/Online-Quiz-Assessment-Platform.git
   cd Online-Quiz-Assessment-Platform
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local Vite development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to the local address displayed in your terminal (usually **`http://localhost:3000/`**).

---

## 🔑 Demo Account Credentials

To test the role features immediately, log in using these pre-seeded accounts:

| Role | Username | Password |
| :--- | :--- | :--- |
| **Student** | `student` | `password123` |
| **Instructor / Admin** | `admin` | `password123` |

---

## 🛠️ Built With
- **HTML5 & CSS3** (Custom Properties, Flexbox, Grid)
- **Vanilla ES6 JavaScript** (Modular Design)
- **Chart.js** (Dynamic statistics graphs)
- **FontAwesome** (Micro-icons)
- **Vite** (Local bundler and hot-reloading dev server)
