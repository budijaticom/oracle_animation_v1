import {AbsoluteFill, useVideoConfig} from 'remotion';
import {theme} from '../../theme';
import type {CSSProperties} from 'react';
import {textGradient, type ShadeMode} from '../../styles/gradient';

type CaptionProps = {
  text: string;
  subtext?: string;
  /** Vertical placement: bottom third, center, or top-center. */
  align?: 'center' | 'center-top' | 'bottom';
  textSize?: number;
  subtextSize?: number;
  style?: CSSProperties;
  /** Gradient text by default; 'flat' restores solid colour. */
  shade?: ShadeMode;
};

/**
 * Generic title/caption block. Pure flex layout — no absolute-position
 * shrink-wrap tricks, so it behaves identically at any width.
 */
export const Caption: React.FC<CaptionProps> = ({
  text,
  subtext,
  align = 'bottom',
  textSize = 72,
  subtextSize = 34,
  style,
  shade = 'gradient',
}) => {
  const justifyContent =
    align === 'bottom' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start';

  // Derive the safe width from the composition so this works for 16:9 and 9:16.
  const {width} = useVideoConfig();
  const maxWidth = width - theme.safeArea.side * 2;

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent,
        alignItems: 'center',
        paddingTop: align === 'center-top' ? 160 : 0,
        paddingBottom: align === 'bottom' ? theme.safeArea.bottom : 0,
        pointerEvents: 'none',
        ...style,
      }}
    >
      <div
        style={{
          maxWidth,
          textAlign: 'center',
          ...(shade === 'flat' ? {color: theme.colors.text} : textGradient(theme.colors.text)),
          fontFamily: theme.fonts.sans,
          fontSize: textSize,
          fontWeight: 800,
          lineHeight: 1.06,
          letterSpacing: '-0.02em',
        }}
      >
        {text}
      </div>
      {subtext ? (
        <div
          style={{
            marginTop: 18,
            maxWidth,
            textAlign: 'center',
            ...(shade === 'flat' ? {color: theme.colors.textDim} : textGradient(theme.colors.textDim)),
            fontFamily: theme.fonts.sans,
            fontSize: subtextSize,
            fontWeight: 500,
            lineHeight: 1.35,
          }}
        >
          {subtext}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export default Caption;
