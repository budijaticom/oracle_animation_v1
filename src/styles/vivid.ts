/** Vivid style: saturated scene-coloured backgrounds, flat characters, white cards. */
export const vivid = {
  ink: '#161433',
  white: '#ffffff',
  yellow: '#ffd166',
  mint: '#6ef3d6',
  pink: '#ff8cc6',
  red: '#d6284b',
  blue: '#4a7dff',
  green: '#2fbf86',
  orange: '#ff8a4c',
  violet: '#8b5cf6',
  cyan: '#35e0ff',
  /** One background per place or mood: [top, bottom]. */
  sky: {
    night: ['#1d1b52', '#4b2f87'],
    alarm: ['#5a1734', '#1c0f33'],
    tech: ['#0a0f2e', '#1d2a6e'],
    stage: ['#0f6b78', '#27307a'],
    danger: ['#3a0d2e', '#170b30'],
    call: ['#142a5c', '#3b1d63'],
    safe: ['#0d5b63', '#14224f'],
    finale: ['#2a1f66', '#8a3f8f'],
  },
} as const;
