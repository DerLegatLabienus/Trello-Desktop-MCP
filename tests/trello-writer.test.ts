import { TrelloWriter } from '../src/trello-writer';
import { EventLogEntry } from '../src/types';

describe('TrelloWriter', () => {
  // Mock the Trello MCP client
  const mockTrelloClient = {
    update_card: jest.fn().mockResolvedValue({ id: 'card1' }),
    create_card: jest.fn().mockResolvedValue({ id: 'card2' }),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should append log entry to card description', async () => {
    const writer = new TrelloWriter(mockTrelloClient as any);
    const logEntry: EventLogEntry = {
      timestamp: new Date('2026-05-24T14:30:00Z'),
      action: 'audited',
      details: 'Found formatting issues',
      cardIds: ['card1'],
    };

    await writer.appendLogEntry('card1', 'Old description', logEntry);

    expect(mockTrelloClient.update_card).toHaveBeenCalledWith(
      expect.objectContaining({
        cardId: 'card1',
        desc: expect.stringContaining('Old description'),
      })
    );
  });

  it('should append log entry to empty description', async () => {
    const writer = new TrelloWriter(mockTrelloClient as any);
    const logEntry: EventLogEntry = {
      timestamp: new Date('2026-05-24T14:30:00Z'),
      action: 'created',
      details: 'Card created by agent',
      cardIds: ['card1'],
    };

    await writer.appendLogEntry('card1', '', logEntry);

    expect(mockTrelloClient.update_card).toHaveBeenCalledWith(
      expect.objectContaining({
        cardId: 'card1',
        desc: expect.stringContaining('[Agent'),
      })
    );
    // Should not have double newlines at start
    expect(mockTrelloClient.update_card).toHaveBeenCalledWith(
      expect.objectContaining({
        desc: expect.not.stringMatching(/^\n\n/),
      })
    );
  });

  it('should create new card with name and description', async () => {
    const writer = new TrelloWriter(mockTrelloClient as any);

    await writer.createCard('list1', 'New Task', 'Task description');

    expect(mockTrelloClient.create_card).toHaveBeenCalledWith(
      expect.objectContaining({
        idList: 'list1',
        name: 'New Task',
        desc: 'Task description',
      })
    );
  });

  it('should create card with due date', async () => {
    const writer = new TrelloWriter(mockTrelloClient as any);
    const dueDate = new Date('2026-05-25T10:00:00Z');

    await writer.createCard('list1', 'Urgent Task', 'Description', dueDate);

    expect(mockTrelloClient.create_card).toHaveBeenCalledWith(
      expect.objectContaining({
        idList: 'list1',
        name: 'Urgent Task',
        desc: 'Description',
        due: dueDate.toISOString(),
      })
    );
  });

  it('should return card ID on creation', async () => {
    const writer = new TrelloWriter(mockTrelloClient as any);
    mockTrelloClient.create_card.mockResolvedValueOnce({ id: 'new-card-123' });

    const cardId = await writer.createCard('list1', 'Task', 'Description');

    expect(cardId).toBe('new-card-123');
  });

  it('should format log entry as markdown with timestamp', async () => {
    const writer = new TrelloWriter(mockTrelloClient as any);
    const logEntry: EventLogEntry = {
      timestamp: new Date('2026-05-24T14:30:00Z'),
      action: 'exported',
      details: 'Exported to ICS',
      cardIds: ['card1', 'card2'],
    };

    const formatted = writer.formatLogForCard(logEntry);

    expect(formatted).toContain('[Agent 2026-05-24T14:30]');
    expect(formatted).toContain('EXPORTED');
    expect(formatted).toContain('Exported to ICS');
    expect(formatted).toContain('affected: card1, card2');
  });

  it('should format log entry without card IDs', () => {
    const writer = new TrelloWriter(mockTrelloClient as any);
    const logEntry: EventLogEntry = {
      timestamp: new Date('2026-05-24T14:30:00Z'),
      action: 'modified',
      details: 'Updated card details',
    };

    const formatted = writer.formatLogForCard(logEntry);

    expect(formatted).toContain('[Agent 2026-05-24T14:30]');
    expect(formatted).toContain('MODIFIED');
    expect(formatted).not.toContain('affected:');
  });

  it('should update card with labels', async () => {
    const writer = new TrelloWriter(mockTrelloClient as any);

    await writer.updateCardWithLabels('card1', ['label1', 'label2']);

    expect(mockTrelloClient.update_card).toHaveBeenCalledWith(
      expect.objectContaining({
        cardId: 'card1',
        idLabels: ['label1', 'label2'],
      })
    );
  });

  it('should handle multiple log entries appended sequentially', async () => {
    const writer = new TrelloWriter(mockTrelloClient as any);
    const logEntry1: EventLogEntry = {
      timestamp: new Date('2026-05-24T14:00:00Z'),
      action: 'created',
      details: 'Initial creation',
      cardIds: ['card1'],
    };
    const logEntry2: EventLogEntry = {
      timestamp: new Date('2026-05-24T14:30:00Z'),
      action: 'modified',
      details: 'Updated formatting',
      cardIds: ['card1'],
    };

    await writer.appendLogEntry('card1', 'Initial desc', logEntry1);

    // Simulate the description being updated by first call
    const firstCallArgs = (mockTrelloClient.update_card as jest.Mock).mock.calls[0][0];
    await writer.appendLogEntry('card1', firstCallArgs.desc, logEntry2);

    // Should be called twice
    expect(mockTrelloClient.update_card).toHaveBeenCalledTimes(2);
    // Second call should include both log entries
    const secondCallArgs = (mockTrelloClient.update_card as jest.Mock).mock.calls[1][0];
    expect(secondCallArgs.desc).toContain('Initial creation');
    expect(secondCallArgs.desc).toContain('Updated formatting');
  });
});
