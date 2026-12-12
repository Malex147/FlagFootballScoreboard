import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

/**
 * FlagScore's own icon set: chalk-line strokes on a 24×24 grid, round caps,
 * heavier than usual so they read on grass in bright sun.
 */
export type IconName =
  | 'ball' | 'whistle' | 'clipboard' | 'pennant' | 'penalty' | 'stopwatch' | 'timeout'
  | 'goalpost' | 'trophy' | 'bolt' | 'equals'
  | 'play' | 'pause' | 'undo' | 'refresh'
  | 'plus' | 'minus' | 'check' | 'close' | 'chevron-left' | 'chevron-right' | 'arrow-right'
  | 'dots' | 'edit' | 'trash' | 'share' | 'search' | 'swap' | 'warning' | 'link';

interface IconProps {
  name: IconName;
  size?: number;
  color: string;
  /** Secondary fill, e.g. the cloth of a team pennant. */
  fill?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 24, color, fill, strokeWidth = 2.2 }: IconProps) {
  const s = { stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const solid = { fill: color };

  const body = (() => {
    switch (name) {
      case 'ball':
        return (
          <>
            <Path {...s} d="M4.6 19.4c-1.2-4.6.9-10.2 5.4-12.9 3.1-1.9 6.8-2.4 9.4-1.9.5 2.6 0 6.3-1.9 9.4-2.7 4.5-8.3 6.6-12.9 5.4z" />
            <Path {...s} d="M9.5 14.5l5-5M10.6 11.4l2 2M12.6 9.4l2 2" />
          </>
        );
      case 'whistle':
        return (
          <>
            <Path {...s} d="M2.8 9h11.7a5.2 5.2 0 1 1-4.7 7.4L2.8 13.5z" />
            <Path {...s} d="M8 9V6.2h3.2" />
            <Circle cx={15} cy={14.2} r={1.5} {...solid} />
          </>
        );
      case 'clipboard':
        return (
          <>
            <Rect x={4.5} y={4.5} width={15} height={17} rx={2} {...s} />
            <Path {...s} d="M9 4.5V3h6v1.5M8.5 10h7M8.5 13.5h7M8.5 17h4" />
          </>
        );
      case 'pennant':
        return (
          <>
            <Path {...s} d="M5 2.5v19" />
            <Path d="M5 4h14.5l-4.2 4.5 4.2 4.5H5z" fill={fill ?? 'none'} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
          </>
        );
      case 'penalty':
        // The yellow flag a referee throws.
        return (
          <>
            <Path d="M7 4.5c2.6-1 4.4 1 7 .6 2-.3 3.3-1.4 4.5-1.4v9.6c-1.2 0-2.5 1.1-4.5 1.4-2.6.4-4.4-1.6-7-.6z" fill={fill ?? 'none'} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
            <Path {...s} d="M7 3.5v17" />
            <Circle cx={7} cy={21} r={1.6} {...solid} />
          </>
        );
      case 'stopwatch':
        return (
          <>
            <Circle cx={12} cy={13.5} r={7.8} {...s} />
            <Path {...s} d="M12 13.5V9.2M10 2.5h4M12 2.5v3.2M18.6 6.4l1.6-1.6" />
          </>
        );
      case 'timeout':
        // Referee's "T" signal.
        return <Path {...s} strokeWidth={strokeWidth + 1.4} d="M4.5 6h15M12 6v14" />;
      case 'goalpost':
        return <Path {...s} d="M12 21.5V13M5 13h14M5 13V2.5M19 13V2.5" />;
      case 'trophy':
        return (
          <>
            <Path {...s} d="M7 3.5h10v5.5a5 5 0 0 1-10 0z" />
            <Path {...s} d="M7 5.5H4v1a3.2 3.2 0 0 0 3.2 3.2M17 5.5h3v1a3.2 3.2 0 0 1-3.2 3.2M12 14v4.5M8 20.5h8" />
          </>
        );
      case 'bolt':
        return <Path {...s} d="M13.5 2.5 4.5 14h7l-1 7.5 9-11.5h-7z" />;
      case 'equals':
        return <Path {...s} strokeWidth={strokeWidth + 0.6} d="M5 9h14M5 15h14" />;
      case 'play':
        return <Path d="M8 4.8c0-.8.9-1.3 1.6-.9l10.2 6.4c.7.4.7 1.4 0 1.8L9.6 18.5c-.7.4-1.6-.1-1.6-.9z" {...solid} />;
      case 'pause':
        return (
          <>
            <Rect x={6} y={4.5} width={4.2} height={15} rx={1.3} {...solid} />
            <Rect x={13.8} y={4.5} width={4.2} height={15} rx={1.3} {...solid} />
          </>
        );
      case 'undo':
        return <Path {...s} d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v3" />;
      case 'refresh':
        return <Path {...s} d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />;
      case 'plus':
        return <Path {...s} d="M12 5v14M5 12h14" />;
      case 'minus':
        return <Path {...s} d="M5 12h14" />;
      case 'check':
        return <Path {...s} d="m5 12.5 4.5 4.5L19 7" />;
      case 'close':
        return <Path {...s} d="M6 6l12 12M18 6 6 18" />;
      case 'chevron-left':
        return <Path {...s} d="m15 5-7 7 7 7" />;
      case 'chevron-right':
        return <Path {...s} d="m9 5 7 7-7 7" />;
      case 'arrow-right':
        return <Path {...s} d="M4 12h15M13 6l6 6-6 6" />;
      case 'dots':
        return (
          <>
            <Circle cx={5} cy={12} r={2} {...solid} />
            <Circle cx={12} cy={12} r={2} {...solid} />
            <Circle cx={19} cy={12} r={2} {...solid} />
          </>
        );
      case 'edit':
        return <Path {...s} d="M4 20l1-4.6L15.6 4.8a2.1 2.1 0 0 1 3 3L8 18.4zM13.5 7l3 3" />;
      case 'trash':
        return <Path {...s} d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />;
      case 'share':
        return <Path {...s} d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />;
      case 'search':
        return (
          <>
            <Circle cx={11} cy={11} r={6.5} {...s} />
            <Path {...s} d="m16 16 4.5 4.5" />
          </>
        );
      case 'swap':
        return <Path {...s} d="M7 20V4M3.5 7.5 7 4l3.5 3.5M17 4v16M13.5 16.5 17 20l3.5-3.5" />;
      case 'warning':
        return (
          <>
            <Path {...s} d="M12 3.5 21.5 20h-19z" />
            <Path {...s} d="M12 10v4.2" />
            <Circle cx={12} cy={17.2} r={1.3} {...solid} />
          </>
        );
      case 'link':
        return <Path {...s} d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />;
    }
  })();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {body}
    </Svg>
  );
}
