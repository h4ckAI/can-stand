import React, { useState, useEffect } from 'react';
import { WindowProvider } from '@/contexts/WindowContext';
import { AchievementProvider } from '@/contexts/AchievementContext';
import { TipNotificationProvider } from '@/contexts/TipNotificationContext';
import { Desktop } from '@/components/os/Desktop';
import { MobileOS } from '@/components/os/MobileOS';
import { BootScreen } from '@/components/os/BootScreen';
import { TipToast } from '@/components/os/TipToast';

const Index = () => {
  const [isBooted, setIsBooted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleBootComplete = () => {
    setIsBooted(true);
  };

  return (
    <AchievementProvider>
      <TipNotificationProvider>
        <WindowProvider>
          {!isBooted && <BootScreen onBootComplete={handleBootComplete} />}
          {isBooted && (
            <>
              {isMobile ? <MobileOS /> : <Desktop />}
              <TipToast />
            </>
          )}
        </WindowProvider>
      </TipNotificationProvider>
    </AchievementProvider>
  );
};

export default Index;
