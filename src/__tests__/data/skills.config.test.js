/**
 * @file skills.config.test.js
 * @module src/__tests__/data/skills.config
 * @testing data/skills.config.js
 * @description Contract for the skill groups: group ids and the labels
 * within a group are unique (Skills uses them as React keys), and every
 * group's title and description key resolves in both locales.
 *
 * A missing locale key would render the raw key on the live site, and a
 * duplicate label only logs a React warning; this test turns both into CI
 * failures. Out of scope: how many groups or labels there are (data, not a
 * contract).
 */
import skillGroups from '../../data/skills.config';
import en from '../../i18n/locales/en.json';
import de from '../../i18n/locales/de.json';

const resolve = (bundle, dottedKey) =>
  dottedKey.split('.').reduce((node, part) => node?.[part], bundle);

describe('skills.config', () => {
  it('should use a unique id for every group when the groups are rendered', () => {
    const ids = skillGroups.map(({ id }) => id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(skillGroups.map((group) => [group.id, group]))(
    'should hold unique labels when group %s is rendered',
    (_id, group) => {
      expect(group.items.length).toBeGreaterThan(0);
      expect(new Set(group.items).size).toBe(group.items.length);
    },
  );

  it.each([
    ['en', en],
    ['de', de],
  ])('should resolve every group title and description when the language is %s', (_lng, bundle) => {
    skillGroups.forEach(({ titleKey, descKey }) => {
      expect(typeof resolve(bundle, titleKey)).toBe('string');
      expect(typeof resolve(bundle, descKey)).toBe('string');
    });
  });
});
