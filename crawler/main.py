from github_client import GitHubClient
from dotenv import load_dotenv
import os
from pathlib import Path
from datetime import datetime
import requests
import csv

def main():
    load_dotenv()
    
    # Load from .env
    github_token = os.getenv("GITHUB_TOKEN")
    onboarded_project_repo_urls = os.getenv("ONBOARDED_PROJECT_URLS", "")
    filename = "repos.json"
    repo_data_filePath = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..",  "clientx", "src", "assets", "data", filename)

    # Ensure the images directory exists
    images_dir = Path(__file__).parent.parent / "clientx" / "src" / "assets" / "images"
    os.makedirs(images_dir, exist_ok=True)
    
    if not github_token:
        raise ValueError("GITHUB_TOKEN is not set in .env")
    
    # Instantiate GitHub API client
    client = GitHubClient(github_token)
    client.repoFilePath = repo_data_filePath
    print("GitHub client initialized.")    

    # Process repositories - fetch metadata and contributors in one go
    repos = [url.strip() for url in onboarded_project_repo_urls.split(",") if url.strip()]
    
    for repo in repos:
        print(f"\n{'='*60}")
        print(f"Processing repository: {repo}")
        print('='*60)
        
        client.convert_to_api_url(repo_url=repo)
        
        # Fetch repository metadata
        metadata = client.get_repo_metadata()
        if not metadata:
            print(f"❌ Failed to fetch metadata for {repo}")
            continue
        
        # Fetch contributors for this repository
        client.get_contributors(repo_url=repo)
        
        # Find all contributors for this repository from the collaborator_list
        repo_contributors = [c for c in client.collaborator_list if c.get("repo_url") == repo]
        
        if repo_contributors:
            # Sort by commit_count (contributions) descending
            sorted_contributors = sorted(
                repo_contributors, 
                key=lambda x: x.get("commit_count", 0), 
                reverse=True
            )
            
            # Get top 5 if more than 5, otherwise all
            top_contributors = sorted_contributors[:5] if len(sorted_contributors) > 5 else sorted_contributors
            
            # Format as array of [commit_count, username]
            metadata["top_contributor"] = [
                [c.get("commit_count", 0), c.get("git_username", "unknown")] 
                for c in top_contributors
            ]
            
            print(f"✅ Top {len(top_contributors)} contributor(s):")
            for i, contrib in enumerate(top_contributors, 1):
                print(f"   {i}. {contrib.get('git_username')} - {contrib.get('commit_count')} commits")
        else:
            metadata["top_contributor"] = []
            print("⚠️ No contributors found for this repository")
        
        # Add metadata with top contributor to the repo list
        client.repo_list.append(metadata)

    # Save results to repos.json
    output_file = Path(client.repoFilePath)
    if output_file.exists():
        # Backup old repos.json with timestamp
        date_format = "%m-%d-%H-%M"
        timestamp = datetime.now().strftime(date_format)
        backup_file = output_file.with_name(f"repos_{timestamp}.json")
        print(f"\n📦 Backing up old repos.json to {backup_file}")
        output_file.rename(backup_file)

    client.save_to_json(output_file)
    print(f"\n✅ Successfully saved {len(client.repo_list)} repositories with metadata and top contributors to {output_file}")
    
    # Optional: Also export contributors to CSV if needed
    csv_file = "collaborators.csv"
    client.dump_collaborators_to_csv(csv_file)
    print(f"✅ Exported {len(client.collaborator_list)} collaborators to {csv_file}")


if __name__ == "__main__":
    main()
