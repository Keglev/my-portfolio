/**
 * @file useActiveSection.js
 * @module components/Sidebar/useActiveSection
 * @summary Reports which navigation section is currently at the top of the scroll container.
 * @enterprise Drives the sidebar's active-link highlight and aria-current.
 * The page scrolls inside #scroll-container, never the window, so the
 * observer's root is that container. Sections are watched with an
 * IntersectionObserver instead of a scroll listener: the browser reports
 * crossings off the main thread and nothing runs per scroll frame.
 */
import { useEffect, useState } from 'react';

// The band at the top of the container that decides the active section:
// the upper fifth. A section counts as active while it reaches into it.
const ACTIVE_BAND_MARGIN = '0px 0px -80% 0px';

/**
 * Watches the given section ids inside a scroll container and returns the
 * id of the last one (in the given order) that reaches into the top band.
 *
 * @param {string[]} ids Section element ids, in page order; pass a stable
 *   array (a module constant), a new array per render rebuilds the observer.
 * @param {string} containerId Id of the element that scrolls.
 * @returns {string|null} The active section id, or null while none of the
 *   sections reaches the band (for example in the Hero above the first one).
 */
const useActiveSection = (ids, containerId) => {
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    const visible = new Set();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) visible.add(target.id);
          else visible.delete(target.id);
        });
        // The last match, not the first: after an anchor jump the section's
        // scroll-margin leaves a strip of the previous section in the band.
        setActiveId(ids.findLast((id) => visible.has(id)) ?? null);
      },
      { root: document.getElementById(containerId), rootMargin: ACTIVE_BAND_MARGIN }
    );

    // A missing section is skipped, because observe(null) throws: the menu
    // also renders on its own, without the page sections around it.
    ids
      .map((id) => document.getElementById(id))
      .filter(Boolean)
      .forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [ids, containerId]);

  return activeId;
};

export default useActiveSection;
