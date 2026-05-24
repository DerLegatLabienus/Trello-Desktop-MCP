import { FormattingAuditor } from '../src/analysis/formatting-auditor';
import type { TrelloCard } from '../src/types';

describe('FormattingAuditor', () => {
  const mockCards: TrelloCard[] = [
    {
      id: 'card1',
      name: '1. Some long task that has three different things to do and should be split',
      description: 'Very long description ' + 'a'.repeat(250),
      listId: 'list1',
      boardId: 'board1',
      due: null,
      dueComplete: false,
      start: null,
      closed: false,
      labels: [],
      members: [],
      lastActivity: new Date().toISOString(),
      url: 'https://trello.com/c/abc',
    },
    {
      id: 'card2',
      name: 'משהו בעברית English mix',
      description: 'Mixed language task',
      listId: 'list1',
      boardId: 'board1',
      due: null,
      dueComplete: false,
      start: null,
      closed: false,
      labels: [],
      members: [],
      lastActivity: new Date().toISOString(),
      url: 'https://trello.com/c/def',
    },
    {
      id: 'card3',
      name: 'ASAP - fix the bug',
      description: 'Important fix',
      listId: 'Active Assignments',
      boardId: 'board1',
      due: null,
      dueComplete: false,
      start: null,
      closed: false,
      labels: [],
      members: [],
      lastActivity: new Date().toISOString(),
      url: 'https://trello.com/c/ghi',
    },
  ];

  it('should detect long descriptions', () => {
    const auditor = new FormattingAuditor(mockCards);
    const issues = auditor.audit();
    const longDesc = issues.find(i => i.type === 'long-description');
    expect(longDesc).toBeDefined();
    expect(longDesc?.cardId).toBe('card1');
  });

  it('should detect missing due dates in Active Assignments', () => {
    const auditor = new FormattingAuditor(mockCards);
    const issues = auditor.audit();
    const missingDue = issues.find(
      i => i.type === 'missing-due-date' && i.cardId === 'card3'
    );
    expect(missingDue).toBeDefined();
  });

  it('should detect mixed language usage', () => {
    const auditor = new FormattingAuditor(mockCards);
    const issues = auditor.audit();
    const mixedLang = issues.find(i => i.type === 'language-mix');
    expect(mixedLang).toBeDefined();
    expect(mixedLang?.cardId).toBe('card2');
  });

  it('should mark issues with appropriate priority', () => {
    const auditor = new FormattingAuditor(mockCards);
    const issues = auditor.audit();
    const missingDue = issues.find(i => i.type === 'missing-due-date');
    expect(missingDue?.priority).toBe('high');
  });
});
