import { describe, expect, it } from 'vitest';
import { createInitialState } from '../state/initial';
import { eventTitle, THEME_IDS, THEMES, themeOf } from './themes';

describe('Themen', () => {
  it('alte Speicherstände ohne Thema bleiben Halloween', () => {
    expect(themeOf({}).id).toBe('halloween');
    expect(eventTitle({})).toBe('Spieleabend Halloween');
  });

  it('eigener Titel ersetzt den Thementitel, Leerzeichen zählen nicht', () => {
    expect(eventTitle({ theme: 'christmas', title: 'Omas Spieleabend' })).toBe('Omas Spieleabend');
    expect(eventTitle({ theme: 'christmas', title: '   ' })).toBe(THEMES.christmas.defaultTitle);
  });

  it('jedes Thema hat genug Team-Vorlagen für 8 Teams, ohne doppelte Namen', () => {
    for (const id of THEME_IDS) {
      const names = THEMES[id].teamPresets.map((t) => t.name);
      expect(names.length).toBeGreaterThanOrEqual(8);
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it('ein neuer Abend übernimmt die Teams des Themas', () => {
    const s = createInitialState('silvester');
    expect(s.theme).toBe('silvester');
    expect(s.teams[0].name).toBe(THEMES.silvester.teamPresets[0].name);
  });
});
