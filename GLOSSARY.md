# Lifestyle Gamify Tracker

A personal, single-user tracker for building healthy habits and keeping self-made commitments, wrapped in a role-playing game so that sticking with it stays motivating.

## Language

### What gets tracked

**Habit**:
Something positive you set out to *do* on a recurring basis, such as going to the gym or reading for 20 minutes; on any given day it is simply done or not done.
_Avoid_: Task, goal, activity

**Day**:
The unit of tracking, running from 4:00am to 4:00am rather than midnight to midnight; only today and yesterday can be logged.
_Avoid_: Date, calendar day

**Difficulty**:
How demanding a **Habit** is (Easy, Medium or Hard), which sets how much **XP** and **Coin** it earns.
_Avoid_: Weight, effort, priority

**Action**:
What the **Character** is seen doing in the room when a **Habit** is done; every Habit has exactly one, picked from a fixed list (walk, treadmill, sleep, meditate, read, guitar), with a generic one for Habits that fit nothing else.
_Avoid_: Activity, animation, type, category

**Time of Day**:
The part of a **Day** the room is lit for: Morning from 4:00am, Day from 11:00am and Night from 6:00pm, in your timezone. A **Habit** also has a Time of Day, one of these three or Anytime, saying when it is meant to be done; it defaults to Anytime, and a change applies from the Day it is made.
_Avoid_: Period, slot, part of day

**Due now**:
Whether a **Habit** fits the **Time of Day** the room shows: its Time of Day matches, or it is Anytime. Due now Habits glow in the room and the rest are dimmed, but every Habit can still be logged; in the yesterday view every Habit is Due now.
_Avoid_: Active, current, scheduled

**Completion**:
The record that a **Habit** was done on a given **Day**; a Habit has at most one Completion per Day.
_Avoid_: Check-in, log, tick, entry

**Target**:
How often a **Habit** should be done within its period, either daily or N times per week; each period the Target is either met or missed.
_Avoid_: Frequency, schedule, quota

**Commitment**:
A rule you have decided to live by and *keep*, such as "no junk food on weekdays"; it applies every **Day** or only on chosen weekdays, and on a Day it applies it is assumed kept unless you mark it broken.
_Avoid_: Decision, resolution, rule, vow

**Archived**:
The state of a **Habit** or **Commitment** you no longer track; it leaves Today but keeps its history and the **XP** it earned.
_Avoid_: Deleted, removed, inactive

**Rest**:
A date range you declare for illness or travel, during which missed **Targets** and broken **Commitments** carry no penalty, the Days don't count towards **Consistency**, and **Streaks** pause; it is capped at 14 Days per month.
_Avoid_: Vacation, pause, holiday, sick mode

### Measuring consistency

**Consistency**:
The share of recent periods (over the last 30 days) in which a **Habit**'s **Target** was met; the headline measure of how you're doing.
_Avoid_: Score, success rate, adherence

**Streak**:
The run of consecutive periods in which a **Habit**'s **Target** was met; a secondary bonus that survives a single missed period.
_Avoid_: Chain, run

### The game

**Character**:
The in-game avatar that represents you; your **Habits** and **Commitments** shape its progress.
_Avoid_: Avatar, player, hero

**Stat**:
One of the **Character**'s four life areas (Strength, Vitality, Mind, Discipline); every **Habit** feeds exactly one Stat, and kept **Commitments** feed Discipline.
_Avoid_: Attribute, skill, category

**XP**:
Permanent progress earned by keeping up **Habits** and **Commitments**; it raises a **Stat** and the **Character**'s **Level**, and is never spent or lost.
_Avoid_: Points, experience score

**Level**:
The **Character**'s overall rank, derived from total **XP**.
_Avoid_: Rank, tier

**HP**:
The **Character**'s health, lost by breaking **Commitments** and missing **Targets** and regained by completing **Habits**; it is a short-term mood, not long-term progress.
_Avoid_: Health, life, energy

**Exhausted**:
The state the **Character** enters at zero **HP**, during which **Coin** earnings are halved until HP recovers; **XP** and **Level** are never lost.
_Avoid_: Dead, fainted, knocked out

**Coin**:
The spendable currency earned alongside **XP** and exchanged for **Rewards**; spending Coins never lowers **XP** or **Level**.
_Avoid_: Gold, points, credits

**Reward**:
A real-life treat you define yourself and buy with **Coins** as a guilt-free indulgence, such as a movie night.
_Avoid_: Prize, treat, perk

**Star**:
A mark of how well a **Day** went on the journey map, from 0 to 3: 3 when every due **Habit** was done, 2 for at least 60%, 1 for any; a weekly Habit counts towards a Day only when it was done that Day. Stars are display only and never change **XP**, **Coins** or **HP**.
_Avoid_: Score, rating, grade

**Chest**:
The marker at the top of each week on the journey map, which opens once the week's **Stars** reach two per **Day** that isn't **Rest**; display only, it grants nothing.
_Avoid_: Loot, bonus, reward box

**Menu**:
The game-style panel opened from the MENU button in the home screen's HUD. TIME picks which **Time of Day** the room shows (Auto follows the clock); a pick changes the lighting and which **Habits** are **Due now**, is kept on this device only, and lapses when the **Day** rolls over at 4:00am. CHARACTER opens the **Character** sheet and LOG YESTERDAY switches the room to yesterday. Progress, Shop and Manage stay in the tab bar.
_Avoid_: Settings, options, pause menu
