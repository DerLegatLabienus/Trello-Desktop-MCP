import { LocationMatcher } from '../src/analysis/location-matcher';
import type { TrelloCard } from '../src/types';

describe('LocationMatcher', () => {
  const mockCards: TrelloCard[] = [
    {
      id: 'card1',
      name: 'לקנות צמיגים לרכב',
      description: 'Car tires',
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
      name: 'WINDSHIELD SWIPER',
      description: 'Car maintenance',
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
      name: 'Buy milk',
      description: 'Grocery shopping',
      listId: 'list2',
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

  it('should find cards matching location keywords', () => {
    const matcher = new LocationMatcher(mockCards);
    const results = matcher.findByLocation('hardware store');
    expect(results.length).toBeGreaterThan(0);
  });

  it('should match car-related items for auto shop', () => {
    const matcher = new LocationMatcher(mockCards);
    const results = matcher.findByLocation('car');
    expect(results.some(r => r.cardId === 'card1')).toBe(true);
    expect(results.some(r => r.cardId === 'card2')).toBe(true);
  });

  it('should indicate match type (direct vs inferred)', () => {
    const matcher = new LocationMatcher(mockCards);
    const results = matcher.findByLocation('צמיגים');
    expect(results[0].matchType).toBe('direct');
  });

  it('should return empty array for no matches', () => {
    const matcher = new LocationMatcher(mockCards);
    const results = matcher.findByLocation('nonexistent location');
    expect(results.length).toBe(0);
  });

  it('should skip archived cards', () => {
    const cardsWithArchived: TrelloCard[] = [
      ...mockCards,
      {
        id: 'card4',
        name: 'Buy tires (archived)',
        description: 'Car tires for spare wheel',
        listId: 'list1',
        boardId: 'board1',
        due: null,
        dueComplete: false,
        start: null,
        closed: true,
        labels: [],
        members: [],
        lastActivity: new Date().toISOString(),
        url: 'https://trello.com/c/jkl',
      },
    ];
    const matcher = new LocationMatcher(cardsWithArchived);
    const results = matcher.findByLocation('car');
    expect(results.some(r => r.cardId === 'card4')).toBe(false);
  });

  it('should include formatting issues in results', () => {
    const matcher = new LocationMatcher(mockCards);
    const results = matcher.findByLocation('car');
    expect(results[0]).toHaveProperty('formattingIssues');
    expect(Array.isArray(results[0].formattingIssues)).toBe(true);
  });

  it('should return suggested locations', () => {
    const matcher = new LocationMatcher(mockCards);
    const suggestions = matcher.getSuggestedLocations();
    expect(Array.isArray(suggestions)).toBe(true);
    expect(suggestions.length).toBeGreaterThan(0);
  });

  it('should match grocery items when searching for grocery store', () => {
    const matcher = new LocationMatcher(mockCards);
    const results = matcher.findByLocation('grocery');
    expect(results.some(r => r.cardId === 'card3')).toBe(true);
  });
});
