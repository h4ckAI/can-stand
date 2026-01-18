import React, { useState, useCallback } from 'react';
import { Calculator as CalculatorIcon, History, Delete, RotateCcw } from 'lucide-react';

interface Calculation {
  expression: string;
  result: string;
  timestamp: Date;
}

export function Calculator() {
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState<Calculation[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const inputNumber = useCallback((num: string) => {
    if (waitingForOperand) {
      setDisplay(num);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
  }, [display, waitingForOperand]);

  const inputDecimal = useCallback(() => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
    } else if (display.indexOf('.') === -1) {
      setDisplay(display + '.');
    }
  }, [display, waitingForOperand]);

  const clear = useCallback(() => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  }, []);

  const performOperation = useCallback((nextOperation: string) => {
    const inputValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(inputValue);
    } else if (operation) {
      const currentValue = previousValue || 0;
      let result = 0;

      switch (operation) {
        case '+':
          result = currentValue + inputValue;
          break;
        case '-':
          result = currentValue - inputValue;
          break;
        case '×':
          result = currentValue * inputValue;
          break;
        case '÷':
          result = currentValue / inputValue;
          break;
        case '^':
          result = Math.pow(currentValue, inputValue);
          break;
        default:
          return;
      }

      const expression = `${currentValue} ${operation} ${inputValue}`;
      const calculation: Calculation = {
        expression,
        result: result.toString(),
        timestamp: new Date()
      };

      setHistory(prev => [calculation, ...prev.slice(0, 9)]); // Keep last 10
      setDisplay(result.toString());
      setPreviousValue(result);
    }

    setWaitingForOperand(true);
    setOperation(nextOperation);
  }, [display, previousValue, operation]);

  const performFunction = useCallback((func: string) => {
    const inputValue = parseFloat(display);
    let result = 0;
    let expression = '';

    switch (func) {
      case 'sin':
        result = Math.sin(inputValue * Math.PI / 180);
        expression = `sin(${inputValue})`;
        break;
      case 'cos':
        result = Math.cos(inputValue * Math.PI / 180);
        expression = `cos(${inputValue})`;
        break;
      case 'tan':
        result = Math.tan(inputValue * Math.PI / 180);
        expression = `tan(${inputValue})`;
        break;
      case 'log':
        result = Math.log10(inputValue);
        expression = `log(${inputValue})`;
        break;
      case 'ln':
        result = Math.log(inputValue);
        expression = `ln(${inputValue})`;
        break;
      case 'sqrt':
        result = Math.sqrt(inputValue);
        expression = `√(${inputValue})`;
        break;
      case 'square':
        result = inputValue * inputValue;
        expression = `${inputValue}²`;
        break;
      case '1/x':
        result = 1 / inputValue;
        expression = `1/${inputValue}`;
        break;
      case 'pi':
        result = Math.PI;
        expression = 'π';
        break;
      case 'e':
        result = Math.E;
        expression = 'e';
        break;
      default:
        return;
    }

    const calculation: Calculation = {
      expression,
      result: result.toString(),
      timestamp: new Date()
    };

    setHistory(prev => [calculation, ...prev.slice(0, 9)]);
    setDisplay(result.toString());
    setWaitingForOperand(true);
  }, [display]);

  const backspace = useCallback(() => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  }, [display]);

  const Button = ({ children, onClick, className = '', variant = 'default' }: {
    children: React.ReactNode;
    onClick: () => void;
    className?: string;
    variant?: 'default' | 'operation' | 'function' | 'equals';
  }) => {
    const baseClasses = "p-3 text-lg font-semibold rounded-lg transition-colors active:scale-95";
    const variants = {
      default: "bg-gray-200 hover:bg-gray-300 text-gray-900",
      operation: "bg-blue-500 hover:bg-blue-600 text-white",
      function: "bg-purple-500 hover:bg-purple-600 text-white",
      equals: "bg-green-500 hover:bg-green-600 text-white"
    };

    return (
      <button
        className={`${baseClasses} ${variants[variant]} ${className}`}
        onClick={onClick}
      >
        {children}
      </button>
    );
  };

  return (
    <div className="h-full flex flex-col bg-card">
      {/* Header */}
      <div className="h-10 border-b border-border flex items-center justify-between px-4 bg-window-header">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalculatorIcon className="w-4 h-4" />
          <span>Calculator</span>
        </div>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="p-1 hover:bg-white/10 rounded"
        >
          <History className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 flex">
        {/* Calculator */}
        <div className="flex-1 flex flex-col p-4">
          {/* Display */}
          <div className="bg-black text-green-400 p-4 rounded-lg mb-4 font-mono text-right text-2xl overflow-hidden">
            {display}
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-4 gap-2 flex-1">
            {/* Row 1: Functions */}
            <Button onClick={() => performFunction('sin')} variant="function">sin</Button>
            <Button onClick={() => performFunction('cos')} variant="function">cos</Button>
            <Button onClick={() => performFunction('tan')} variant="function">tan</Button>
            <Button onClick={() => performFunction('log')} variant="function">log</Button>

            {/* Row 2: More functions */}
            <Button onClick={() => performFunction('ln')} variant="function">ln</Button>
            <Button onClick={() => performFunction('sqrt')} variant="function">√</Button>
            <Button onClick={() => performFunction('square')} variant="function">x²</Button>
            <Button onClick={() => performFunction('1/x')} variant="function">1/x</Button>

            {/* Row 3: Constants */}
            <Button onClick={() => performFunction('pi')} variant="function">π</Button>
            <Button onClick={() => performFunction('e')} variant="function">e</Button>
            <Button onClick={clear} variant="operation">C</Button>
            <Button onClick={backspace} variant="operation">
              <Delete className="w-4 h-4" />
            </Button>

            {/* Row 4: Numbers */}
            <Button onClick={() => inputNumber('7')}>7</Button>
            <Button onClick={() => inputNumber('8')}>8</Button>
            <Button onClick={() => inputNumber('9')}>9</Button>
            <Button onClick={() => performOperation('÷')} variant="operation">÷</Button>

            {/* Row 5 */}
            <Button onClick={() => inputNumber('4')}>4</Button>
            <Button onClick={() => inputNumber('5')}>5</Button>
            <Button onClick={() => inputNumber('6')}>6</Button>
            <Button onClick={() => performOperation('×')} variant="operation">×</Button>

            {/* Row 6 */}
            <Button onClick={() => inputNumber('1')}>1</Button>
            <Button onClick={() => inputNumber('2')}>2</Button>
            <Button onClick={() => inputNumber('3')}>3</Button>
            <Button onClick={() => performOperation('-')} variant="operation">-</Button>

            {/* Row 7 */}
            <Button onClick={() => inputNumber('0')} className="col-span-2">0</Button>
            <Button onClick={inputDecimal}>.</Button>
            <Button onClick={() => performOperation('+')} variant="operation">+</Button>

            {/* Row 8: Equals and Power */}
            <Button onClick={() => performOperation('^')} variant="operation">^</Button>
            <Button onClick={() => performOperation('=')} variant="equals" className="col-span-3">=</Button>
          </div>
        </div>

        {/* History Panel */}
        {showHistory && (
          <div className="w-64 border-l border-border bg-sidebar p-4 overflow-y-auto">
            <h3 className="font-bold mb-3 text-sm">Calculation History</h3>
            {history.length === 0 ? (
              <p className="text-muted-foreground text-sm">No calculations yet</p>
            ) : (
              <div className="space-y-2">
                {history.map((calc, index) => (
                  <div key={index} className="bg-card p-2 rounded text-xs">
                    <div className="text-muted-foreground">{calc.expression}</div>
                    <div className="font-mono font-bold">{calc.result}</div>
                    <div className="text-muted-foreground text-xs mt-1">
                      {calc.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}