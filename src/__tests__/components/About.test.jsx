/**
 * @file About.test.jsx
 * @module src/__tests__/components/About
 * @testing components/About/About.jsx
 * @description Contract tests for the About section: the four
 * storytelling blocks and the profile image's bundled src and intrinsic
 * width/height.
 *
 * Out of scope: career and education, which are sections of their own
 * (Timeline.test.jsx).
 */
import { render, screen } from '@testing-library/react';
import About from '../../components/About/About';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => {
      const map = {
        'aboutSection.heading': 'About me',
        'aboutSection.block1.title': 'Block one title',
        'aboutSection.block1.text': 'Block one text',
        'aboutSection.block2.title': 'Block two title',
        'aboutSection.block2.text': 'Block two text',
        'aboutSection.block3.title': 'Block three title',
        'aboutSection.block3.text': 'Block three text',
        'aboutSection.block4.title': 'Block four title',
        'aboutSection.block4.text': 'Block four text',
      };
      return map[key] || key;
    },
  }),
}));

describe('About', () => {
  it('should render the heading and all four storytelling blocks when About mounts', () => {
    render(<About />);

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('About me');
    ['one', 'two', 'three', 'four'].forEach((n) => {
      expect(screen.getByText(`Block ${n} title`)).toBeInTheDocument();
      expect(screen.getByText(`Block ${n} text`)).toBeInTheDocument();
    });
  });

  it('should render the bundled profile photo with its intrinsic size when the section loads', () => {
    render(<About />);
    const img = screen.getByAltText('Carlos Keglevich portrait');

    expect(img.getAttribute('src')).toMatch(/profile-pic/);
    expect(img).toHaveAttribute('width', '638');
    expect(img).toHaveAttribute('height', '640');
  });
});
