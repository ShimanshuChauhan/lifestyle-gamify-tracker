import { describe, expect, it } from 'vitest';
import { lightingOf } from './lighting';

const settled = (timeOfDay: 'morning' | 'day' | 'night') => lightingOf({ timeOfDay, from: timeOfDay, blend: 1 });
const brightness = ([r, g, b]: [number, number, number]) => r + g + b;

describe('The room’s lighting', () => {
  it('is brightest by Day, a darker cool dawn in the Morning and darkest at Night', () => {
    const [morning, day, night] = [settled('morning'), settled('day'), settled('night')];
    expect(brightness(day.tint)).toBeGreaterThan(brightness(morning.tint));
    expect(brightness(morning.tint)).toBeGreaterThan(brightness(night.tint));
    expect(morning.tint[2]).toBeGreaterThan(morning.tint[0]);
    expect(night.tint[2]).toBeGreaterThan(night.tint[0]);
  });

  it('throws the strongest pool of window light on the floor by Day', () => {
    expect(settled('day').poolAlpha).toBeGreaterThan(settled('morning').poolAlpha);
    expect(settled('morning').poolAlpha).toBeGreaterThan(settled('night').poolAlpha);
  });
});

describe('The window and the lamp', () => {
  it('show the dawn glow in the Morning, the sun by Day and the moon and stars at Night, with the lamp on only at Night', () => {
    expect(settled('morning')).toMatchObject({ dawn: 1, sun: 0, moon: 0, lamp: 0 });
    expect(settled('day')).toMatchObject({ dawn: 0, sun: 1, moon: 0, stars: 0, lamp: 0 });
    expect(settled('night')).toMatchObject({ dawn: 0, sun: 0, moon: 1, stars: 1, lamp: 1 });
  });

  it('has a navy sky at Night, darker than the Day’s blue', () => {
    expect(brightness(settled('night').skyTop)).toBeLessThan(brightness(settled('day').skyTop));
    expect(settled('night').skyTop[2]).toBeGreaterThan(settled('night').skyTop[0]);
  });
});

describe('The crossfade at a change of Time of Day', () => {
  it('starts from the Time of Day before and is partway between the two near the change', () => {
    expect(lightingOf({ timeOfDay: 'morning', from: 'night', blend: 0 })).toEqual(settled('night'));
    const half = lightingOf({ timeOfDay: 'morning', from: 'night', blend: 0.5 });
    expect(half.lamp).toBe(0.5);
    expect(half.moon).toBe(0.5);
    expect(half.dawn).toBe(0.5);
    expect(brightness(half.tint)).toBeGreaterThan(brightness(settled('night').tint));
    expect(brightness(half.tint)).toBeLessThan(brightness(settled('morning').tint));
  });

  it('eases in and out, so it moves slowly near the change and near the end', () => {
    expect(lightingOf({ timeOfDay: 'day', from: 'morning', blend: 0.1 }).sun).toBeLessThan(0.1);
    expect(lightingOf({ timeOfDay: 'day', from: 'morning', blend: 0.9 }).sun).toBeGreaterThan(0.9);
  });
});
