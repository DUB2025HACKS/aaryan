# Dream Ticket Agent

An AI-powered Atlassian Forge app that uses Rovo Agent to automatically break down feature requests into Jira stories and sub-tasks with effort estimates.

## Features

- 🤖 **AI-Powered Analysis**: Uses Rovo Agent to intelligently analyze feature requests
- 📋 **Automatic Breakdown**: Converts feature requests into structured Jira stories and sub-tasks
- 📊 **Effort Estimation**: Provides story points and time estimates for each task
- 🎯 **Consistent Format**: Ensures all outputs follow a standardized JSON structure

## Project Structure

```
dream-ticket-agent/
├── src/
│   ├── index.js          # Main entry point
│   └── rovo-action.js    # Rovo Agent action handler
├── static/
│   └── index.html        # UI for the app
├── .cursor/
│   └── rules/
│       └── rovo-output-format.mdc  # AI output format rules
├── manifest.yml          # Forge app configuration
├── package.json          # Dependencies and scripts
└── README.md            # This file
```

## Rovo Agent Configuration

The app includes a custom Rovo Agent action called `auto-ticket-creation` that:

1. Takes a feature request as input
2. Analyzes the request using AI
3. Breaks it down into actionable tasks
4. Provides story point estimates
5. Returns structured JSON output

## Output Format

The Rovo Agent returns data in the following JSON format:

```json
{
  "summary": "One-sentence summary for the Jira Story",
  "description": "Detailed description of the feature based on input",
  "tasks": [
    {
      "title": "Sub-task 1 Title",
      "type": "Sub-task",
      "storyPoints": 3,
      "timeEstimate": "6h"
    },
    {
      "title": "Sub-task 2 Title", 
      "type": "Sub-task",
      "storyPoints": 5,
      "timeEstimate": "1d"
    }
  ]
}
```

## Development

### Prerequisites

- Node.js 18+
- Atlassian Forge CLI
- Atlassian account with Forge access

### Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Install the Forge CLI:
   ```bash
   npm install -g @forge/cli
   ```

3. Login to Forge:
   ```bash
   forge login
   ```

### Running the App

1. Start the development tunnel:
   ```bash
   forge tunnel
   ```

2. Deploy the app:
   ```bash
   forge deploy
   ```

3. Install the app in your Atlassian site:
   ```bash
   forge install
   ```

## Usage

1. Navigate to your Jira instance
2. Open the Dream Ticket Agent app
3. Enter your feature request in the text area
4. Click "Generate Tickets"
5. The AI will analyze your request and return structured Jira stories and sub-tasks

## AI Output Rules

The app includes strict formatting rules in `.cursor/rules/rovo-output-format.mdc` that ensure:

- All responses are valid JSON
- No additional text or formatting is included
- Story points follow Fibonacci sequence (1, 2, 3, 5, 8)
- Time estimates use consistent format (e.g., "2h", "1d")
- All required fields are present

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details
