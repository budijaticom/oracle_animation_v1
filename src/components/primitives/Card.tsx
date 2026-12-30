import {theme} from '../../theme';
import {FadeSlide} from './FadeSlide';
import {textGradient, type ShadeMode} from '../../styles/gradient';
import {cssGradient} from '../../styles/gradient';

type CardProps = {
  title: string;
  body: string;
  accent?: string;
  delay?: number;
  shade?: ShadeMode;
};

/**
 * Reusable glass card. Compose a row of these for feature scenes.
 */
export const Card: React.FC<CardProps> = ({
  title,
  body,
  accent = theme.colors.accent,
  delay = 0,
  shade = 'gradient',
}) => {
  return (
    <FadeSlide delay={delay} distance={40} style={{height: '100%', display: 'flex'}}>
      <div
        style={{
          width: 440,
          height: '100%',
          padding: '40px 36px',
          borderRadius: theme.radii.card,
          background: cssGradient(theme.colors.panel, 'strong', 160, shade),
          border: `1px solid ${theme.colors.panelBorder}`,
          boxShadow: theme.shadows.panel,
          fontFamily: theme.fonts.sans,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: 56,
            height: 8,
            borderRadius: 999,
            background: cssGradient(accent, 'normal', 160, shade),
            boxShadow: `0 0 24px ${accent}`,
          }}
        />
        <div>
          <div
            style={{
              ...(shade === 'flat' ? {color: theme.colors.text} : textGradient(theme.colors.text)),
              fontSize: 48,
              fontWeight: 800,
              letterSpacing: '-0.02em',
              lineHeight: 1.05,
              marginTop: 28,
            }}
          >
            {title}
          </div>
          <div
            style={{
              ...(shade === 'flat' ? {color: theme.colors.textDim} : textGradient(theme.colors.textDim)),
              fontSize: 30,
              fontWeight: 500,
              lineHeight: 1.35,
              marginTop: 18,
            }}
          >
            {body}
          </div>
        </div>
      </div>
    </FadeSlide>
  );
};
