import requests, json, os, base64
from utils import safe_filename
from urllib.parse import urlparse
import re

project_logo_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "clientx", "src", "assets", "images")

class GitHubClient:
    def __init__(self, token):
        self.token = token
        self.api_url = None  # Set dynamically
        self.org = None
        self.repo = None
        self.headers = None
        self.repo_list = []
        self.collaborator_list = []
        self.repoFilePath = None

    def get_contributors(self, repo_url):
        """
        Get contributors for the current repository and store in self.collaborator_list.
        Each contributor info is stored as a dict with keys: git_repo, login, commit_count, etc.
        """
        try:
            url = f"{self.api_url}/repos/{self.org}/{self.repo}/contributors?per_page=100&page=1"
            response = requests.get(url, headers=self.headers)
            if response.status_code == 200:
                contributors = response.json()
                for contributor in contributors:
                    contributor_data = {
                        "repo_url": repo_url,
                        "git_username": contributor.get("login"),
                        "commit_count": contributor.get("contributions")
                    }
                    self.collaborator_list.append(contributor_data)
                print(f"Fetched {len(contributors)} contributors for {self.repo}")
            else:
                print(f"❌ Failed to fetch contributors: {response.status_code} {response.text}")
        except Exception as e:
            print(f"Error fetching contributors: {e}")

    def dump_collaborators_to_csv(self, filename):
        """
        Dump all collaborators/contributors info from self.collaborator_list to a CSV file.
        Each item in self.collaborator_list should be a dict with keys: git_repo, login, commit_count, etc.
        """
        import csv
        if not self.collaborator_list:
            print("No collaborators to dump.")
            return
        # Collect all fieldnames from all dicts
        fieldnames = set()
        for item in self.collaborator_list:
            fieldnames.update(item.keys())
        fieldnames = list(fieldnames)
        with open(filename, "w", newline="") as csvfile:
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writeheader()
            for item in self.collaborator_list:
                writer.writerow(item)
        
    
    def convert_to_api_url(self, repo_url):
        try:
            
            parsed = urlparse(repo_url)
            path_parts = parsed.path.strip('/').split('/')

            if len(path_parts) != 2:
                raise ValueError("Invalid GitHub URL format. Expected format: https://<host>/<org>/<repo>")

            self.org, self.repo = path_parts
            host = parsed.netloc

            # Determine API URL and Auth Header
            if "github.com" == host:
                self.api_url = "https://api.github.com"
                self.headers = {
                    "Authorization": f"{self.token}",
                    "Accept": "application/vnd.github.v3+json"
                }
            elif "github01" in host:  # Handle github01 enterprise instance
                self.api_url = f"{parsed.scheme}://{host}/api/v3"
                self.headers = {
                    "Authorization": f"Bearer {self.token}",
                    "Accept": "application/vnd.github.v3+json"
                }
            else:
                self.api_url = f"{parsed.scheme}://{host}/api/v3"
                self.headers = {
                    "Authorization": f"Bearer {self.token}",
                    "Accept": "application/vnd.github.v3+json"
                }

            print(f"Converted API URL: {self.api_url}/repos/{self.org}/{self.repo}")
        except Exception as e:
            print(f"❌ Error converting API URL: {e}")

    def get_repo_metadata(self):
        try:
            url = f"{self.api_url}/repos/{self.org}/{self.repo}"
            response = requests.get(url, headers=self.headers)
            if response.status_code == 200:
                data = response.json()
                if not data:
                    print(f"❌ No data found for {self.repo}")
                    return None

                # Get total number of commits
                commit_count = self.get_total_commits()
                
                # Get number of open pull requests
                open_pr_count = self.get_open_pull_requests()
                
                repo_data = {
                    "project_id": data["id"],
                    "name": data["name"],
                    "full_name": data["full_name"],
                    "html_url": data["html_url"],
                    "description": data.get("description"),
                    "stargazers_count": data.get("stargazers_count", 0),
                    "updated_at": data["updated_at"],
                    "owner": data["owner"],
                    "forks_count": data.get("forks_count", 0),
                    "open_issues_count": data.get("open_issues_count", 0),
                    "open_pull_requests": open_pr_count,
                    "created_at": data.get("created_at", ""),
                    "Hit_count": data.get("subscribers_count", 0),
                    "commit_count": commit_count
                }
                print(f"{repo_data['name']} metadata fetched successfully. Open PRs: {open_pr_count}, Commits: {commit_count}")

                if self.extract_innersource_metadata(repo_data):
                    return repo_data
                else:
                    print(f"⚠️ No innersource.json found in {self.repo}")
                    return repo_data
            else:
                print(f"❌ Failed to fetch metadata: {response.status_code} {response.text}")
        except Exception as e:
            print(f"Error fetching repository metadata: {e}")

    def extract_innersource_metadata(self, metadata):
        # Try multiple filename variations
        filenames = ["innersource.json", "Innersource.json"]
        
        for filename in filenames:
            url = f"{self.api_url}/repos/{self.org}/{self.repo}/contents/{filename}"
            response = requests.get(url, headers=self.headers)
            
            if response.status_code == 200 and 'content' in response.json():
                try:
                    content = base64.b64decode(response.json()['content'])
                    parsed = json.loads(content)
                    metadata["_InnerSourceMetadata"] = parsed
                    
                    print(f"✅ Found {filename} in {self.repo}")

                    # Default fallbacks
                    if('owner_Id' in parsed):
                        metadata["_InnerSourceMetadata"]["owner_id"] = parsed['owner_Id']
                    if 'owner_id' not in parsed:
                        metadata["_InnerSourceMetadata"]["owner_id"] = "unknown"
                    if 'language' in parsed:
                        metadata["language"] = parsed["language"]

                    if('motivation' in parsed):
                        repo_title = metadata["_InnerSourceMetadata"].get("title")
                        if repo_title:
                            # Try to get motivation from file first, then fall back to parsed motivation
                            motivation = self.read_motivation_from_file(self.repoFilePath, repo_title)
                            # If not found in file, use the motivation from innersource.json
                            if motivation is None and 'motivation' in parsed:
                                motivation = parsed['motivation']
                            metadata["_InnerSourceMetadata"]["motivation"] = motivation

                    # Handle logo
                    if 'project_logo' in parsed:
                        logo_path = os.path.join(project_logo_dir, metadata["name"] + ".jpg")
                        if not os.path.exists(logo_path):
                            self.download_file(parsed['project_logo'], metadata["name"] + ".jpg", project_logo_dir)
                            print(f"✅ Downloaded project logo for {self.repo}")
                        else:
                            print(f"ℹ️ Logo already exists for {self.repo}, skipping download.")
                    return True
                except Exception as e:
                    print(f"⚠️ Invalid {filename} in {self.repo}: {e}")
                    continue
            elif response.status_code == 404:
                print(f"⚠️ {filename} not found in {self.repo}, trying next variant...")
                continue
        
        print(f"⚠️ No innersource.json or Innersource.json found in {self.repo}")
        return False

    def download_file(self, file_path, filename, save_dir="downloads"):
        try:
            url = self.convert_to_raw_url(file_path)
            response = requests.get(url, headers=self.headers)
            if response.status_code == 200 and 'content' in response.json():
                os.makedirs(save_dir, exist_ok=True)
                file_data = response.json()
                content = base64.b64decode(file_data['content'])
                with open(os.path.join(save_dir, filename), "wb") as f:
                    f.write(content)
                print(f"✅ Downloaded {file_path} from {self.repo}")
            else:
                print(f"❌ File {file_path} not found in {self.repo}")
        except Exception as e:
            print(f"Error downloading file {file_path}: {e}")

    def convert_to_raw_url(self, blob_url: str) -> str:
        pattern = r"https://([^/]+)/([^/]+)/([^/]+)/blob/([^/]+)/(.*)"
        match = re.match(pattern, blob_url)
        if not match:
            raise ValueError("Invalid GitHub blob URL format.")
        domain, org, repo, branch, path = match.groups()
        api_url = f"https://{domain}/api/v3" if "github.com" not in domain else "https://api.github.com"
        return f"{api_url}/repos/{org}/{repo}/contents/{path}?ref={branch}"

    def get_total_commits(self, per_page=100):
        """
        Get the total number of commits for the current repository.
        Uses pagination to handle repositories with large numbers of commits.
        """
        try:
            # Initial request to get first page and headers
            url = f"{self.api_url}/repos/{self.org}/{self.repo}/commits?per_page={per_page}"
            response = requests.get(url, headers=self.headers)
            
            if response.status_code != 200:
                print(f"❌ Failed to fetch commits: {response.status_code} {response.text}")
                return 0
                
            # Check if we have a complete response with all commits
            if "link" not in response.headers:
                # Small repo with fewer commits than per_page
                return len(response.json())
            
            # For larger repos, we need to get the last page number from the Link header
            link_header = response.headers.get("link", "")
            last_page_match = re.search(r'page=(\d+)>; rel="last"', link_header)
            
            if last_page_match:
                last_page = int(last_page_match.group(1))
                # GitHub API returns per_page items per page, and the last page may not be full
                # So we need to check the last page content separately
                last_page_url = f"{self.api_url}/repos/{self.org}/{self.repo}/commits?per_page={per_page}&page={last_page}"
                last_page_response = requests.get(last_page_url, headers=self.headers)
                
                if last_page_response.status_code != 200:
                    # Fallback calculation if we can't get the last page
                    return (last_page - 1) * per_page
                
                # Calculate: (full pages × per_page) + (items in last page)
                return (last_page - 1) * per_page + len(last_page_response.json())
            
            return len(response.json())
        except Exception as e:
            print(f"Error fetching commit count: {e}")
            return 0

    def get_open_pull_requests(self, per_page=100):
        """
        Get the number of open pull requests for the current repository.
        Uses pagination to handle repositories with large numbers of PRs.
        """
        try:
            # Initial request to get first page and headers
            url = f"{self.api_url}/repos/{self.org}/{self.repo}/pulls?state=open&per_page={per_page}"
            response = requests.get(url, headers=self.headers)
            
            if response.status_code != 200:
                print(f"❌ Failed to fetch pull requests: {response.status_code} {response.text}")
                return 0
                
            # Check if we have a complete response with all PRs
            if "link" not in response.headers:
                # Small repo with fewer PRs than per_page
                return len(response.json())
            
            # For larger repos, we need to get the last page number from the Link header
            link_header = response.headers.get("link", "")
            last_page_match = re.search(r'page=(\d+)>; rel="last"', link_header)
            
            if last_page_match:
                last_page = int(last_page_match.group(1))
                # GitHub API returns per_page items per page, and the last page may not be full
                # So we need to check the last page content separately
                last_page_url = f"{self.api_url}/repos/{self.org}/{self.repo}/pulls?state=open&per_page={per_page}&page={last_page}"
                last_page_response = requests.get(last_page_url, headers=self.headers)
                
                if last_page_response.status_code != 200:
                    # Fallback calculation if we can't get the last page
                    return (last_page - 1) * per_page
                
                # Calculate: (full pages × per_page) + (items in last page)
                return (last_page - 1) * per_page + len(last_page_response.json())
            
            return len(response.json())
        except Exception as e:
            print(f"Error fetching open pull requests count: {e}")
            return 0

    def save_to_json(self, filename):
        try:
            with open(filename, "w") as f:
                json.dump(self.repo_list, f, indent=4)
        except Exception as e:
            print(f"Error saving to JSON file {filename}: {e}")

    def read_motivation_from_file(self, filepath, project_name):
        """
        Read motivation from a repository JSON file based on project name.
        Returns the motivation text if found, None otherwise.
        """
        if not filepath or not project_name:
            return None
            
        try:
            with open(filepath, "r") as f:
                data = json.load(f)
                for repo in data:
                    if "_InnerSourceMetadata" in repo and "title" in repo["_InnerSourceMetadata"]:
                        repo_title = repo["_InnerSourceMetadata"]["title"]
                        if repo_title and project_name and repo_title.strip().replace(" ", "") == project_name.strip().replace(" ", ""):
                            return repo["_InnerSourceMetadata"].get("motivation")
        except Exception as e:
            print(f"Error reading motivation from file {filepath}: {e}")
        return None