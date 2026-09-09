# Memory Bank Discipline

## Scope

- `projectbrief.md`: core requirements and goals only. Changes rarely.
- `productContext.md`: why the project exists, problems solved, UX goals. Changes rarely.
- `systemPatterns.md`: durable architecture and patterns only. Never task-specific.
- `techContext.md`: stack, versions, setup, constraints. Never feature status.
- `activeContext.md`: current focus, active decisions, next 2-5 steps. Nothing else.
- `progress.md`: what works, what's left, known issues. One line per item.

## Before writing to memory-bank/

- Read all six core files first. Never append blind.

## When something is finished

- Remove it from `activeContext.md` entirely.
- Add it to `progress.md` as one line. Never duplicate it across files.

## Every write

- One line per fact. If a bullet needs more than ~20 words, cut it to the outcome, not the process.
- Never record stats that go stale (test counts, line counts). State qualitative status instead.
- Never restate what's discoverable by reading the code.
- Rewrite `activeContext.md`'s current-focus section fresh each time. Don't stack old focus statements under new ones.
- Before adding a bullet, check if it duplicates something already in another file. If it does, delete the duplicate, keep it in the file it belongs to per Scope.
- If a section passes ~15 bullets, merge related items into one summary bullet before adding more.

## Moving durable insight out

- If something you're about to write is true regardless of current work (a pattern, a hard constraint), put it in `systemPatterns.md` or `techContext.md`, not `activeContext.md` or `progress.md`.

## Never

- Never let a file grow without removing something. Net-longer updates without a prune are a hygiene failure.
- Never write narrative/past-tense implementation history. State current status only.
