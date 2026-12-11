/**
 * @file App.jsx
 * @module App
 * @summary Root application component; composes the fixed sidebar with the
 * scrollable main content column.
 * @enterprise Single-page portfolio: no router, no pages/ layer -- each
 * section (Hero/About/Projects/Skills/Career/Education/Contact/Legal)
 * renders exactly once,
 * in the order the sidebar nav expects (SidebarMenu's NAV_ITEMS ids match
 * these section ids, its links are #id anchors). Projects comes before Skills so
 * recruiters see the live systems first. Wraps everything in ThemeProvider so
 * every descendant can read the active theme. "./i18n" is imported for its
 * side effect only (i18next init) and must run before any translated
 * component renders.
 */
import { useEffect } from 'react';
import './App.css';
import Projects from './components/Projects/Projects';
import About from './components/About/About';
import Sidebar from './components/Sidebar/Sidebar';
import Hero from './components/Hero/Hero';
import Skills from './components/Skills/Skills';
import Timeline from './components/Timeline/Timeline';
import Contact from './components/Contact/Contact';
import { ThemeProvider } from './context/ThemeContext';
import Legal from './components/Legal/Legal';
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Analytics } from "@vercel/analytics/react";
import "./i18n"; // must be imported before any translated component renders

/**
 * @returns {JSX.Element}
 */
function App() {
  // The browser tries to jump to a URL hash (#Impressum from the docs-site
  // footer) before React has rendered the target, so the jump is lost; repeat
  // it once after the first render, when every section exists.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <ThemeProvider>
      <SpeedInsights />
      <Analytics />
      <div className="container">
        <Sidebar />
        {/* id is the root SidebarMenu's active-section observer watches */}
        <div className="main-content" id="scroll-container">
          <div className="section" id="Hero"><Hero /></div>
          <div className="section" id="About"><About /></div>
          <div className="section" id="Projects"><Projects /></div>
          <div className="section" id="Skills"><Skills /></div>
          <div className="section" id="Career">
            <Timeline headingKey="careerSection.heading" itemsKey="careerSection.items" />
          </div>
          <div className="section" id="Education">
            <Timeline headingKey="educationSection.heading" itemsKey="educationSection.items" />
          </div>
          <div className="section" id="Contact"><Contact /></div>
          <div className="section" id="Legal"><Legal /></div>
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;
