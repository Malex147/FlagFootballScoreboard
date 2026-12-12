import { useEffect, useState } from 'react';

import { remainingMs } from '@/lib/format';
import { ClockState } from '@/lib/types';

/**
 * Remaining time computed from wall-clock timestamps, so the clock stays right
 * even if the app is backgrounded or the JS thread stalls.
 */
export function useClock(clock: ClockState | undefined): number {
  const [now, setNow] = useState(() => Date.now());
  const running = clock?.runningSince != null;

  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [running]);

  if (!clock) return 0;
  return remainingMs(clock, running ? now : 0);
}
