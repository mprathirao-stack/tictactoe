# Tic-Tac-Toe

[![check](https://github.com/mprathirao-stack/tictactoe/actions/workflows/check.yml/badge.svg)](https://github.com/mprathirao-stack/tictactoe/actions/workflows/check.yml)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

A small browser game of tic-tac-toe: play a friend on the same screen, or play the computer at
three difficulty levels, the hardest of which cannot be beaten. A learning project, built to
practise a modern React front end with tested game logic.

<p>
  <img src="docs/img/game-win.png" alt="A two-player game where X has won on the diagonal; the winning cells are highlighted and the score reads X 1, draws 0, O 0" width="49%">
  <img src="docs/img/vs-computer.png" alt="The start screen with Vs Computer selected: difficulty Easy, Medium or Unbeatable, and a choice to play as X or O" width="49%">
</p>

## What it shows

- **Game logic kept apart from the UI.** All the rules live in one file of plain functions
  (`src/lib/tic-tac-toe.ts`); the React components only draw the board and keep score.
- **Win and draw detection**, with the winning line highlighted on the board.
- **A computer opponent at three levels:** Easy plays a random empty cell; Medium wins if it can,
  blocks you if you are about to win, and otherwise takes the centre; Unbeatable searches every
  possible remaining game (the minimax algorithm) and picks the best move.
- **Tests that prove the claim.** Unit tests cover every winning line, draws, a win on the last
  move, and the computer taking wins and blocks. One test plays the Unbeatable computer against
  every possible sequence of opponent moves, playing first and playing second, and checks it never
  loses.

## What I decided

- **Rules as plain functions, not inside components.** That makes them easy to test without a
  browser, and the same functions decide the status line, the score and the computer's move.
- **Test "unbeatable" exhaustively rather than with a few examples.** Tic-tac-toe is small enough
  to try every game in well under a second, so the test checks the promise itself instead of a
  handful of positions.
- **Keep Medium simple and predictable** (win, block, centre, else random) so it feels like a
  beatable opponent, while Unbeatable shows the full search.

## Tech stack

TypeScript · React 19 · Vite · Tailwind CSS · shadcn/ui · Bun (package manager and test runner) ·
oxlint · GitHub Actions

## Run it in 60 seconds

Needs [Bun](https://bun.sh).

```bash
git clone https://github.com/mprathirao-stack/tictactoe && cd tictactoe
bun install
bun run dev        # open http://localhost:5173
```

`bun run check` runs everything CI runs: lint, the tests, the type-check and a production build.
`bun test` runs only the tests.

## How it works

```mermaid
flowchart LR
    MS["mode-select.tsx<br/>mode, level, play as X or O"] --> G["game.tsx<br/>board state, turns, score,<br/>computer turn"]
    G --> B["board.tsx<br/>the 3x3 grid, winning cells"]
    G --> L["lib/tic-tac-toe.ts<br/>winner, draw,<br/>computer move by level"]
```

- The board is an array of nine cells, each `"X"`, `"O"` or empty. Cells are numbered 0 to 8, left
  to right, top to bottom.
- **Winner:** the eight possible lines (three rows, three columns, two diagonals) are listed once;
  a player wins when they hold all three cells of any line.
- **Draw:** the board is full and nobody has a line.
- **Computer turn:** when it is the computer's go, the game waits half a second (so the move is
  visible), asks `getComputerMove` for a cell, and places its mark.
- **Unbeatable (minimax):** for each empty cell, it plays the rest of the game out in every way
  possible, assuming both sides play their best. A win scores positive, a loss negative, a draw zero;
  faster wins score higher. It picks the cell with the best score.
- Tests are in `src/lib/tic-tac-toe.test.ts`.

### How the computer picks a move

```mermaid
flowchart LR
    L{"Level?"} -->|Easy| E["Any empty cell,<br/>at random"]
    L -->|Medium| W{"Can it win<br/>this move?"}
    W -->|yes| WIN["Take the win"]
    W -->|no| B{"Are you about<br/>to win?"}
    B -->|yes| BLOCK["Block you"]
    B -->|no| C{"Centre free?"}
    C -->|yes| CEN["Take the centre"]
    C -->|no| RND["Random empty cell"]
    L -->|Unbeatable| M["Minimax: play every<br/>possible game out,<br/>pick the best move"]
```

## License

MIT. See [LICENSE](LICENSE).
