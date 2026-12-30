import {AbsoluteFill} from 'remotion';
import {theme} from '../../theme';
import type {ShadeMode} from '../../styles/gradient';
import {cssGradient} from '../../styles/gradient';

type BackdropProps = {
  variant?: 'gradient' | 'grid' | 'paper';
  shade?: ShadeMode;
};

/**
 * Reusable scene background. Swap `variant` per scene.
 */
export const Backdrop: React.FC<BackdropProps> = ({variant = 'gradient', shade = 'gradient'}) => {
  const base: React.CSSProperties = {background: cssGradient(theme.colors.bg, 'strong', 160, shade)};

  if (variant === 'grid') {
    return (
      <AbsoluteFill
        style={{
          ...base,
          backgroundImage: `linear-gradient(${theme.colors.grid} 1px, transparent 1px), linear-gradient(90deg, ${theme.colors.grid} 1px, transparent 1px)`,
          backgroundSize: '96px 96px',
        }}
      />
    );
  }

  if (variant === 'paper') {
    return (
      <AbsoluteFill
        style={{
          ...base,
          backgroundImage:
            'radial-gradient(circle at 20% 15%, rgba(56,189,248,0.10), transparent 45%), radial-gradient(circle at 80% 85%, rgba(167,139,250,0.10), transparent 45%)',
        }}
      />
    );
  }

  return (
    <AbsoluteFill
      style={{
        ...base,
        backgroundImage:
          'linear-gradient(160deg, #0a0f1e 0%, #111a33 55%, #0d1530 100%)',
      }}
    />
  );
};
