# Recurrent tensor systems

Use [the frame example](examples/recurrent.tsr) with the host API in src/recurrent.ts.

```js
const frames = replay(source, { X: 'nextX', Y: 'nextY' }, 2)
```

The returned sources include tick zero. X and Y are typed columns. Updating them simultaneously to X + Y and X − Y doubles both original columns after two ticks. A sequential overwrite would give a different answer. Change either expression and replay. The graph inside each tick remains acyclic. Links live outside the language grammar. Each update requires matching types, a single top-level literal per state input and passing checks on the departing frame. Normal parser limits apply at every tick. Replay accepts up to 32 updates.

[Paper XIV](examples/memory-angle.tsr) represents a complex number by its real multiplication matrix. The three assertions test one integral input. For a trajectory use the normalized floating-point map in src/fields/feedback.ts. Its b = 0 switch selects the Paper XIII recorder. Positive presets use b ≥ 4. The sampler fixes the present angle, extends the newest-first word with zeros and iterates the past correction with h₀ = 0. The Jacobian acts on (angle in radians, real memory, imaginary memory). A sampled lift rounds all four real coordinates at the same scale before checking the integer norm law. Neither the numerical trajectory nor the single exact check certifies the attractor.
