# AI CourseCrafter - Client

## Project Structure

```
src/
├── components/
│   ├── Layout/
│   │   ├── Layout.jsx          # Main layout wrapper with sidebar
│   │   └── Sidebar.jsx         # Navigation sidebar
│   ├── Dashboard/
│   │   ├── RoadmapWeek.jsx     # Weekly progress component
│   │   └── ProjectCard.jsx     # Project display card
│   ├── UI/
│   │   ├── Button.jsx          # Reusable button component
│   │   └── Card.jsx            # Reusable card component
│   └── index.js                # Component exports
├── Pages/
│   ├── Dashboard.jsx           # Main dashboard page
│   ├── CreateCourse.jsx        # Course creation page
│   ├── Settings.jsx            # User settings page
│   ├── Courses/
│   │   └── CourseDetail.jsx    # Course detail view
│   ├── Progress/
│   │   └── ProgressStats.jsx   # Progress analytics
│   └── Mentor/
│       └── MentorChat.jsx      # AI mentor chat
├── context/
│   └── ThemeContext.jsx        # Dark/light mode context
├── routes/
│   └── AppRoutes.jsx           # Route configuration
├── App.jsx                     # Main app component
└── main.jsx                    # App entry point
```

## Features

- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🎨 **Dark/Light Mode** - Toggle between themes
- 🧭 **Routing** - Clean navigation with React Router
- ♻️  **Reusable Components** - Modular component architecture
- 🎯 **Context API** - Centralized state management for themes

## Routes

- `/` - Dashboard (default)
- `/courses` - Course details and weekly content
- `/progress` - Learning analytics and progress stats
- `/mentor` - AI mentor chat interface
- `/create` - Create new courses
- `/settings` - User preferences and account settings

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open http://localhost:5173 in your browser

## Components

### Layout Components
- **Layout**: Main wrapper with sidebar and content area
- **Sidebar**: Navigation menu with theme toggle

### UI Components
- **Button**: Configurable button with variants and sizes
- **Card**: Styled container with hover effects
- **RoadmapWeek**: Weekly learning progress display
- **ProjectCard**: Project status and details

## Context

### ThemeContext
Provides dark/light mode functionality throughout the app:
```jsx
const { darkMode, toggleDarkMode } = useTheme();
```

## Styling

- Uses **Tailwind CSS** for styling
- Responsive design with mobile-first approach
- Dark mode support with automatic theme switching
- Custom color scheme for brand consistency