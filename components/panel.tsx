// The dark panel style shared by the HUD, the Menu and the tab bar, from the approved "select a file" reference
// (prototype/top-down-room VERDICT.md): navy panels, a cream double border, orange labels and an orange arrow cursor
// on the current item. The border and its focus colour live in app/globals.css (.ui-panel, .ui-card).

export const UI = {
  navy: '#14162e',
  navyDeep: '#0b0d22',
  cream: '#f3ead2',
  orange: '#f08a2c',
  muted: '#9a98b0',
  track: '#3a3a52',
};

/**
 * The orange pixel arrow that marks the current item. `current` tags it as the cursor for the current tab or TIME
 * (`data-cursor`), and `nudge` makes it step side to side.
 */
export function Arrow({ size = 10, current, nudge, className = '' }: { size?: number; current?: boolean; nudge?: boolean; className?: string }) {
  return (
    <svg
      width={size * 0.7}
      height={size}
      viewBox="0 0 7 10"
      shapeRendering="crispEdges"
      className={`shrink-0 ${nudge ? 'anim-cursor' : ''} ${className}`}
      data-cursor={current ? '' : undefined}
      aria-hidden
    >
      <path d="M0 0h2v1h2v1h2v2h1v2h-1v2h-2v1h-2v1h-2z" fill={UI.orange} />
    </svg>
  );
}
