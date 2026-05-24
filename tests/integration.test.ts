import { TrelloTaskAgent } from '../src/agent';
import { TrelloCard } from '../src/types';

describe('TrelloTaskAgent - Integration', () => {
  const mockCards: TrelloCard[] = [
    {
      id: 'card1',
      name: 'Active Assignment 1 - URGENT',
      description: 'This is a task',
      listId: 'list1',
      boardId: 'board1',
      due: new Date('2026-05-29').toISOString(),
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
      name: 'לקנות צמיגים לרכב',
      description: 'Car tires needed',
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

  const mockTrelloClient = {
    update_card: jest.fn().mockResolvedValue({ id: 'card1' }),
    create_card: jest.fn().mockResolvedValue({ id: 'card3' }),
  };

  it('should execute plan day workflow', async () => {
    const agent = new TrelloTaskAgent(mockCards, mockTrelloClient);
    const result = await agent.planDay('Active Assignment');

    expect(result.plan).toBeDefined();
    expect(result.plan.length).toBeGreaterThan(0);
    expect(result.plan[0].task.name).toContain('Active Assignment');
  });

  it('should execute shopping location workflow', async () => {
    const agent = new TrelloTaskAgent(mockCards, mockTrelloClient);
    const result = await agent.findShoppingByLocation('car');

    expect(result.items).toBeDefined();
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items[0].cardName).toContain('צמיגים');
  });

  it('should execute audit workflow', async () => {
    const agent = new TrelloTaskAgent(mockCards, mockTrelloClient);
    const result = await agent.auditList('list1');

    expect(result.issues).toBeDefined();
    expect(Array.isArray(result.issues)).toBe(true);
  });

  it('should export calendar events', async () => {
    const agent = new TrelloTaskAgent(mockCards, mockTrelloClient);
    const result = await agent.exportCalendar();

    expect(result.icsContent).toContain('BEGIN:VCALENDAR');
    expect(result.icsContent).toContain('Active Assignment');
  });
});
