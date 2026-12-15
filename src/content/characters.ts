import type { CharacterId, Text } from './types';
import { m } from './helpers';

/** Apparence d'un personnage humain — consommée par le rig SVG générique (src/art/characters/Person.tsx). */
export interface PersonLook {
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: 'bun' | 'short' | 'curly' | 'long' | 'bald' | 'braids' | 'bob';
  outfit: string;
  outfitShade: string;
  accent: string;
  beard?: boolean;
  glasses?: boolean;
  apron?: string;
  cap?: string;
  earrings?: boolean;
}

export interface CharacterProfile {
  id: Exclude<CharacterId, 'momo'>;
  name: string;
  role: Text;
  /** Réglages de voix synthétique (en attendant des enregistrements humains). */
  voice: { pitch: number; rate: number; prefer: 'female' | 'male' };
  look: PersonLook;
}

/** Personnages adultes récurrents, diversifiés, sans caricature. */
export const CHARACTERS: Record<CharacterProfile['id'], CharacterProfile> = {
  camille: {
    id: 'camille', name: 'Camille', role: { fr: 'Boulangère', tr: m('बेकरी पसले', 'བག་ལེབ་ཚོང་མ།') },
    voice: { pitch: 1.1, rate: 1, prefer: 'female' },
    look: { skin: '#8D5A3B', skinShade: '#74462C', hair: '#2A1A14', hairStyle: 'bun', outfit: '#0D9997', outfitShade: '#08706E', accent: '#FFF8EE', apron: '#FF9B42', earrings: true },
  },
  thomas: {
    id: 'thomas', name: 'Thomas', role: { fr: 'Collègue de travail', tr: m('सहकर्मी', 'ལས་རོགས།') },
    voice: { pitch: 0.9, rate: 1, prefer: 'male' },
    look: { skin: '#F1C6A5', skinShade: '#DCA883', hair: '#6B4226', hairStyle: 'short', outfit: '#2E4C78', outfitShade: '#1B3558', accent: '#FF9B42', beard: true, glasses: true },
  },
  sarah: {
    id: 'sarah', name: 'Sarah', role: { fr: 'Une amie', tr: m('साथी', 'གྲོགས་པོ།') },
    voice: { pitch: 1.15, rate: 1.05, prefer: 'female' },
    look: { skin: '#E8B48F', skinShade: '#CF9772', hair: '#1E1A1A', hairStyle: 'long', outfit: '#6B4E9B', outfitShade: '#553C7E', accent: '#F5C04A' },
  },
  alex: {
    id: 'alex', name: 'Alex', role: { fr: 'Employeur', tr: m('रोजगारदाता', 'ལས་བདག') },
    voice: { pitch: 0.85, rate: 0.95, prefer: 'male' },
    look: { skin: '#C68B62', skinShade: '#A9714C', hair: '#9AA0A6', hairStyle: 'short', outfit: '#10233F', outfitShade: '#0A1729', accent: '#FFF8EE' },
  },
  nora: {
    id: 'nora', name: 'Nora', role: { fr: 'Employée administrative', tr: m('प्रशासनिक कर्मचारी', 'འཛིན་སྐྱོང་ལས་བྱེད།') },
    voice: { pitch: 1.05, rate: 1, prefer: 'female' },
    look: { skin: '#5C3A28', skinShade: '#4A2E1F', hair: '#151010', hairStyle: 'braids', outfit: '#0D9997', outfitShade: '#08706E', accent: '#FFE3C7', glasses: true },
  },
  lea: {
    id: 'lea', name: 'Léa', role: { fr: 'Professionnelle de santé', tr: m('स्वास्थ्यकर्मी', 'འཕྲོད་བསྟེན་ལས་བྱེད།') },
    voice: { pitch: 1.1, rate: 0.95, prefer: 'female' },
    look: { skin: '#F6D2BC', skinShade: '#E2B79D', hair: '#B5532B', hairStyle: 'bob', outfit: '#9CCBE0', outfitShade: '#7AB2CC', accent: '#0D9997' },
  },
  daniel: {
    id: 'daniel', name: 'Daniel', role: { fr: 'Conducteur de bus', tr: m('बस चालक', 'རླངས་འཁོར་ཁ་ལོ་བ།') },
    voice: { pitch: 0.8, rate: 1, prefer: 'male' },
    look: { skin: '#A86B47', skinShade: '#8E5737', hair: '#2B2B2B', hairStyle: 'bald', outfit: '#1B3558', outfitShade: '#10233F', accent: '#F5C04A', beard: true, cap: '#10233F' },
  },
  karim: {
    id: 'karim', name: 'Karim', role: { fr: 'Serveur au café du parc', tr: m('पार्कको क्याफेमा वेटर', 'གླིང་ག་ཇ་ཁང་གི་ཞབས་ཞུ་བ།') },
    voice: { pitch: 0.95, rate: 1, prefer: 'male' },
    look: { skin: '#B07A55', skinShade: '#96643F', hair: '#1E1A1A', hairStyle: 'curly', outfit: '#FFF8EE', outfitShade: '#E7D3AE', accent: '#0D9997', apron: '#10233F', beard: true },
  },
  ines: {
    id: 'ines', name: 'Inès', role: { fr: 'Agente au guichet de la gare', tr: m('रेलवे स्टेसनको टिकट काउन्टर कर्मचारी', 'མེ་འཁོར་འབབ་ཚུགས་ཀྱི་ཤོག་འཛིན་ཚོང་མཁན།') },
    voice: { pitch: 1.08, rate: 1, prefer: 'female' },
    look: { skin: '#D9A37E', skinShade: '#C08965', hair: '#3B2418', hairStyle: 'long', outfit: '#2E4C78', outfitShade: '#1B3558', accent: '#FF9B42', glasses: true },
  },
};
