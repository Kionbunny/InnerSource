# InnerSource Portal - Architecture Documentation

## Data Flow Architecture

This application follows a clean architecture pattern to ensure separation of concerns and maintainability. The following explains how data flows through the application:

### 1. Service Layer (`/src/services`)

The service layer is responsible for data retrieval and manipulation, abstracting the data source from the UI.

**Key File: `projectService.ts`**

```typescript
// Example implementation
export const projectService = {
  getProjects: async (): Promise<Project[]> => {
    // Currently fetches from local JSON file
    // In the future, can be updated to use API endpoints
    const response = await fetch("/assets/data/repos.json");
    if (!response.ok) throw new Error("Failed to fetch projects");
    return await response.json();
  },

  getProjectByName: async (name: string): Promise<Project | undefined> => {
    const projects = await projectService.getProjects();
    return projects.find(
      (p) => p.name === name || p._InnerSourceMetadata?.title === name
    );
  },

  // Other data manipulation methods...
};
```

### 2. Custom Hooks Layer (`/src/hooks`)

Custom hooks provide reusable business logic and state management that can be shared across components.

**Key File: `useProjects.ts`**

```typescript
export const useProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await projectService.getProjects();
        setProjects(data);
        setLoading(false);
      } catch (err) {
        setError("Failed to load projects");
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  // Additional utility functions for filtering, sorting, etc.

  return { projects, loading, error, filterProjects, getTechStacks };
};
```

### 3. Container Components

Container components connect to the data layer and pass data to presentational components.

**Example: `ProjectPageContainer` in App.tsx**

```typescript
const ProjectPageContainer = () => {
  const { projectName } = useParams<{ projectName: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const foundProject = await projectService.getProjectByName(projectName);
        setProject(foundProject);
        setLoading(false);
      } catch (err) {
        // Error handling
      }
    };
    fetchProject();
  }, [projectName]);

  // Render loading, error, or the ProjectPage component
};
```

### 4. Presentational Components

Focused solely on rendering UI based on props, with minimal business logic.

**Example: `ProjectPage.tsx`**

```typescript
interface ProjectPageProps {
  project: Project;
}

const ProjectPage: React.FC<ProjectPageProps> = ({ project }) => {
  // Render UI based on project data
};
```

## Benefits of This Architecture

1. **Separation of Concerns**: Each layer has a specific responsibility.
2. **Testability**: Services and hooks can be tested independently of UI.
3. **Maintainability**: Changes to data sources don't require UI changes.
4. **Reusability**: Hooks and services can be reused across components.
5. **Future-Ready**: Easily switch to API endpoints by updating only the service layer.

## How to Extend This Architecture

### Adding a New Data Source

1. Update the service methods to fetch from the new source
2. No changes needed to hooks or components

### Adding New Features

1. Add new methods to the service layer if needed
2. Create or update hooks to use these methods
3. Components can use the hooks without knowing the data source

## TypeScript Types

The application uses strict TypeScript typing with interfaces defined in `/src/types/Project.ts`:

```typescript
export interface Project {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  // ... other properties
  _InnerSourceMetadata?: InnerSourceMetadata;
}

export interface InnerSourceMetadata {
  title?: string;
  project_logo?: string;
  // ... other properties
}
```

This ensures type safety throughout the application, from data fetching to UI rendering.
