/**
 * @file About.js
 * @module components/About/About
 * @summary About section: profile photo, four storytelling blocks, and a
 * condensed career/education strip.
 * @enterprise Storytelling blocks are the career-changer pitch, in a fixed
 * order (BLOCKS) matching aboutSection.<key> in the locale files. The photo
 * is a single bundled asset (src/assets), so Vite fingerprints it and a
 * missing file fails the build instead of the page. Renders CareerStrip as
 * its final section.
 */
import React from 'react';
import './About.css';
import profilePic from '../../assets/profile-pic.jpg';
import { useTranslation } from 'react-i18next';
import CareerStrip from './CareerStrip';

// Render order of the four storytelling blocks; keys map to aboutSection.<key> in the locales
const BLOCKS = ['block1', 'block2', 'block3', 'block4'];

// Intrinsic size of profile-pic.jpg; lets the browser reserve space before it loads
const PROFILE_WIDTH = 638;
const PROFILE_HEIGHT = 640;

/**
 * @returns {JSX.Element}
 */
const About = () => {
  const { t } = useTranslation();

  return (
    <div className="about-container">
      <div className="about-header">
        <img
          src={profilePic}
          alt="Carlos Keglevich portrait"
          width={PROFILE_WIDTH}
          height={PROFILE_HEIGHT}
        />
        <h2>{t('aboutSection.heading')}</h2>
      </div>
      <div className="about-blocks">
        {BLOCKS.map((key) => (
          <article className="about-block" key={key}>
            <h3>{t(`aboutSection.${key}.title`)}</h3>
            <p>{t(`aboutSection.${key}.text`)}</p>
          </article>
        ))}
      </div>
      <CareerStrip />
    </div>
  );
};

export default About;
