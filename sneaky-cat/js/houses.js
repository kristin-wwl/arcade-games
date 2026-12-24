// houses.js: the six houses in the neighborhood, in the order they unlock.
// To add a house: give it a floors() function (see levels.js or grandma.js) and it opens by itself.
import * as A from './art.js';
import { makeFloors } from './levels.js';
import { makeGrandmaFloors, GRANDMA_MESS, drawCuckooCard, yarn } from './grandma.js';

import { makeFarmFloors, FARM_MESS, drawSheepCard, bell } from './farm.js';
import { makeBeachFloors, BEACH_MESS, SURFER, drawWaveCard, shellTrophy } from './beach.js';
import { makeFancyFloors, FANCY_MESS, BUTLER, drawFancyCard, jewel } from './fancy.js';
import { makeTowerFloors, TOWER_MESS, LANDLORD, drawTowerCard, discoBall } from './tower.js';

export const HOUSES = [
  { id: 'family', name: 'Busy Family House', short: 'the busy family house', floors: makeFloors, mess: {}, scolder: {},
    trophy: (c, x, y, s) => A.vase(c, x, y, s), trophyName: 'the vase (what is left of it)' },
  { id: 'grandma', name: "Grandma's House", short: "Grandma's house", floors: makeGrandmaFloors, mess: GRANDMA_MESS, card: drawCuckooCard,
    scolder: { hair: '#ebe7f2', robe: '#f6bccb', belt: '#e79ab0', noMug: true, glasses: true },
    trophy: (c, x, y, s) => yarn(c, x, y, s * 1.1), trophyName: "Grandma's yarn ball" },
  { id: 'farm', name: 'Farmhouse', short: 'the farmhouse', floors: makeFarmFloors, mess: FARM_MESS, card: drawSheepCard,
    scolder: A.FARMER, trophy: (c, x, y, s) => bell(c, x, y, s * 1.2), trophyName: 'the dinner bell' },
  { id: 'beach', name: 'Beach House', short: 'the beach house', floors: makeBeachFloors, mess: BEACH_MESS, card: drawWaveCard,
    scolder: SURFER, trophy: (c, x, y, s) => shellTrophy(c, x, y, s), trophyName: 'the best seashell' },
  { id: 'fancy', name: 'Fancy House', short: 'the fancy house', floors: makeFancyFloors, mess: FANCY_MESS, card: drawFancyCard,
    scolder: BUTLER, trophy: (c, x, y, s) => jewel(c, x, y, s * 1.2), trophyName: 'the crown jewel' },
  { id: 'tower', name: 'Tiny Apartment Tower', short: 'the apartment tower', floors: makeTowerFloors, mess: TOWER_MESS, card: drawTowerCard,
    scolder: LANDLORD, trophy: (c, x, y, s) => discoBall(c, x, y - 34 * s, 30 * s), trophyName: 'the disco ball' },
];
