import { SavedBentangWork } from '../types/pejabat';
import {
  buildDeck1Sijil,
  buildDeck2Profil,
  buildDeck3Pitch,
  buildDeck4Eksekutif,
  buildDeck5Latihan,
} from './templatBentangDecksA';
import {
  buildDeck6Tesis,
  buildDeck7Strategi,
  buildDeck8Portfolio,
  buildDeck9Majlis,
  buildDeck10Keselamatan,
} from './templatBentangDecksB';

export function buildFullBentangTemplate(
  tmplId: string,
  title: string,
  description: string
): SavedBentangWork {
  const stamp = Date.now();
  const key = (tmplId || '').trim().toLowerCase();

  let deck: SavedBentangWork;
  switch (key) {
    case 'bentang-1':
      deck = buildDeck1Sijil(title, stamp);
      break;
    case 'bentang-2':
      deck = buildDeck2Profil(title, stamp);
      break;
    case 'bentang-3':
      deck = buildDeck3Pitch(title, stamp);
      break;
    case 'bentang-4':
      deck = buildDeck4Eksekutif(title, stamp);
      break;
    case 'bentang-5':
      deck = buildDeck5Latihan(title, stamp);
      break;
    case 'bentang-6':
      deck = buildDeck6Tesis(title, stamp);
      break;
    case 'bentang-7':
      deck = buildDeck7Strategi(title, stamp);
      break;
    case 'bentang-8':
      deck = buildDeck8Portfolio(title, stamp);
      break;
    case 'bentang-9':
      deck = buildDeck9Majlis(title, stamp);
      break;
    case 'bentang-10':
      deck = buildDeck10Keselamatan(title, stamp);
      break;
    default:
      deck = buildDeck2Profil(title, stamp);
      break;
  }

  return {
    ...deck,
    title: title || deck.title,
    updatedAt: description || deck.updatedAt,
  };
}
