/**
 * Faint contour lines, like a map, under a section. Styles and the tile live in
 * globals.css (.vy-topo) and public/patterns/topo.svg. Purely decorative.
 *
 * Put it first inside an element that is `relative isolate`: it sits at
 * z-index -1, under the content but over the page's paper.
 */
export function Topo({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`vy-topo ${className}`} />;
}
