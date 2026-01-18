import React from 'react';
import { Trophy, Check, Lock } from 'lucide-react';
import { useAchievements } from '@/contexts/AchievementContext';

export function Achievements() {
  const { achievements, unlockedCount } = useAchievements();

  return (
    <div className="h-full flex flex-col bg-card">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyber-yellow/30 to-cyber-yellow/10 flex items-center justify-center">
            <Trophy className="w-6 h-6 text-cyber-yellow" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">Achievements</h1>
            <p className="text-muted-foreground">
              {unlockedCount} of {achievements.length} unlocked
            </p>
          </div>
        </div>
        
        {/* Progress bar */}
        <div className="mt-4 h-2 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-cyber-blue to-cyber-green transition-all duration-500"
            style={{ width: `${(unlockedCount / achievements.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Achievement list */}
      <div className="flex-1 overflow-auto p-4">
        <div className="grid grid-cols-2 gap-3">
          {achievements.map((achievement) => (
            <div
              key={achievement.id}
              className={`achievement-badge flex items-start gap-3 ${
                achievement.unlocked ? '' : 'locked'
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0 ${
                achievement.unlocked 
                  ? 'bg-gradient-to-br from-cyber-blue/30 to-cyber-green/30 border border-primary/30' 
                  : 'bg-muted'
              }`}>
                {achievement.unlocked ? achievement.icon : <Lock className="w-4 h-4 text-muted-foreground" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className={`font-medium text-sm truncate ${
                    achievement.unlocked ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {achievement.name}
                  </h3>
                  {achievement.unlocked && (
                    <Check className="w-3 h-3 text-cyber-green flex-shrink-0" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {achievement.description}
                </p>
                {achievement.unlocked && achievement.unlockedAt && (
                  <p className="text-xs text-primary mt-1">
                    Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
