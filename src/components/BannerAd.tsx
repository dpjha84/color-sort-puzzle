import React, { useEffect } from 'react';
import { adMobManager, BANNER_HEIGHT_PX, useAdsPaused } from '../utils/admob';
import { useAdsRemoved } from '../utils/purchases';

/** Native AdMob banner overlays the bottom of the screen; this reserves space so it doesn't cover the game. */
export const BannerAd: React.FC = () => {
  const removed = useAdsRemoved();
  const paused = useAdsPaused(); // no banner (and no reserved space) while ads are paused
  useEffect(() => {
    if (removed) adMobManager.hideBanner();
    else if (!paused) adMobManager.showBanner();
  }, [removed, paused]);

  if (!adMobManager.isNative() || removed || paused) return null;
  return <div className="w-full shrink-0" style={{ height: BANNER_HEIGHT_PX }} aria-hidden />;
};
