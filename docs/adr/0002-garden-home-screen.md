# A garden is the home screen

Superseded by `0003-journey-map-home-screen.md`.

The home screen shows progress first, as a garden, rather than as a checklist or a stats dashboard. Each **Habit** is a plant whose size comes from its **Consistency**, so it grows when kept up and shrinks back after a slip. Tapping the plant records today's **Completion**: it gets watered and its flower opens. The sky's weather shows **HP**: sunny, then cloudy, then rain when the **Character** is **Exhausted**. Each **Commitment** is a hedge that gets a gap when it is broken. The headline is Consistency, worded as "N% of your garden in bloom". The Character stands in the garden as a gardener, and tapping them opens the Character sheet (**Level**, mood, **Coins**, **Stats**) as a slide-up sheet rather than a separate tab.

We chose this after prototyping six designs (branch `prototype/today-character`). The first three were a light checklist, dark game tiles and a stat sheet. All three were rejected as generic, cluttered, not game enough, and flat to log in. The user said they would not go back to them, and logging friction and boredom are what killed past attempts. A cozy scene that changes was the one direction the user wanted to reopen every day.

The garden is in v1, growth stages included. This narrows the earlier v1 exclusion of "a character whose appearance changes": the Character's own look still never changes, but the garden does. It is drawn as simple vector shapes in code, with no commissioned art.

## Considered Options

- **Campfire**: a night camp where the fire's size is HP and pieces of the camp appear as Stats level. Liked less than the garden.
- **Room + notebook**: a room whose shelves fill as Stats level, with logging in a handwritten notebook. Liked less than the garden.
- **Plants fixed in v1** (done or not done only, growth later): rejected, because growth is what makes the garden worth opening.
