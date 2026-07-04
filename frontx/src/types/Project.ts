export interface ProjectOwner {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  type?: string;
  site_admin?: boolean;
}

export interface InnerSourceMetadata {
  title?: string;
  project_logo?: string;
  motivation?: string;
  contributions?: string[];
  skills?: string[];
  owner_id?: string;
  docs?: string;
  language?: string;
}

export interface Project {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  open_issues_count: number;
  forks_count: number;
  subscribers_count: number;
  updated_at: string;
  created_at?: string;
  owner: ProjectOwner;
  language?: string;
  watchers_count?: number;
  Hit_count?: number;
  commit_count?: number;
  _InnerSourceMetadata?: InnerSourceMetadata;
}
