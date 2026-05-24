# Trello Task Agent Wrapper

A Node.js agent wrapper for the Trello MCP that provides intelligent task management, day planning, location-based shopping, and calendar integration.

## Features

- **Task Querying**: Filter cards by list, label, due date, and pattern
- **Day Planner**: Sort tasks by due date and urgency, suggest daily schedule
- **Shopping by Location**: Find shopping items by location with formatting suggestions
- **Formatting Auditor**: Detect formatting issues (unclear titles, long descriptions, missing due dates, duplicates, language mix)
- **ICS Calendar Export**: Generate importable calendar files
- **Event Logging**: Audit trail of all agent actions

## Installation

```bash
npm install
npm run build
```

## Usage

```typescript
import { TrelloTaskAgent } from './src/agent';

const agent = new TrelloTaskAgent(trelloCards, trelloClient);

// Plan the day
const { plan, textSummary } = await agent.planDay('Active Assignments');
console.log(textSummary);

// Find shopping items
const { items } = await agent.findShoppingByLocation('hardware store');

// Audit a list
const { issues } = await agent.auditList('list-id');

// Export calendar
const { icsContent } = await agent.exportCalendar();
```

## Architecture

- **QueryEngine**: Queries and filters Trello cards
- **DayPlanner**: Sorts tasks by due date and urgency
- **FormattingAuditor**: Detects formatting issues
- **LocationMatcher**: Finds cards by location keywords
- **ICSExporter**: Generates iCalendar format
- **TrelloWriter**: Updates cards with logs
- **TextFormatter**: Formats output for humans
- **LogFormatter**: Formats audit log entries

## Testing

```bash
npm test
npm run type-check
```

## License

MIT
