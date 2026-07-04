# Project Page Component

A modern, responsive project details page component for the InnerSource Portal project. This component displays detailed information about a specific project, including statistics, contributors, and language usage.

## Features

- **Responsive Design**: Adapts to desktop, tablet, and mobile screens
- **Project Statistics**: Stars, forks, commits, subscribers, and open issues
- **Contributors Section**: Displays project owner and contributors
- **Language Usage Visualization**: Shows language breakdown with color-coded progress bars
- **Modern UI**: Clean, card-based layout with TailwindCSS styling

## Implementation Details

### Component Structure

```tsx
interface ProjectPageProps {
  project: Project;
}

const ProjectPage: React.FC<ProjectPageProps> = ({ project }) => {
  // Component implementation
};
```

### Key Sections

1. **Navbar**: HCLSoftware branding with responsive hamburger menu
2. **Project Header**: Project logo, title, and description
3. **Statistics Section**: Key metrics about the project
4. **Contributors Section**: List of contributors with avatars
5. **Language Usage Section**: Visualization of language breakdown
6. **Action Section**: "Request Access" button with hover animation

### Usage in App.tsx

The ProjectPage component is integrated into the application's routing system:

```tsx
<Router>
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route
      path="/projects/:projectName"
      element={<ProjectPageWrapper projects={projects} />}
    />
  </Routes>
</Router>
```

A wrapper component (`ProjectPageWrapper`) is used to find the appropriate project from the URL parameter and pass it to the ProjectPage component.

## Design Decisions

1. **Card-Based Layout**: Each section is contained in a card with consistent styling for a clean, modern look
2. **Icon Usage**: React Icons (from react-icons/fa) for visual indicators of different metrics
3. **Responsive Grid**: Grid layout for desktop that stacks on mobile
4. **Color Coding**: Consistent color scheme for different metrics and languages
5. **Fallback Handling**: Image error handling with fallback images

## How to Test

1. Navigate to the homepage
2. Click on any project card to view its details
3. The URL will update to `/projects/[projectName]`
4. The ProjectPage component will display detailed information about the selected project

## Future Enhancements

- Add ability to edit project details
- Implement real-time statistics updates
- Add project activity timeline
- Enhance contributor section with contribution metrics
