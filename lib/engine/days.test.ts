import { describe, expect, it } from 'vitest';
import { checkRestCap, dayOf, isLoggable, weekStartOf } from './days';

describe('Days', () => {
  it('a Completion logged at 1:30am counts for the previous Day', () => {
    // 1:30am on 5 Dec in Kolkata (UTC+5:30) is 20:00 UTC on 4 Dec.
    expect(dayOf(new Date('2026-12-04T20:00:00Z'), 'Asia/Kolkata')).toBe('2026-12-04');
  });

  it('the week starts on Monday at 4:00am, so 2am Monday still belongs to last week', () => {
    // Monday 7 Dec 2026, 2:00am in Kolkata.
    const early = dayOf(new Date('2026-12-06T20:30:00Z'), 'Asia/Kolkata');
    expect(weekStartOf(early)).toBe('2026-11-30');
    // Monday 7 Dec 2026, 4:30am in Kolkata.
    const later = dayOf(new Date('2026-12-06T23:00:00Z'), 'Asia/Kolkata');
    expect(weekStartOf(later)).toBe('2026-12-07');
  });

  it('only today and yesterday can be logged', () => {
    const now = new Date('2026-12-05T06:30:00Z'); // noon on 5 Dec in Kolkata
    expect(isLoggable('2026-12-05', now, 'Asia/Kolkata')).toBe(true);
    expect(isLoggable('2026-12-04', now, 'Asia/Kolkata')).toBe(true);
    expect(isLoggable('2026-12-03', now, 'Asia/Kolkata')).toBe(false);
    expect(isLoggable('2026-12-06', now, 'Asia/Kolkata')).toBe(false);
  });

  it('just after midnight, the Day before yesterday is still loggable as yesterday', () => {
    const now = new Date('2026-12-04T20:00:00Z'); // 1:30am on 5 Dec in Kolkata, still the 4 Dec Day
    expect(isLoggable('2026-12-03', now, 'Asia/Kolkata')).toBe(true);
    expect(isLoggable('2026-12-05', now, 'Asia/Kolkata')).toBe(false);
  });

  describe('Rest cap', () => {
    it('allows up to 14 Rest Days in a calendar month', () => {
      expect(checkRestCap([], { start: '2026-12-01', end: '2026-12-14' }, 14)).toEqual({ ok: true });
    });

    it('rejects a 15th Rest Day in the same month, counting existing periods', () => {
      const existing = [{ id: 'a', start: '2026-12-01', end: '2026-12-10' }];
      expect(checkRestCap(existing, { start: '2026-12-20', end: '2026-12-24' }, 14)).toEqual({
        ok: false,
        month: '2026-12',
        days: 15,
      });
    });

    it('a period spanning two months counts each month’s share towards that month', () => {
      // 10 Days in November and 10 in December: neither month reaches 14.
      expect(checkRestCap([], { start: '2026-11-21', end: '2026-12-10' }, 14)).toEqual({ ok: true });
    });

    it('ignores the period being changed when re-checking it', () => {
      const existing = [{ id: 'a', start: '2026-12-01', end: '2026-12-14' }];
      expect(checkRestCap(existing, { id: 'a', start: '2026-12-01', end: '2026-12-10' }, 14)).toEqual({ ok: true });
    });
  });
});
