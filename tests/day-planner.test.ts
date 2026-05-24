import { DayPlanner } from '../src/analysis/day-planner';
import { Task } from '../src/types';

describe('DayPlanner', () => {
  const mockTasks: Task[] = [
    {
      id: 'task1',
      name: 'Taxes 2024',
      description: 'URGENT deadline Friday',
      dueDate: new Date('2026-05-29'), // Friday
      list: 'list1',
      url: 'https://trello.com/c/abc',
      urgencyKeywords: ['URGENT'],
    },
    {
      id: 'task2',
      name: 'Skipper course',
      description: 'Complete the course',
      dueDate: new Date('2026-05-31'), // Sunday
      list: 'list1',
      url: 'https://trello.com/c/def',
      urgencyKeywords: [],
    },
    {
      id: 'task3',
      name: 'ASL practice',
      description: 'Weekly practice',
      dueDate: null,
      list: 'list1',
      url: 'https://trello.com/c/ghi',
      urgencyKeywords: [],
    },
  ];

  it('should sort tasks by due date (soonest first)', () => {
    const planner = new DayPlanner(mockTasks);
    const sorted = planner.planDay();
    expect(sorted[0].task.id).toBe('task1'); // Due Friday
    expect(sorted[1].task.id).toBe('task2'); // Due Sunday
  });

  it('should prioritize tasks with urgency keywords', () => {
    const planner = new DayPlanner(mockTasks);
    const sorted = planner.planDay();
    expect(sorted[0].priority).toBe('high'); // URGENT
    expect(sorted[1].priority).toBe('medium');
  });

  it('should mark tasks without due dates as low priority', () => {
    const planner = new DayPlanner(mockTasks);
    const sorted = planner.planDay();
    expect(sorted[2].priority).toBe('low');
  });

  it('should provide reason for each priority assignment', () => {
    const planner = new DayPlanner(mockTasks);
    const sorted = planner.planDay();
    expect(sorted[0].reason).toContain('due');
    expect(sorted[0].reason).toContain('urgency');
  });
});
