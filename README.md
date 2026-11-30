# CodeArena — Coding Contest and Hackathon Management System Frontend

A modern, responsive React + Vite frontend for managing collegiate coding competitions, hackathons, team assemblies, and rule enforcement.

## Project Information

| Detail | Description |
|---|---|
| **Project Title** | CodeArena — Coding Contest and Hackathon Management System |
| **Case Study Number** | 161 |
| **Student Name** | Rashmeet Kaur Nanade |
| **Course** | B.Tech Computer Science Engineering |
| **Frontend Framework** | React.js (v19) + Vite (v6) |
| **Styling** | Tailwind CSS (v4) |
| **Icons** | Lucide React |
| **Routing** | React Router DOM (v7) |
| **HTTP Client** | Axios |
| **Backend Repository** | [https://github.com/krashmeet033-sys/NODE-JS-FINAL-PROJECT-](https://github.com/krashmeet033-sys/NODE-JS-FINAL-PROJECT-) |
| **Frontend Repository** | [https://github.com/krashmeet033-sys/CODING-CONTEST-HACKATHON-FRONTEND](https://github.com/krashmeet033-sys/CODING-CONTEST-HACKATHON-FRONTEND) |

---

## Features

1. **Role-Based Portals & Authentication:**
   - Student & Organizer role separation.
   - JWT authentication persistence in `localStorage`.
   - Protected client-side routing (`ProtectedRoute`).
   - One-click demo account switcher for evaluation.

2. **Event & Hackathon Management:**
   - Public contest browsing with search and capacity indicators.
   - Full event details with dynamic maximum team size (`maxTeamSize`).
   - Organizer contest creation, editing, and deletion.

3. **Team Assembly & Capacity Governance:**
   - Student team creation (auto-registers creator as member #1).
   - Team browsing with live capacity progress bars.
   - Single-team-per-event rule enforcement.
   - Real-time team joining with maximum member limit validation.

4. **Organizer Roster Inspection:**
   - Detailed inspection of all teams and member rosters (name, email, role) per event.

5. **User Experience:**
   - Responsive design for mobile, tablet, and desktop.
   - Accessible modal dialogs and alert banners.
   - Loading spinners, empty states, and error handling.

---

## Project Structure

```text
CODING-CONTEST-HACKATHON-FRONTEND/
├── index.html               # Main HTML entry with typography and metadata
├── vite.config.js           # Vite configuration with proxy and Tailwind
├── package.json             # Dependencies and scripts
├── .env.example             # Environment template
├── .gitignore               # Ignored artifacts (node_modules, dist, .env)
├── src/
│   ├── main.jsx             # React root mount
│   ├── App.jsx              # Router definitions
│   ├── index.css            # Tailwind styling and custom scrollbar
│   ├── api/
│   │   └── axiosClient.js   # Centralized Axios client with JWT interceptor
│   ├── context/
│   │   └── AuthContext.jsx  # Authentication state & role detection
│   ├── components/
│   │   ├── layout/          # Navbar, Footer, AppLayout
│   │   ├── common/          # ProtectedRoute guard
│   │   └── ui/              # Button, Card, Badge, Alert, Modal, EmptyState, LoadingSpinner
│   └── pages/
│       ├── Landing.jsx      # High-tech landing showcase
│       ├── Login.jsx        # Sign in form with demo quick-fill
│       ├── Register.jsx     # Student registration form
│       ├── Events.jsx       # Public competitions listing
│       ├── EventDetail.jsx  # Event details & team participation
│       ├── StudentDashboard.jsx   # Student portal
│       ├── OrganizerDashboard.jsx # Organizer governance portal
│       ├── Profile.jsx      # Account profile view
│       └── NotFound.jsx     # 404 page
```

---

## Local Setup & Running

### Prerequisites
- Node.js (v18+)
- Backend running on `http://localhost:5000`

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build for Production
```bash
npm run build
```
Generates production-ready static assets in the `dist/` directory.

---

## License
Academic project submission for B.Tech CSE (Case Study 161) — Rashmeet Kaur Nanade.
