# Derive all game state from raw records

The database stores only what you did or set: Habits and Commitments with their edit history, Completions, broken Commitments, Rest periods and Reward purchases. It never stores running totals like the current HP, XP, Coins or Level. A single pure game engine replays those records Day by Day from the start to work out the current state. We chose this because HP depends on the whole history (the per-Day loss cap, and Exhausted halving Coin earnings until HP recovers). Undoing a tap, logging yesterday, editing a Habit or retuning the game numbers would all leave stored totals wrong. Replaying the history is cheap for one user, and it puts every game rule behind one seam that's easy to test.

## Considered Options

- **Store running totals and update them on each action**: simpler to read, but every undo, entry for yesterday, edit and rule change needs a matching correction, and the totals drift.
