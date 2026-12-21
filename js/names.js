// Naming styles, one per culture. A people names the land nearest its homeland in its own style.
// To give a culture its own names: add a style here and set that people's `culture` to the style's key.
export const NAME_STYLES = {
  northern: { start: ['Skar', 'Hal', 'Vin', 'Brek', 'Ulf', 'Grim', 'Fros', 'Kolv', 'Rau', 'Sten', 'Yr', 'Ask', 'Hel', 'Var', 'Tjor', 'Eik'],
    mid: ['a', 'e', 'i', 'o'], end: ['heim', 'vald', 'mark', 'fjall', 'rik', 'dal', 'borg', 'strand', 'vik', 'holm', 'gard', 'sund'] },
  southern: { start: ['Am', 'Tes', 'Lyr', 'Cal', 'Sor', 'Mel', 'Ner', 'Ost', 'Pal', 'Ver', 'Cor', 'Bas', 'Ser', 'Thal', 'Az', 'Lev'],
    mid: ['a', 'i', 'e', 'o', 'ar', 'en'], end: ['ia', 'os', 'ara', 'ene', 'ion', 'ica', 'essa', 'era', 'um', 'eus', 'ora', 'ano'] },
  elvish: { start: ['Ael', 'Sil', 'Ith', 'Lor', 'Cael', 'Ny', 'Eir', 'Tha', 'Fen', 'Mir', 'El', 'Quel'],
    mid: ['a', 'e', 'i', 'ae', 'ia', 'ith'], end: ['andor', 'iel', 'wen', 'thas', 'orien', 'eth', 'alin', 'irith', 'aris', 'ion', 'ella', 'ador'] },
  dwarvish: { start: ['Kaz', 'Dur', 'Bar', 'Grun', 'Tor', 'Bal', 'Dvar', 'Kor', 'Brom', 'Thrak', 'Hurn', 'Bof'],
    mid: ['a', 'u', 'o', 'ag', 'im'], end: ['dun', 'grim', 'hold', 'bar', 'zek', 'rak', 'dum', 'gol', 'mund', 'thrum', 'drak', 'hun'] },
  orcish: { start: ['Gor', 'Ugr', 'Krag', 'Mog', 'Zar', 'Grak', 'Rukh', 'Snag', 'Thul', 'Vor', 'Ghaz', 'Lug'],
    mid: ['a', 'u', 'o', 'ug', 'ash'], end: ['nak', 'gash', 'mok', 'ruk', 'dush', 'gul', 'zog', 'thak', 'bur', 'grim', 'lok', 'mash'] },
};
const RACE_STYLE = { Elves: 'elvish', Drow: 'elvish', 'Shadar-kai': 'elvish', Dwarves: 'dwarvish', Gnomes: 'dwarvish', Goliaths: 'dwarvish', Orcs: 'orcish', Goblins: 'orcish', Gnolls: 'orcish' };

export const styleOf = (people) => (NAME_STYLES[people?.culture] ? people.culture : RACE_STYLE[people?.race] || 'northern');

// How each kind of place wears its name; {} is the generated word.
const FORMS = { continent: ['{}'], isle: ['{} Isle', 'Isle of {}'], sea: ['the {} Sea', 'the Sea of {}'], ocean: ['the {} Ocean'],
  range: ['the {} Mountains', 'the {} Peaks', 'the {} Range'], lake: ['Lake {}'], river: ['the {} River', 'the River {}'] };

// A fresh name in a style; `taken` keeps names unique across one world.
export function makeName(rng, style, kind, taken) {
  const s = NAME_STYLES[style] || NAME_STYLES.northern;
  let word;
  for (let t = 0; t < 12; t++) {
    word = rng.pick(s.start) + (rng.next() < 0.35 ? rng.pick(s.mid) : '') + rng.pick(s.end);
    if (!taken.has(word)) break;
  }
  taken.add(word);
  return rng.pick(FORMS[kind]).replace('{}', word);
}
