import { describe, expect, test } from "bun:test";
import {
  type Board,
  type Player,
  WINNING_LINES,
  calculateWinner,
  getComputerMove,
  getEmptyCells,
  isBoardFull,
} from "./tic-tac-toe";

/** Builds a board from a 9-character string: "X", "O" or "." for empty. */
function board(cells: string): Board {
  if (cells.length !== 9) throw new Error(`need 9 cells, got ${cells.length}`);
  return [...cells].map((c) => (c === "." ? null : (c as Player)));
}

const empty = board(".........");

describe("calculateWinner", () => {
  test("no winner on an empty board", () => {
    expect(calculateWinner(empty)).toBeNull();
  });

  test.each(WINNING_LINES.map((line) => [line]))(
    "detects X on line %p",
    (line) => {
      const b: Board = Array(9).fill(null);
      for (const i of line) b[i] = "X";
      expect(calculateWinner(b)).toEqual({ winner: "X", line });
    },
  );

  test("detects O and returns the winning line", () => {
    expect(calculateWinner(board("XXO.O.O.X"))).toEqual({
      winner: "O",
      line: [2, 4, 6],
    });
  });

  test("two of a kind plus a different mark is not a win", () => {
    expect(calculateWinner(board("XXO......"))).toBeNull();
  });

  test("a full board with no line has no winner", () => {
    expect(calculateWinner(board("XOXXOOOXX"))).toBeNull();
  });
});

describe("draw detection", () => {
  test("a full board with no winner is a draw", () => {
    const b = board("XOXXOOOXX");
    expect(isBoardFull(b)).toBe(true);
    expect(calculateWinner(b)).toBeNull();
  });

  test("a board with an empty cell is not full", () => {
    expect(isBoardFull(board("XOXXOOOX."))).toBe(false);
  });

  test("a win on the last move is a win, not a draw", () => {
    const b = board("XOXOXOOXX");
    expect(isBoardFull(b)).toBe(true);
    expect(calculateWinner(b)?.winner).toBe("X");
  });
});

describe("getEmptyCells", () => {
  test("lists the indexes of empty cells in order", () => {
    expect(getEmptyCells(board("X.O.X...O"))).toEqual([1, 3, 5, 6, 7]);
  });
});

describe("computer moves", () => {
  test("easy always picks an empty cell", () => {
    const b = board("XOX.O.X..");
    for (let i = 0; i < 50; i++) {
      expect(getEmptyCells(b)).toContain(getComputerMove(b, "O", "easy"));
    }
  });

  for (const difficulty of ["medium", "unbeatable"] as const) {
    test(`${difficulty} takes a winning move`, () => {
      // O can win at 7 (column 1, 4, 7).
      expect(getComputerMove(board("XOX.O.X.."), "O", difficulty)).toBe(7);
    });

    test(`${difficulty} blocks the opponent's winning move`, () => {
      // X threatens 2 (row 0, 1, 2); O has no win of its own.
      expect(getComputerMove(board("XX..O...."), "O", difficulty)).toBe(2);
    });
  }

  test("medium takes the centre when there is nothing to win or block", () => {
    expect(getComputerMove(board("X........"), "O", "medium")).toBe(4);
  });
});

/**
 * Plays every possible game against the unbeatable computer: at each of the
 * opponent's turns, every empty cell is tried. Returns how many games ended
 * with the opponent winning.
 */
function opponentWins(b: Board, toMove: Player, computer: Player): number {
  const result = calculateWinner(b);
  if (result) return result.winner === computer ? 0 : 1;
  if (isBoardFull(b)) return 0;

  const next = toMove === "X" ? "O" : "X";
  if (toMove === computer) {
    const move = getComputerMove(b, computer, "unbeatable");
    const after = b.slice();
    after[move] = computer;
    return opponentWins(after, next, computer);
  }

  let losses = 0;
  for (const index of getEmptyCells(b)) {
    const after = b.slice();
    after[index] = toMove;
    losses += opponentWins(after, next, computer);
  }
  return losses;
}

describe("unbeatable never loses", () => {
  test("playing second (O), against every possible X game", () => {
    expect(opponentWins(empty, "X", "O")).toBe(0);
  });

  test("playing first (X), against every possible O game", () => {
    expect(opponentWins(empty, "X", "X")).toBe(0);
  });
});
