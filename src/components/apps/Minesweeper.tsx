import React, { useState, useEffect, useCallback } from 'react';
import { Flag, Bomb, RotateCcw } from 'lucide-react';
import { useAchievements } from '@/contexts/AchievementContext';

interface Cell {
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  neighborMines: number;
}

type Difficulty = 'easy' | 'medium' | 'hard';

const difficulties: Record<Difficulty, { rows: number; cols: number; mines: number }> = {
  easy: { rows: 8, cols: 8, mines: 10 },
  medium: { rows: 12, cols: 12, mines: 25 },
  hard: { rows: 16, cols: 16, mines: 50 },
};

export function Minesweeper() {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [board, setBoard] = useState<Cell[][]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [flagCount, setFlagCount] = useState(0);
  const { unlockAchievement } = useAchievements();

  const { rows, cols, mines } = difficulties[difficulty];

  const initBoard = useCallback(() => {
    const newBoard: Cell[][] = Array(rows).fill(null).map(() =>
      Array(cols).fill(null).map(() => ({
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        neighborMines: 0,
      }))
    );

    // Place mines
    let minesPlaced = 0;
    while (minesPlaced < mines) {
      const r = Math.floor(Math.random() * rows);
      const c = Math.floor(Math.random() * cols);
      if (!newBoard[r][c].isMine) {
        newBoard[r][c].isMine = true;
        minesPlaced++;
      }
    }

    // Calculate neighbor mines
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!newBoard[r][c].isMine) {
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && newBoard[nr][nc].isMine) {
                count++;
              }
            }
          }
          newBoard[r][c].neighborMines = count;
        }
      }
    }

    setBoard(newBoard);
    setGameOver(false);
    setWon(false);
    setTime(0);
    setIsPlaying(false);
    setFlagCount(0);
  }, [rows, cols, mines]);

  useEffect(() => {
    initBoard();
  }, [initBoard]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !gameOver && !won) {
      interval = setInterval(() => setTime(t => t + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, gameOver, won]);

  const reveal = (r: number, c: number, currentBoard: Cell[][]) => {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return currentBoard;
    if (currentBoard[r][c].isRevealed || currentBoard[r][c].isFlagged) return currentBoard;

    const newBoard = currentBoard.map(row => row.map(cell => ({ ...cell })));
    newBoard[r][c].isRevealed = true;

    if (newBoard[r][c].neighborMines === 0 && !newBoard[r][c].isMine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          reveal(r + dr, c + dc, newBoard);
        }
      }
    }

    return newBoard;
  };

  const handleClick = (r: number, c: number) => {
    if (gameOver || won || board[r][c].isFlagged) return;

    if (!isPlaying) setIsPlaying(true);

    if (board[r][c].isMine) {
      // Game over - reveal all mines
      const newBoard = board.map(row => row.map(cell => ({
        ...cell,
        isRevealed: cell.isMine ? true : cell.isRevealed,
      })));
      setBoard(newBoard);
      setGameOver(true);
      return;
    }

    const newBoard = reveal(r, c, board);
    setBoard(newBoard);

    // Check win condition
    const unrevealedSafeCells = newBoard.flat().filter(c => !c.isRevealed && !c.isMine).length;
    if (unrevealedSafeCells === 0) {
      setWon(true);
      unlockAchievement('clean_board');
    }
  };

  const handleRightClick = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (gameOver || won || board[r][c].isRevealed) return;

    const newBoard = board.map((row, ri) =>
      row.map((cell, ci) =>
        ri === r && ci === c
          ? { ...cell, isFlagged: !cell.isFlagged }
          : cell
      )
    );
    setBoard(newBoard);
    setFlagCount(newBoard.flat().filter(c => c.isFlagged).length);
  };

  const getNumberColor = (n: number) => {
    const colors = ['', 'text-blue-400', 'text-green-400', 'text-red-400', 'text-purple-400', 'text-yellow-400', 'text-cyan-400', 'text-pink-400', 'text-gray-400'];
    return colors[n] || '';
  };

  return (
    <div className="h-full flex flex-col bg-card p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Flag className="w-4 h-4 text-cyber-red" />
          <span className="font-mono text-lg">{mines - flagCount}</span>
        </div>
        
        <div className="flex gap-2">
          {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`px-3 py-1 text-xs rounded capitalize transition-colors ${
                difficulty === d 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono text-lg">{String(time).padStart(3, '0')}</span>
          <button
            onClick={initBoard}
            className="p-2 rounded bg-muted hover:bg-muted/80 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Game status */}
      {(gameOver || won) && (
        <div className={`text-center py-2 mb-4 rounded ${won ? 'bg-cyber-green/20 text-cyber-green' : 'bg-destructive/20 text-destructive'}`}>
          {won ? '🎉 You Win!' : '💥 Game Over!'}
        </div>
      )}

      {/* Board */}
      <div className="flex-1 flex items-center justify-center overflow-auto">
        <div 
          className="grid gap-0.5 bg-border p-1 rounded"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                onClick={() => handleClick(r, c)}
                onContextMenu={(e) => handleRightClick(e, r, c)}
                disabled={gameOver || won}
                className={`w-6 h-6 flex items-center justify-center text-xs font-bold rounded-sm transition-colors ${
                  cell.isRevealed
                    ? cell.isMine
                      ? 'bg-destructive'
                      : 'bg-muted/50'
                    : 'bg-secondary hover:bg-secondary/80'
                }`}
              >
                {cell.isRevealed ? (
                  cell.isMine ? (
                    <Bomb className="w-3 h-3" />
                  ) : cell.neighborMines > 0 ? (
                    <span className={getNumberColor(cell.neighborMines)}>
                      {cell.neighborMines}
                    </span>
                  ) : null
                ) : cell.isFlagged ? (
                  <Flag className="w-3 h-3 text-cyber-red" />
                ) : null}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
