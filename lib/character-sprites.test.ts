import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ACT_MS, DOOR, frameAt, homeOf, inUse, redShoes, SHOE_RED, parseSprites, placeOf, poseOf, walkAnim, type Doing } from './character-sprites';
import { IDLE, STAND } from './room-layout';

const shipped = () => JSON.parse(readFileSync(path.join(process.cwd(), 'public/art/character.json'), 'utf8'));

describe('Reading the Character’s sprite sheet', () => {
  it('accepts the shipped sheet, with every animation the room plays', () => {
    const sprites = parseSprites(shipped());
    expect(sprites.anims.bed.frames[0]).toEqual({ x: 336, y: 0, w: 56, h: 56, ax: 28, ay: 19 });
    expect(sprites.anims['walk-left'].frames).toHaveLength(4);
    expect(sprites.anims.run.fps).toBe(10);
  });

  it('refuses a sheet missing an animation, naming it', () => {
    const json = shipped();
    delete json.frames.meditate;
    expect(() => parseSprites(json)).toThrow(/meditate/);
  });

  it('refuses an animation with no frames, a frame without its anchor, or no frame rate', () => {
    const empty = shipped();
    empty.frames.read = [];
    expect(() => parseSprites(empty)).toThrow(/read/);
    const unanchored = shipped();
    delete unanchored.frames.guitar[1].ay;
    expect(() => parseSprites(unanchored)).toThrow(/guitar/);
    const noFps = shipped();
    delete noFps.fps.run;
    expect(() => parseSprites(noFps)).toThrow(/run/);
  });

  it('refuses something that is not a sheet at all', () => {
    expect(() => parseSprites(null)).toThrow();
    expect(() => parseSprites({ frames: 'x' })).toThrow();
  });
});

describe('Which frame of an animation shows', () => {
  const sprites = parseSprites(shipped());

  it('steps through the frames at the animation’s frame rate and loops', () => {
    // walk-down: 4 frames at 7 per second, so each lasts 1000/7 ≈ 142.9 ms.
    const walk = sprites.anims['walk-down'].frames;
    expect(frameAt(sprites, 'walk-down', 0)).toBe(walk[0]);
    expect(frameAt(sprites, 'walk-down', 142)).toBe(walk[0]);
    expect(frameAt(sprites, 'walk-down', 143)).toBe(walk[1]);
    expect(frameAt(sprites, 'walk-down', 3 * 143)).toBe(walk[3]);
    expect(frameAt(sprites, 'walk-down', 4 * 143)).toBe(walk[0]);
  });

  it('holds a one-frame animation, and never breaks on a negative time', () => {
    expect(frameAt(sprites, 'exhausted', 99_999)).toBe(sprites.anims.exhausted.frames[0]);
    expect(frameAt(sprites, 'bed', -500)).toBe(sprites.anims.bed.frames[0]);
  });
});

