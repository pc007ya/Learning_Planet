// Both language planets use the same map-panel styles as the mathematics mission view.
// The curriculum, progress, routing and WebGL world remain owned by the subject.
const MATH_MISSION_STYLES = [
  './math-mission-map/style.css?v=20261115-walk-zoom-v1',
  './math-mission-map/planet-art-v2.css?v=20261108-expanded-layout-v1',
];

export function installMathMissionStyles(doc) {
  for (const path of MATH_MISSION_STYLES) {
    const href = new URL(path, import.meta.url).href;
    if ([...doc.querySelectorAll('link[rel="stylesheet"]')].some(link => link.href === href)) continue;
    const link = doc.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    doc.head.append(link);
  }
}
