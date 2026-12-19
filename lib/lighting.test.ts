import { describe, expect, it } from 'vitest';
import { lightingOf } from './lighting';

const settled = (timeOfDay: 'morning' | 'day' | 'night') => lightingOf({ timeOfDay, from: timeOfDay, blend: 1 });

describe('The room’s lighting', () => {
  it('is brightest by Day, a darker cool dawn in the Morning and darkest at Night', () => {
    const [morning, day, night] = [settled('morning'), settled('day'), settled('night')];
    expect(day.shade.a).toBe(0);
    expect(morning.shade.a).toBeGreaterThan(0);
    expect(morning.shade.b).toBeGreaterThan(morning.shade.r);
    expect(night.shade.a).toBeGreaterThan(morning.shade.a);
  });
});

describe('The window and the lamp', () => {
  it('show a dawn sky in the Morning, a blue sky by Day and a navy sky at Night, with the lamp on only at Night', () => {
    expect(settled('morning')).toMatchObject({ sky: '#f4b8a0', lamp: 0 });
    expect(settled('day')).toMatchObject({ sky: '#8fd3f4', lamp: 0 });
    expect(settled('night')).toMatchObject({ sky: '#28306b', lamp: 1 });
  });
});

describe('The crossfade at a change of Time of Day', () => {
  it('starts from the Time of Day before and is partway between the two near the change', () => {
    expect(lightingOf({ timeOfDay: 'morning', from: 'night', blend: 0 })).toEqual(settled('night'));
    const half = lightingOf({ timeOfDay: 'morning', from: 'night', blend: 0.5 });
    expect(half.shade.a).toBeCloseTo(0.32);
    expect(half.lamp).toBe(0.5);
    expect(half.sky).toBe('#8e7486');
  });
});