describe('What the Character is drawn doing', () => {
  const idle = (over: Partial<Doing> = {}): Doing => ({ x: 50, y: 150, moving: false, heading: { dx: 0, dy: 0 }, acting: null, actT: 0, t: 1234, timeOfDay: 'day', exhausted: false, ...over });

  it('rests in the Time of Day’s idle pose: stretching in the Morning, at the desk by Day, in bed at Night', () => {
    expect(poseOf(idle({ timeOfDay: 'morning' }))).toEqual({ anim: 'stretch', at: { x: 50, y: 150 }, ms: 1234 });
    expect(poseOf(idle({ timeOfDay: 'day' })).anim).toBe('desk');
    expect(poseOf(idle({ timeOfDay: 'night' })).anim).toBe('bed');
  });

  it('rests where that pose belongs: by the bed, on the desk chair, on the pillow', () => {
    expect(homeOf('morning', false)).toEqual(IDLE.morning);
    expect(homeOf('day', false)).toEqual(IDLE.day);
    expect(homeOf('night', false)).toEqual(IDLE.night);
  });

  it('lies on the floor when Exhausted, whatever the time, and still performs Actions', () => {
    expect(poseOf(idle({ exhausted: true, timeOfDay: 'night' })).anim).toBe('exhausted');
    expect(homeOf('night', true)).toEqual(homeOf('morning', true));
    expect(poseOf(idle({ exhausted: true, acting: 'read' })).anim).toBe('read');
  });

  it('walks facing the way it goes', () => {
    expect(walkAnim({ dx: 0, dy: 5 })).toBe('walk-down');
    expect(walkAnim({ dx: 1, dy: -5 })).toBe('walk-up');
    expect(walkAnim({ dx: -5, dy: 2 })).toBe('walk-left');
    expect(walkAnim({ dx: 5, dy: -2 })).toBe('walk-right');
    expect(walkAnim({ dx: 0, dy: 0 })).toBe('walk-down');
    expect(poseOf(idle({ moving: true, heading: { dx: -3, dy: 1 } }))).toEqual({ anim: 'walk-left', at: { x: 50, y: 150 }, ms: 1234 });
  });

  it('plays each Action’s animation from its start, at its place', () => {
    const acts = { read: 'read', guitar: 'guitar', meditate: 'meditate', treadmill: 'run', sleep: 'bed', generic: 'generic', slump: 'idle-down' } as const;
    for (const [act, anim] of Object.entries(acts)) expect(poseOf(idle({ acting: act as Doing['acting'], actT: 300 })), act).toEqual({ anim, at: { x: 50, y: 150 }, ms: 300 });
  });

  it('goes to each Action’s object: in bed to sleep, on the cushion, on the treadmill’s belt, by the board for a generic Habit', () => {
    expect(placeOf('sleep')).toEqual(IDLE.night);
    expect(placeOf('meditate')).toEqual(STAND.meditate);
    expect(placeOf('treadmill')).toEqual(STAND.treadmill);
    expect(placeOf('generic')).toEqual(STAND.generic);
    expect(placeOf('walk')).toEqual(STAND.walk);
    expect(placeOf('slump')).toBeNull();
  });

  it('puts the shoes on and goes out of the door for a walk, then comes back', () => {
    const at = (actT: number) => poseOf(idle({ ...STAND.walk, acting: 'walk', actT }));
    expect(at(0).at).toEqual(STAND.walk);
    expect(at(0).away).toBeFalsy();
    expect(at(ACT_MS.walk * 0.15).anim).toBe('walk-left');
    expect(at(ACT_MS.walk * 0.3).at).toEqual(DOOR);
    // Out of the room for the middle of the walk.
    expect(at(ACT_MS.walk * 0.5).away).toBe(true);
    expect(at(ACT_MS.walk * 0.85).anim).toBe('walk-right');
    expect(at(ACT_MS.walk * 0.85).away).toBeFalsy();
    expect(at(ACT_MS.walk).at).toEqual(STAND.walk);
  });

  it('takes the object it uses out of the room while it uses it: the guitar to play, the shoes to walk, a book to read', () => {
    expect(inUse('guitar')).toBe('guitar');
    expect(inUse('walk')).toBe('shoes');
    expect(inUse('read')).toBe('book');
    for (const act of ['meditate', 'treadmill', 'sleep', 'generic', 'slump'] as const) expect(inUse(act), act).toBeNull();
    expect(inUse(null)).toBeNull();
  });
});

describe('The shoes the Character wears out', () => {
  // A 4×4 sheet with one frame anchored at its bottom row: the shoe grey on the bottom rows turns red, the same grey
  // higher up (above the shoes) stays, and the white soles stay white.
  const px = (r: number, g: number, b: number) => [r, g, b, 255];
  const GREY = px(0xa1, 0xb2, 0xd1);
  const WHITE = px(0xff, 0xf8, 0xe6);
  const sheet = () => new Uint8ClampedArray([...GREY, ...GREY, ...GREY, ...GREY, ...GREY, ...GREY, ...GREY, ...GREY, ...GREY, ...WHITE, ...GREY, ...GREY, ...WHITE, ...WHITE, ...WHITE, ...WHITE]);
  const frame = { x: 0, y: 0, w: 4, h: 4, ax: 2, ay: 3 };

  it('paints the shoe grey near the feet red and leaves the rest of the figure alone', () => {
    const data = sheet();
    redShoes(data, 4, [frame], 2);
    const at = (x: number, y: number) => Array.from(data.slice((y * 4 + x) * 4, (y * 4 + x) * 4 + 4));
    expect(at(0, 0)).toEqual(GREY);
    expect(at(0, 1)).toEqual(GREY);
    expect(at(0, 2)).toEqual([...SHOE_RED, 255]);
    expect(at(1, 2)).toEqual(WHITE);
    expect(at(0, 3)).toEqual(WHITE);
  });
});
