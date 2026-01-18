import React, { useState, useEffect, useCallback } from 'react';
import { Heart, Utensils, Moon, Sun, Gamepad2, Zap } from 'lucide-react';

interface PetStats {
  hunger: number;
  happiness: number;
  energy: number;
  health: number;
  isSleeping?: boolean;
}

interface Pet {
  name: string;
  type: 'cat' | 'dog' | 'robot';
  stats: PetStats;
  lastFed: Date;
  lastPlayed: Date;
  lastSlept: Date;
  isSleeping: boolean;
}

const PET_TYPES = {
  cat: {
    emoji: '🐱',
    name: 'Cyber Cat',
    description: 'A sleek digital feline'
  },
  dog: {
    emoji: '🐶',
    name: 'Byte Dog',
    description: 'A loyal binary companion'
  },
  robot: {
    emoji: '🤖',
    name: 'Circuit Bot',
    description: 'An efficient mechanical friend'
  }
};

export function VirtualPet() {
  const [pet, setPet] = useState<Pet | null>(null);
  const [showAdoptModal, setShowAdoptModal] = useState(false);
  const [selectedType, setSelectedType] = useState<'cat' | 'dog' | 'robot'>('cat');

  // Load pet from localStorage
  useEffect(() => {
    const savedPet = localStorage.getItem('cyberos-virtual-pet');
    if (savedPet) {
      try {
        const parsedPet = JSON.parse(savedPet);
        parsedPet.lastFed = new Date(parsedPet.lastFed);
        parsedPet.lastPlayed = new Date(parsedPet.lastPlayed);
        parsedPet.lastSlept = new Date(parsedPet.lastSlept);
        setPet(parsedPet);
      } catch (error) {
        console.error('Failed to load pet:', error);
      }
    }
  }, []);

  // Save pet to localStorage
  useEffect(() => {
    if (pet) {
      localStorage.setItem('cyberos-virtual-pet', JSON.stringify(pet));
    }
  }, [pet]);

  // Pet status updates
  useEffect(() => {
    if (!pet) return;

    const interval = setInterval(() => {
      setPet(currentPet => {
        if (!currentPet) return null;

        const now = new Date();
        const timeSinceFed = (now.getTime() - currentPet.lastFed.getTime()) / (1000 * 60); // minutes
        const timeSincePlayed = (now.getTime() - currentPet.lastPlayed.getTime()) / (1000 * 60);
        const timeSinceSlept = (now.getTime() - currentPet.lastSlept.getTime()) / (1000 * 60);

        let newStats = { ...currentPet.stats };

        // Hunger increases over time
        newStats.hunger = Math.max(0, Math.min(100, newStats.hunger + (timeSinceFed > 5 ? 2 : 0.5)));

        // Happiness decreases if not played with
        newStats.happiness = Math.max(0, Math.min(100, newStats.happiness - (timeSincePlayed > 10 ? 1 : 0.2)));

        // Energy decreases over time, but recovers when sleeping
        if (currentPet.isSleeping) {
          newStats.energy = Math.min(100, newStats.energy + 3);
          if (newStats.energy >= 100) {
            newStats.isSleeping = false;
          }
        } else {
          newStats.energy = Math.max(0, newStats.energy - 0.5);
        }

        // Health is affected by hunger and happiness
        const healthModifier = (newStats.hunger > 70 ? -1 : 0) + (newStats.happiness < 30 ? -1 : 0);
        newStats.health = Math.max(0, Math.min(100, newStats.health + healthModifier));

        return {
          ...currentPet,
          stats: newStats
        };
      });
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [pet]);

  const adoptPet = () => {
    const newPet: Pet = {
      name: PET_TYPES[selectedType].name,
      type: selectedType,
      stats: {
        hunger: 50,
        happiness: 80,
        energy: 100,
        health: 100
      },
      lastFed: new Date(),
      lastPlayed: new Date(),
      lastSlept: new Date(),
      isSleeping: false
    };
    setPet(newPet);
    setShowAdoptModal(false);
  };

  const feedPet = useCallback(() => {
    if (!pet || pet.stats.hunger < 20) return;

    setPet(currentPet => {
      if (!currentPet) return null;
      return {
        ...currentPet,
        stats: {
          ...currentPet.stats,
          hunger: Math.max(0, currentPet.stats.hunger - 30),
          happiness: Math.min(100, currentPet.stats.happiness + 5)
        },
        lastFed: new Date()
      };
    });
  }, [pet]);

  const playWithPet = useCallback(() => {
    if (!pet || pet.stats.energy < 20) return;

    setPet(currentPet => {
      if (!currentPet) return null;
      return {
        ...currentPet,
        stats: {
          ...currentPet.stats,
          happiness: Math.min(100, currentPet.stats.happiness + 20),
          energy: Math.max(0, currentPet.stats.energy - 15)
        },
        lastPlayed: new Date()
      };
    });
  }, [pet]);

  const putPetToSleep = useCallback(() => {
    if (!pet) return;

    setPet(currentPet => {
      if (!currentPet) return null;
      return {
        ...currentPet,
        isSleeping: !currentPet.isSleeping,
        lastSlept: new Date()
      };
    });
  }, [pet]);

  const abandonPet = () => {
    setPet(null);
    localStorage.removeItem('cyberos-virtual-pet');
  };

  const getPetMood = () => {
    if (!pet) return 'neutral';
    const avg = (pet.stats.hunger + (100 - pet.stats.happiness) + (100 - pet.stats.energy) + (100 - pet.stats.health)) / 4;
    if (avg < 25) return 'happy';
    if (avg < 50) return 'content';
    if (avg < 75) return 'unhappy';
    return 'sad';
  };

  const getStatColor = (value: number) => {
    if (value > 70) return 'text-green-500';
    if (value > 40) return 'text-yellow-500';
    return 'text-red-500';
  };

  if (!pet) {
    return (
      <div className="h-full flex flex-col bg-card">
        {/* Header */}
        <div className="h-16 border-b border-border flex items-center justify-center px-6 bg-window-header">
          <h2 className="text-xl font-bold">Virtual Pet</h2>
        </div>

        {/* Adoption Screen */}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-md">
            <div className="text-8xl mb-6">🐾</div>
            <h3 className="text-2xl font-bold mb-4">Adopt a Virtual Pet!</h3>
            <p className="text-muted-foreground mb-6">
              Choose a companion to care for. Feed them, play with them, and keep them happy!
            </p>

            <div className="grid grid-cols-3 gap-4 mb-6">
              {Object.entries(PET_TYPES).map(([type, info]) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type as 'cat' | 'dog' | 'robot')}
                  className={`p-4 rounded-lg border-2 transition-colors ${
                    selectedType === type
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="text-3xl mb-2">{info.emoji}</div>
                  <div className="font-medium text-sm">{info.name}</div>
                  <div className="text-xs text-muted-foreground">{info.description}</div>
                </button>
              ))}
            </div>

            <button
              onClick={adoptPet}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              Adopt {PET_TYPES[selectedType].name}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-card">
      {/* Header */}
      <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-window-header">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{PET_TYPES[pet.type].emoji}</span>
          <div>
            <h2 className="text-xl font-bold">{pet.name}</h2>
            <p className="text-sm text-muted-foreground capitalize">{getPetMood()}</p>
          </div>
        </div>

        <button
          onClick={abandonPet}
          className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
        >
          Abandon
        </button>
      </div>

      <div className="flex-1 flex">
        {/* Pet Display */}
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="relative mb-8">
            <div className={`text-9xl transition-transform duration-300 ${
              pet.isSleeping ? 'animate-pulse' : ''
            }`}>
              {pet.isSleeping ? '😴' : PET_TYPES[pet.type].emoji}
            </div>
            {pet.isSleeping && (
              <div className="absolute -top-4 -right-4 text-2xl animate-bounce">💤</div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
            <button
              onClick={feedPet}
              disabled={pet.stats.hunger < 20}
              className="flex flex-col items-center gap-2 p-4 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Utensils className="w-6 h-6" />
              <span className="text-sm font-medium">Feed</span>
            </button>

            <button
              onClick={playWithPet}
              disabled={pet.stats.energy < 20}
              className="flex flex-col items-center gap-2 p-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Gamepad2 className="w-6 h-6" />
              <span className="text-sm font-medium">Play</span>
            </button>

            <button
              onClick={putPetToSleep}
              className={`flex flex-col items-center gap-2 p-4 rounded-lg transition-colors ${
                pet.isSleeping
                  ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                  : 'bg-indigo-500 text-white hover:bg-indigo-600'
              }`}
            >
              {pet.isSleeping ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
              <span className="text-sm font-medium">
                {pet.isSleeping ? 'Wake' : 'Sleep'}
              </span>
            </button>

            <div className="flex flex-col items-center gap-2 p-4 bg-gray-500 text-white rounded-lg">
              <Heart className="w-6 h-6" />
              <span className="text-sm font-medium">Care</span>
            </div>
          </div>
        </div>

        {/* Stats Panel */}
        <div className="w-64 border-l border-border p-6 bg-sidebar">
          <h3 className="font-bold mb-4">Pet Stats</h3>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Hunger</span>
                <span className={getStatColor(100 - pet.stats.hunger)}>{Math.round(100 - pet.stats.hunger)}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${pet.stats.hunger}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Happiness</span>
                <span className={getStatColor(pet.stats.happiness)}>{Math.round(pet.stats.happiness)}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${pet.stats.happiness}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Energy</span>
                <span className={getStatColor(pet.stats.energy)}>{Math.round(pet.stats.energy)}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${pet.stats.energy}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Health</span>
                <span className={getStatColor(pet.stats.health)}>{Math.round(pet.stats.health)}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${pet.stats.health}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-3 bg-background rounded-lg">
            <h4 className="font-medium mb-2 text-sm">Care Tips</h4>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• Feed when hunger is high</li>
              <li>• Play to increase happiness</li>
              <li>• Let sleep when energy is low</li>
              <li>• Monitor health regularly</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}