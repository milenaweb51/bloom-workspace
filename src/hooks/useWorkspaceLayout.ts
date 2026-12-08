import { useEffect, useState, useSyncExternalStore } from 'react';

export type Section = 'tasks' | 'herbarium';

const COMPACT_WIDTH = '(max-width: 1000px)';
export const sectionLinks: Record<Section, string> = { tasks: '#zadachi', herbarium: '#gerbarii' };

function isCompact() {
  return window.matchMedia(COMPACT_WIDTH).matches;
}

function subscribeToWidth(callback: () => void) {
  const query = window.matchMedia(COMPACT_WIDTH);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}

export function useCompactLayout() {
  return useSyncExternalStore(subscribeToWidth, isCompact);
}

function currentSection(): Section {
  return window.location.hash === sectionLinks.herbarium ? 'herbarium' : 'tasks';
}

export function useSection() {
  const [section, setSection] = useState(currentSection);
  useEffect(() => {
    function updateSection() {
      setSection(currentSection());
    }
    window.addEventListener('hashchange', updateSection);
    return () => window.removeEventListener('hashchange', updateSection);
  }, []);
  return section;
}

export function openSection(section: Section) {
  window.location.hash = sectionLinks[section];
}
