import {useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../../theme';
import {activeWordIndex, type NarrationWord} from '../../audio/types';
import {textGradient, type ShadeMode} from '../../styles/gradient';
import {cssGradient} from '../../styles/gradient';

type KaraokeCaptionProps = {
  /** Word timings from narration.json (seconds). */
  words: NarrationWord[];
  /** Max words per caption line. Default 4. */
  wordsPerLine?: number;
  /** Distance from the bottom edge in px. Default 380 (above TikTok UI). */
  bottom?: number;
  /** Font size in px. Default 64. */
  textSize?: number;
  /** Color of the currently spoken word. Default theme.colors.accent. */
  highlightColor?: string;
  /** Color of the not-yet-spoken words. Default '#ffffff'. */
  baseColor?: string;
  /** CSS text-shadow for captions. Default dark halo for video backgrounds. */
  textShadow?: string;
  /**
   * Shift every time by this many seconds. Use when the narration audio is
   * placed inside a <Sequence> that starts later than the composition.
   */
  offsetSeconds?: number;
  /** Opacity of not-yet-spoken words. Default 0.55. */
  inactiveOpacity?: number;
  /**
   * Draw a solid backing block behind the words (caption strip). Pass a
   * color string. Useful when the caption sits over busy footage instead of
   * relying on a text shadow.
   */
  scrim?: string;
  /** Hide the whole caption block. */
  hidden?: boolean;
  /**
   * Keep captions clear of the TikTok right action rail by using asymmetric
   * padding and a narrower line width. Default true. Pass false for the
   * original centred layout (for example a landscape export).
   */
  tiktokSafe?: boolean;
  /** Gradient words and scrim by default; 'flat' restores solid colour. */
  shade?: ShadeMode;
};

type Group = {start: number; end: number; items: {word: NarrationWord; index: number}[]};

const ENDS_SENTENCE = /[.!?…]$/;

const buildGroups = (words: NarrationWord[], wordsPerLine: number): Group[] => {
  const groups: Group[] = [];
  let cur: {word: NarrationWord; index: number}[] = [];
  words.forEach((word, index) => {
    cur.push({word, index});
    const endsSentence = ENDS_SENTENCE.test(word.w.trim());
    if (endsSentence || cur.length >= wordsPerLine) {
      groups.push({start: cur[0].word.t0, end: cur[cur.length - 1].word.t1, items: cur});
      cur = [];
    }
  });
  if (cur.length) {
    groups.push({start: cur[0].word.t0, end: cur[cur.length - 1].word.t1, items: cur});
  }
  // Each line stays up until the next line starts (no flicker between lines).
  return groups.map((g, i) => ({
    ...g,
    end: i < groups.length - 1 ? groups[i + 1].start : g.end + 0.45,
  }));
};

const displayWord = (w: string) => w.replace(/[.,!?;:]+$/u, '');

/**
 * Word-synced (karaoke) captions. Reads `words` from narration.json and
 * highlights the word being spoken. Place once at composition root — it does
 * not fade with scene transitions.
 */
export const KaraokeCaption: React.FC<KaraokeCaptionProps> = ({
  words,
  wordsPerLine = 4,
  bottom = 380,
  textSize = 64,
  highlightColor = theme.colors.accent,
  baseColor = '#ffffff',
  textShadow = '0 4px 18px rgba(0,0,0,0.65)',
  offsetSeconds = 0,
  inactiveOpacity = 0.55,
  scrim,
  hidden = false,
  tiktokSafe = true,
  shade = 'gradient',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps - offsetSeconds;

  if (hidden || words.length === 0) return null;

  const groups = buildGroups(words, wordsPerLine);
  const active = activeWordIndex(words, t);
  if (active < 0) return null;

  const group = groups.find((g) => active >= g.items[0].index && active <= g.items[g.items.length - 1].index);
  if (!group) return null;

  const localT = t - group.start;
  const visibility =
    localT < 0 ? 0 : Math.min(1, localT / 0.12) * Math.min(1, Math.max(0, (group.end - t) / 0.12));

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom,
        display: 'flex',
        justifyContent: 'center',
        paddingLeft: tiktokSafe ? 48 : 60,
        paddingRight: tiktokSafe ? 168 : 60,
        pointerEvents: 'none',
        opacity: visibility,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: textSize * 0.28,
          rowGap: 4,
          maxWidth: tiktokSafe ? 820 : 980,
          background: cssGradient(scrim ?? 'transparent', 'strong', 160, shade),
          fontFamily: theme.fonts.sans,
          fontSize: textSize,
          fontWeight: 900,
          letterSpacing: '-0.02em',
          lineHeight: 1.08,
          textAlign: 'center',
          textTransform: 'uppercase',
          padding: scrim ? `10px ${textSize * 0.5}px 6px` : 0,
        }}
      >
        {group.items.map(({word, index}) => {
          const isActive = index === active;
          return (
            <span
              key={index}
              style={{
                ...(shade === 'flat'
                  ? {color: isActive ? highlightColor : baseColor}
                  : textGradient(isActive ? highlightColor : baseColor, isActive ? 'normal' : 'soft')),
                opacity: isActive ? 1 : inactiveOpacity,
                display: 'inline-block',
                // Gradient text is transparent, so the halo must be a
                // drop-shadow filter; text-shadow would show through.
                filter: scrim || shade === 'flat' ? undefined : `drop-shadow(${textShadow})`,
                textShadow: scrim ? 'none' : shade === 'flat' ? textShadow : 'none',
              }}
            >
              {displayWord(word.w)}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export default KaraokeCaption;
