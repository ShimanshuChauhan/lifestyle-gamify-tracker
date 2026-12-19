# A pixel-art room is the home screen

The layout and art here (an isometric bedroom above a living room, drawn in code) are replaced by `0005-top-down-room.md`. The rest still holds.

Supersedes the home-screen part of `0003-journey-map-home-screen.md`. The journey map, **Stars** and **Chests** stay, but move to the Progress tab.

The home screen is a pixel-art home with the **Character** in it, drawn in a 16-bit isometric style: a bedroom above and a living room below, both visible at once and joined by stairs. Every **Habit** is an object in the room, and the object is the button: tapping it records the **Completion** at once, and the Character walks over and performs the Habit's **Action** for about two seconds. Each object carries a name label, looks finished once the Habit is done, and a second tap removes the Completion with no confirmation and no animation. A weekly Habit shows a counter such as "2/4" and stays tappable after its **Target** is met. Tapping a second object during an animation records its Completion and cuts the Character straight to the new Action; nothing queues. There is no tray.

The Actions are walk, treadmill, sleep, meditate, read, guitar and generic. The first Habit with an Action gets that Action's object; further Habits with the same Action are notes on the wall board, and the Character still performs their Action at the shared object. An object whose Action no Habit uses is not drawn. Walk uses the door: the Character goes out and comes back. Generic Habits are notes on a wall board, and the Character does a small "done" gesture. A new Action is added only when a real Habit needs one, because each costs an animation and an object. The Habit form gains an Action picker.

**Commitments** that apply today are listed on a wall poster. Tapping one asks "Broke it?" before it costs **HP**, and the Character slumps briefly. Commitments have no Action, because keeping one means not doing something. A wall calendar appears only when yesterday has unlogged Habits; tapping it switches the whole room to yesterday, dimmed to look like evening, until you tap back. The status bar (Level, XP, hearts with the mood word, Coins) is unchanged. The Character's idle pose follows HP, down to slumped on the floor when **Exhausted**, and tapping the Character opens the Character sheet.

We chose this because the journey map shows past Days well but makes logging flat: a tray row is tapped, a number changes, and the Character stands still. The gap was the moment of logging, not the map as a record.

The art is drawn in code as small pixel grids, with no bought assets, so nothing depends on a licence and the style stays consistent. Prototype: `prototype/home-room`.

## Considered Options

- **One animation per Stat, no Action**: no new property on a Habit, but "Read 20 min" and "Meditate 10 min" are both Mind and would share one animation. Rejected.
- **More rooms than fit on one screen (gym, study, kitchen)**: more space per object, but swiping to find a Habit adds friction to logging. Rejected for now; two rooms fit one phone screen, and a third would force a way to move between them.
- **A second object for each extra Habit with the same Action (two reading Habits are two books)**: clearer, but each needs its own place and art. Rejected for the first version in favour of the wall board.
- **Top-down 16-bit or side-view 8-bit art**: both prototyped next to the isometric style; the isometric one was chosen on looks.
- **One object per Action with a picker**: a tidier room, but a second tap to log. Rejected.
- **Keep the map as home and play the room as a short animation**: rejected; the room is where logging happens, so it is home.
- **A bought pixel-art pack**: looks better sooner, but packs rarely include one character doing all of these Actions in a matching style. Revisit only if the code-drawn art looks too crude in the prototype.
