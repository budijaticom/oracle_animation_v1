import {theme} from '../../theme';
import {FadeSlide} from './FadeSlide';
import {cssGradient, textGradient, type ShadeMode} from '../../styles/gradient';

type StepPillProps = {
  /** Short label, rendered uppercase with letter spacing. */
  label: string;
  /** Accent color as a 6-digit hex string (e.g. `#38bdf8`). */
  color?: string;
  /** Frame to enter at (relative to the surrounding Sequence). */
  delay?: number;
  /** Gradient pill, dot and text by default; 'flat' restores solid colour. */
  shade?: ShadeMode;
};

/**
 * Small uppercase pill used for step labels / eyebrow text above a headline.
 * Slides in with FadeSlide; reuse across explainer videos.
 */
export const StepPill: React.FC<StepPillProps> = ({
  label,
  color = theme.colors.accent,
  delay = 0,
  shade = 'gradient',
}) => {
  return (
    <FadeSlide delay={delay} distance={22} direction="down">
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 16,
          padding: '18px 34px',
          borderRadius: 999,
          border: `2px solid ${color}66`,
          background: cssGradient(`${color}1a`, 'strong', 160, shade),
          fontFamily: theme.fonts.sans,
          fontSize: 32,
          fontWeight: 700,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          lineHeight: 1,
          whiteSpace: 'nowrap',
        }}
      >
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: 999,
            background: cssGradient(color, 'normal', 160, shade),
            boxShadow: `0 0 18px ${color}`,
            flexShrink: 0,
          }}
        />
        <span style={shade === 'flat' ? {color} : textGradient(color)}>{label}</span>
      </div>
    </FadeSlide>
  );
};
