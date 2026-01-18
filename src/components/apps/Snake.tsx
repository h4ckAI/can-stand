import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Position = { x: number; y: number };

const GRID_SIZE = 20;
const CELL_SIZE = 15;
const INITIAL_SPEED = 150;

export function Snake() {
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 15, y: 10 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('snake_highscore');
    return saved ? parseInt(saved) : 0;
  });
  
  const directionRef = useRef(direction);
  const gameRef = useRef<HTMLDivElement>(null);

  const generateFood = useCallback((currentSnake: Position[]) => {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (currentSnake.some(seg => seg.x === newFood.x && seg.y === newFood.y));
    return newFood;
  }, []);

  const resetGame = useCallback(() => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood([{ x: 10, y: 10 }]));
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    setIsPlaying(false);
    setGameOver(false);
    setScore(0);
  }, [generateFood]);

  const moveSnake = useCallback(() => {
    setSnake(prevSnake => {
      const head = { ...prevSnake[0] };
      const dir = directionRef.current;

      switch (dir) {
        case 'UP': head.y -= 1; break;
        case 'DOWN': head.y += 1; break;
        case 'LEFT': head.x -= 1; break;
        case 'RIGHT': head.x += 1; break;
      }

      // Check wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        setGameOver(true);
        setIsPlaying(false);
        return prevSnake;
      }

      // Check self collision
      if (prevSnake.some(seg => seg.x === head.x && seg.y === head.y)) {
        setGameOver(true);
        setIsPlaying(false);
        return prevSnake;
      }

      const newSnake = [head, ...prevSnake];

      // Check food collision
      if (head.x === food.x && head.y === food.y) {
        setScore(s => {
          const newScore = s + 10;
          if (newScore > highScore) {
            setHighScore(newScore);
            localStorage.setItem('snake_highscore', String(newScore));
          }
          return newScore;
        });
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [food, generateFood, highScore]);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(moveSnake, INITIAL_SPEED - Math.min(score, 100));
    return () => clearInterval(interval);
  }, [isPlaying, moveSnake, score]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying && !gameOver && (e.key === ' ' || e.key === 'Enter')) {
        setIsPlaying(true);
        return;
      }

      const keyDirections: Record<string, Direction> = {
        ArrowUp: 'UP',
        ArrowDown: 'DOWN',
        ArrowLeft: 'LEFT',
        ArrowRight: 'RIGHT',
        w: 'UP',
        s: 'DOWN',
        a: 'LEFT',
        d: 'RIGHT',
      };

      const newDirection = keyDirections[e.key];
      if (!newDirection) return;

      const opposites: Record<Direction, Direction> = {
        UP: 'DOWN',
        DOWN: 'UP',
        LEFT: 'RIGHT',
        RIGHT: 'LEFT',
      };

      if (opposites[newDirection] !== directionRef.current) {
        directionRef.current = newDirection;
        setDirection(newDirection);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, gameOver]);

  useEffect(() => {
    gameRef.current?.focus();
  }, []);

  // Touch direction handler for mobile controls
  const handleDirectionChange = useCallback((newDirection: Direction) => {
    const opposites: Record<Direction, Direction> = {
      UP: 'DOWN',
      DOWN: 'UP',
      LEFT: 'RIGHT',
      RIGHT: 'LEFT',
    };

    if (opposites[newDirection] !== directionRef.current) {
      directionRef.current = newDirection;
      setDirection(newDirection);
    }
  }, []);

  // Touch swipe handler for mobile
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || !isPlaying) return;
    
    const deltaX = e.changedTouches[0].clientX - touchStartRef.current.x;
    const deltaY = e.changedTouches[0].clientY - touchStartRef.current.y;
    
    const minSwipe = 30;
    
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      if (Math.abs(deltaX) > minSwipe) {
        handleDirectionChange(deltaX > 0 ? 'RIGHT' : 'LEFT');
      }
    } else {
      if (Math.abs(deltaY) > minSwipe) {
        handleDirectionChange(deltaY > 0 ? 'DOWN' : 'UP');
      }
    }
    
    touchStartRef.current = null;
  };

  return (
    <div 
      ref={gameRef}
      className="h-full flex flex-col bg-card p-2 sm:p-4 outline-none" 
      tabIndex={0}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2 sm:mb-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="text-center">
            <p className="text-[10px] sm:text-xs text-muted-foreground">Score</p>
            <p className="font-mono text-lg sm:text-xl font-bold text-cyber-green">{score}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] sm:text-xs text-muted-foreground">High Score</p>
            <p className="font-mono text-lg sm:text-xl font-bold text-cyber-yellow">{highScore}</p>
          </div>
        </div>

        <div className="flex gap-1.5 sm:gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            disabled={gameOver}
            className="p-1.5 sm:p-2 rounded bg-muted hover:bg-muted/80 transition-colors disabled:opacity-50"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>
          <button
            onClick={resetGame}
            className="p-1.5 sm:p-2 rounded bg-muted hover:bg-muted/80 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* Game status */}
      {gameOver && (
        <div className="text-center py-1.5 sm:py-2 mb-2 sm:mb-4 rounded bg-destructive/20 text-destructive text-xs sm:text-sm">
          💀 Game Over! Tap Reset to play again.
        </div>
      )}

      {!isPlaying && !gameOver && (
        <div className="text-center py-1.5 sm:py-2 mb-2 sm:mb-4 rounded bg-primary/20 text-primary text-xs sm:text-sm">
          Tap Play to start. Swipe or use D-pad to move.
        </div>
      )}

      {/* Game board */}
      <div className="flex-1 flex items-center justify-center">
        <div 
          className="relative bg-terminal border border-border rounded overflow-hidden"
          style={{ 
            width: GRID_SIZE * CELL_SIZE, 
            height: GRID_SIZE * CELL_SIZE 
          }}
        >
          {/* Grid lines */}
          <div className="absolute inset-0 opacity-10">
            {Array.from({ length: GRID_SIZE }).map((_, i) => (
              <React.Fragment key={i}>
                <div 
                  className="absolute bg-border" 
                  style={{ left: i * CELL_SIZE, top: 0, width: 1, height: '100%' }} 
                />
                <div 
                  className="absolute bg-border" 
                  style={{ top: i * CELL_SIZE, left: 0, height: 1, width: '100%' }} 
                />
              </React.Fragment>
            ))}
          </div>

          {/* Snake */}
          {snake.map((segment, i) => (
            <div
              key={i}
              className={`absolute rounded-sm transition-all duration-75 ${
                i === 0 
                  ? 'bg-cyber-green shadow-lg shadow-cyber-green/50' 
                  : 'bg-cyber-green/70'
              }`}
              style={{
                left: segment.x * CELL_SIZE + 1,
                top: segment.y * CELL_SIZE + 1,
                width: CELL_SIZE - 2,
                height: CELL_SIZE - 2,
              }}
            />
          ))}

          {/* Food */}
          <div
            className="absolute rounded-full bg-cyber-red shadow-lg shadow-cyber-red/50 animate-pulse"
            style={{
              left: food.x * CELL_SIZE + 2,
              top: food.y * CELL_SIZE + 2,
              width: CELL_SIZE - 4,
              height: CELL_SIZE - 4,
            }}
          />
        </div>
      </div>

      {/* Mobile D-Pad controls */}
      <div className="mt-3 sm:hidden">
        <div className="flex flex-col items-center gap-1">
          <button
            onClick={() => { if (isPlaying) handleDirectionChange('UP'); }}
            className="w-14 h-14 rounded-xl bg-muted/80 hover:bg-muted active:scale-95 transition-all flex items-center justify-center border border-border"
          >
            <ArrowUp className="w-6 h-6 text-cyber-green" />
          </button>
          <div className="flex gap-1">
            <button
              onClick={() => { if (isPlaying) handleDirectionChange('LEFT'); }}
              className="w-14 h-14 rounded-xl bg-muted/80 hover:bg-muted active:scale-95 transition-all flex items-center justify-center border border-border"
            >
              <ArrowLeft className="w-6 h-6 text-cyber-green" />
            </button>
            <div className="w-14 h-14 rounded-xl bg-muted/30 flex items-center justify-center border border-border/50">
              <div className="w-3 h-3 rounded-full bg-cyber-green/50" />
            </div>
            <button
              onClick={() => { if (isPlaying) handleDirectionChange('RIGHT'); }}
              className="w-14 h-14 rounded-xl bg-muted/80 hover:bg-muted active:scale-95 transition-all flex items-center justify-center border border-border"
            >
              <ArrowRight className="w-6 h-6 text-cyber-green" />
            </button>
          </div>
          <button
            onClick={() => { if (isPlaying) handleDirectionChange('DOWN'); }}
            className="w-14 h-14 rounded-xl bg-muted/80 hover:bg-muted active:scale-95 transition-all flex items-center justify-center border border-border"
          >
            <ArrowDown className="w-6 h-6 text-cyber-green" />
          </button>
        </div>
      </div>
    </div>
  );
}
