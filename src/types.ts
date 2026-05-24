// src/types.ts

export interface TrelloCard {
  id: string;
  name: string;
  description: string;
  listId: string;
  boardId: string;
  due: string | null;
  dueComplete: boolean;
  start: string | null;
  closed: boolean;
  labels: TrelloLabel[];
  members: TrelloMember[];
  lastActivity: string;
  url: string;
}

export interface TrelloLabel {
  id: string;
  name: string;
  color: string;
}

export interface TrelloMember {
  id: string;
  fullName: string;
  username: string;
}

export interface QueryFilter {
  listName?: string;
  labelIds?: string[];
  dueDateRange?: {
    start: Date;
    end: Date;
  };
  cardNamePattern?: string;
  archived?: boolean;
}

export interface Task {
  id: string;
  name: string;
  description: string;
  dueDate: Date | null;
  list: string;
  url: string;
  urgencyKeywords: string[];
}

export interface DayPlanItem {
  task: Task;
  priority: 'high' | 'medium' | 'low';
  reason: string;
  suggestedTime?: string;
}

export interface FormattingIssue {
  cardId: string;
  cardName: string;
  type: 'unclear-title' | 'missing-due-date' | 'long-description' | 'duplicate' | 'language-mix';
  priority: 'high' | 'medium' | 'low';
  suggestion: string;
}

export interface ShoppingItem {
  cardId: string;
  cardName: string;
  location: string;
  matchType: 'direct' | 'inferred';
  formattingIssues: FormattingIssue[];
}

export interface ICSEvent {
  uid: string;
  summary: string;
  description: string;
  dtstart: string;
  dtend?: string;
  allday: boolean;
  url: string;
}

export interface EventLogEntry {
  timestamp: Date;
  action: 'created' | 'modified' | 'exported' | 'audited';
  details: string;
  cardIds?: string[];
}
