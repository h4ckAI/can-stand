import React, { useEffect, useRef } from 'react';
import { Trophy, X } from 'lucide-react';
import { useAchievements, Achievement } from '@/contexts/AchievementContext';
import { useWindows } from '@/contexts/WindowContext';
import { useSounds } from '@/hooks/useSounds';

export function NotificationToast() {
  const { notifications, dismissNotification } = useAchievements();
  const { openWindow } = useWindows();
  const { play } = useSounds();
  const prevNotificationsCount = useRef(notifications.length);

  // Play notification sound when new notification appears
  useEffect(() => {
    if (notifications.length > prevNotificationsCount.current) {
      play('notification');
    }
    prevNotificationsCount.current = notifications.length;
  }, [notifications.length, play]);

  const handleClick = (achievement: Achievement) => {
    play('click');
    openWindow('achievements', 'Achievements', 'achievements');
    dismissNotification(achievement.id);
  };

  return (
    <div className="fixed top-10 right-4 z-[10000] flex flex-col gap-2">
      {notifications.map((achievement) => (
        <div
          key={achievement.id}
          className="notification-toast flex items-center gap-3 cursor-pointer group"
          onClick={() => handleClick(achievement)}
        >
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyber-blue/30 to-cyber-green/30 flex items-center justify-center text-xl border border-primary/30">
            {achievement.icon}
          </div>
          <div className="flex-1">
            <p className="text-xs text-primary font-medium flex items-center gap-1">
              <Trophy className="w-3 h-3" /> Achievement Unlocked
            </p>
            <p className="font-medium text-foreground">{achievement.name}</p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              dismissNotification(achievement.id);
            }}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      ))}
    </div>
  );
}
