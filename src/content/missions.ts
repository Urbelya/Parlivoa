import type { Mission } from './types';
import { m, mf } from './helpers';

/** « Mes premières victoires » — missions facultatives dans la vie réelle (auto-évaluées). */
export const MISSIONS: Mission[] = [
  {
    id: 'mi.bonjour',
    title: { fr: 'Dire bonjour en français à quelqu’un', tr: m('कसैलाई फ्रान्सेलीमा नमस्ते भन्नुहोस्', 'མི་ཞིག་ལ་ཕ་རཱན་སིའི་སྐད་ཀྱིས་བཀྲ་ཤིས་བདེ་ལེགས་ཞུ།') },
    prepLessonIds: ['l.c1.01'],
    phrases: ['v.bonjour', 'v.merci', 'v.au-revoir', 'v.bonne-journee'],
    virtualAlternative: mf('Pas possible aujourd’hui ? Saluez Camille dans la scène de la boulangerie.', 'आज सम्भव छैन? बेकरीको दृश्यमा कामिललाई अभिवादन गर्नुहोस्।', 'དེ་རིང་མི་ཐུབ་བམ། བག་ལེབ་ཚོང་ཁང་གི་བྱ་སྣང་ནང་ཀ་མི་ལ་འཚམས་འདྲི་ཞུ།'),
  },
  {
    id: 'mi.bread',
    title: { fr: 'Acheter du pain dans une boulangerie', tr: m('बेकरीमा पाउरोटी किन्नुहोस्', 'བག་ལེབ་ཚོང་ཁང་དུ་བག་ལེབ་ཉོ།') },
    prepLessonIds: ['l.c1.03'],
    prepSceneId: 'sc.bakery.1',
    phrases: ['v.bonjour', 'v.je-voudrais', 'v.baguette', 'v.svp', 'v.c-est-tout', 'v.merci'],
    virtualAlternative: mf('Pas de boulangerie près de chez vous ? Rejouez la variante « Le lendemain ».', 'नजिक बेकरी छैन? « भोलिपल्ट » दृश्य फेरि खेल्नुहोस्।', 'ཉེ་འཁོར་དུ་བག་ལེབ་ཚོང་ཁང་མེད་དམ། « ཕྱི་ཉིན། » བྱ་སྣང་བསྐྱར་དུ་རྩེད།'),
  },
  {
    id: 'mi.introduce',
    title: { fr: 'Me présenter à une nouvelle personne', tr: m('नयाँ व्यक्तिलाई आफ्नो परिचय दिनुहोस्', 'མི་གསར་པ་ཞིག་ལ་རང་ངོ་སྤྲོད།') },
    prepLessonIds: ['l.c1.02'],
    phrases: ['v.je-m-appelle', 'v.je-viens-de', 'v.enchante', 'v.comment-vous-appelez-vous'],
    virtualAlternative: mf('Entraînez-vous à voix haute dans le module Prononciation.', 'उच्चारण खण्डमा ठूलो स्वरमा अभ्यास गर्नुहोस्।', 'སྒྲ་གདངས་ཀྱི་ནང་སྐད་ཆེན་པོས་སྦྱོང་བརྡར་གནང་།'),
  },
];
