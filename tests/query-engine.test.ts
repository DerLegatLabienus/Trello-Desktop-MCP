import { QueryEngine } from '../src/query-engine';
import { TrelloCard, QueryFilter } from '../src/types';

describe('QueryEngine', () => {
  const mockCards: TrelloCard[] = [
    {
      id: 'card1',
      name: 'Active Assignment 1',
      description: 'ASAP task',
      listId: 'list1',
      boardId: 'board1',
      due: new Date('2026-05-25').toISOString(),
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
      name: 'Buy groceries',
      description: 'Shopping list',
      listId: 'list2',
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
  ];

  it('should filter cards by list name', () => {
    const engine = new QueryEngine(mockCards);
    const filter: QueryFilter = { listName: 'Active Assignment' };
    const results = engine.query(filter);
    expect(results.length).toBe(1);
    expect(results[0].name).toBe('Active Assignment 1');
  });

  it('should filter cards by due date range', () => {
    const engine = new QueryEngine(mockCards);
    const filter: QueryFilter = {
      dueDateRange: {
        start: new Date('2026-05-24'),
        end: new Date('2026-05-26'),
      },
    };
    const results = engine.query(filter);
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('card1');
  });

  it('should filter out archived cards by default', () => {
    const archivedCard = { ...mockCards[0], closed: true };
    const engine = new QueryEngine([...mockCards, archivedCard]);
    const filter: QueryFilter = { archived: false };
    const results = engine.query(filter);
    expect(results.length).toBe(2);
  });

  it('should filter cards by name pattern', () => {
    const engine = new QueryEngine(mockCards);
    const filter: QueryFilter = { cardNamePattern: 'Buy' };
    const results = engine.query(filter);
    expect(results.length).toBe(1);
    expect(results[0].name).toBe('Buy groceries');
  });

  it('should convert TrelloCard to Task', () => {
    const engine = new QueryEngine(mockCards);
    const task = engine.cardToTask(mockCards[0]);
    expect(task.id).toBe('card1');
    expect(task.name).toBe('Active Assignment 1');
    expect(task.dueDate).toBeInstanceOf(Date);
    expect(task.urgencyKeywords).toContain('ASAP');
  });
});
