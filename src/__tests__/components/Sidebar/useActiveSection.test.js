/**
 * @file useActiveSection.test.js
 * @module src/__tests__/components/Sidebar/useActiveSection
 * @testing components/Sidebar/useActiveSection.js
 * @description Contract tests for the active-section hook: it observes the
 * given sections inside the scroll container, reports the last section in
 * page order that reaches into the top band, reports null when none does, skips
 * ids with no element, and disconnects on unmount.
 *
 * Out of scope: where the browser places the band (IntersectionObserver
 * geometry); jsdom has no observer, so a fake records the options and lets
 * each test deliver the crossings the browser would report.
 */
import { act, renderHook } from '@testing-library/react';
import useActiveSection from '../../../components/Sidebar/useActiveSection';

const IDS = ['About', 'Projects', 'Skills'];

let observer;
let container;
let sections;

class FakeIntersectionObserver {
  constructor(callback, options) {
    this.callback = callback;
    this.options = options;
    this.observed = [];
    this.disconnect = vi.fn();
    observer = this;
  }

  observe(element) {
    this.observed.push(element);
  }
}

// Delivers crossings the way the browser does: only the sections that changed.
function report(changes) {
  const entries = Object.entries(changes).map(([id, isIntersecting]) => ({
    target: sections[id],
    isIntersecting,
  }));
  act(() => observer.callback(entries));
}

describe('useActiveSection', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    container = document.createElement('div');
    container.id = 'scroll-container';
    sections = {};
    IDS.forEach((id) => {
      sections[id] = document.createElement('div');
      sections[id].id = id;
      container.appendChild(sections[id]);
    });
    document.body.appendChild(container);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.removeChild(container);
  });

  it('should observe every section inside the scroll container when the hook mounts', () => {
    renderHook(() => useActiveSection(IDS, 'scroll-container'));

    expect(observer.options.root).toBe(container);
    expect(observer.observed.map((el) => el.id)).toEqual(IDS);
  });

  it('should report no active section when the only section in the band leaves it', () => {
    // Starts from an active section: the initial null alone would prove nothing.
    const { result } = renderHook(() => useActiveSection(IDS, 'scroll-container'));
    report({ About: true });

    report({ About: false });

    expect(result.current).toBeNull();
  });

  it('should report the section that covers the band when one crosses into it', () => {
    const { result } = renderHook(() => useActiveSection(IDS, 'scroll-container'));

    report({ Projects: true });

    expect(result.current).toBe('Projects');
  });

  it('should report the later section when two sections share the band at a boundary', () => {
    // Reported in reverse page order, so the result follows page order, not arrival.
    const { result } = renderHook(() => useActiveSection(IDS, 'scroll-container'));

    report({ Projects: true });
    report({ About: true });

    expect(result.current).toBe('Projects');
  });

  it('should fall back to the earlier section when the later one leaves the band', () => {
    const { result } = renderHook(() => useActiveSection(IDS, 'scroll-container'));
    report({ About: true, Projects: true });

    report({ Projects: false });

    expect(result.current).toBe('About');
  });

  it('should skip an id with no element when the page lacks that section', () => {
    container.removeChild(sections.Skills);

    renderHook(() => useActiveSection(IDS, 'scroll-container'));

    expect(observer.observed.map((el) => el.id)).toEqual(['About', 'Projects']);
  });

  it('should stop observing when the component unmounts', () => {
    const { unmount } = renderHook(() => useActiveSection(IDS, 'scroll-container'));

    unmount();

    expect(observer.disconnect).toHaveBeenCalledTimes(1);
  });
});
