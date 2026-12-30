import React from 'react';
import {textGradient} from '../../styles/gradient';
import {cssGradient} from '../../styles/gradient';

type TikTokSafeAreaProps = {
  /** Show the zone labels. Default true. */
  showLabels?: boolean;
};

const zone: React.CSSProperties = {
  position: 'absolute',
  background: cssGradient('rgba(217, 42, 43, 0.18)'),
  border: '3px dashed rgba(217, 42, 43, 0.85)',
  boxSizing: 'border-box',
  pointerEvents: 'none',
};

const label: React.CSSProperties = {
  position: 'absolute',
  left: 12,
  top: 8,
  fontFamily: 'sans-serif',
  fontSize: 30,
  fontWeight: 700,
  ...textGradient('#d92a2b'),
  pointerEvents: 'none',
};

/**
 * TikTok UI safe-area overlay for still and contact-sheet checks only.
 * Shows the top search area, the right action rail, and the bottom caption
 * zone on a 1080x1920 frame. Do not ship it in a production render: add it
 * temporarily, check the stills, then remove it.
 */
export const TikTokSafeArea: React.FC<TikTokSafeAreaProps> = ({showLabels = true}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      zIndex: 999,
    }}
  >
    <div style={{...zone, left: 0, right: 0, top: 0, height: 180}}>
      {showLabels ? <span style={label}>top UI</span> : null}
    </div>
    <div style={{...zone, right: 0, top: 900, width: 180, height: 700}}>
      {showLabels ? <span style={label}>rail</span> : null}
    </div>
    <div style={{...zone, left: 0, right: 0, bottom: 0, height: 360}}>
      {showLabels ? <span style={label}>caption zone</span> : null}
    </div>
  </div>
);

export default TikTokSafeArea;
