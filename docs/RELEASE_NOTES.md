# InnerSource Portal - Release Notes

# Release Notes – v2.1.0

Release Date: July 31, 2025

## Overview

Version 2.1.0 marks a significant step toward automation and enhanced usability. With this update, the onboarding of InnerSource projects becomes fully automated, while the user experience benefits from a more intuitive and informative UI.

## Key Features

### 1. 🕷 Automated Project Onboarding
A new crawler has been introduced to eliminate the need for manual project entry. It scans configured GitHub instances and auto-registers eligible repositories.

### 2. 🔁 Scheduled Metadata Sync
Projects now benefit from an automated sync mechanism that periodically updates GitHub metadata like stars, forks, issues, and subscribers, ensuring that analytics always reflect the latest repository state.

### 3. 🖥 New UI Enhancements
Every project now has its own dedicated detail page, featuring structured metadata, analytics, and a cleaner layout to support easier discovery and analysis.

## Upgrade Notes

- Ensure that the GitHub API token used by the crawler has adequate permissions.
- Review and configure sync intervals using the provided environment settings or scheduler config.
