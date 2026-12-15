import type { GrammarNote } from './types';
import { m } from './helpers';

/**
 * Notes de grammaire et de culture, courtes et ancrées dans une situation.
 * Les comparaisons (contrast) ne portent que sur des faits linguistiques établis
 * (ex. : népali et tibétain sont des langues à verbe final ; registres honorifiques).
 */
export const NOTES: GrammarNote[] = [
  {
    id: 'g.vous-tu',
    version: 1,
    title: { fr: '« Vous » ou « tu » ?', tr: m('« Vous » कि « tu »?', '« Vous » དང་« tu »།') },
    body: {
      fr: 'Avec une personne inconnue, un vendeur, un employeur : « vous » (poli). Avec un ami ou un enfant : « tu ». « Salut » est familier ; « Bonjour » convient partout.',
      ...m(
        'अपरिचित व्यक्ति, पसले वा रोजगारदातासँग « vous » (आदरार्थी) प्रयोग गर्नुहोस्। साथी वा बच्चासँग « tu »। « Salut » अनौपचारिक हो; « Bonjour » जहाँ पनि मिल्छ।',
        'ངོ་མི་ཤེས་པའི་མི་དང་། ཚོང་པ། ལས་བདག་བཅས་ལ་« vous » (ཞེ་ས།) བེད་སྤྱོད་གནང་། གྲོགས་པོ་དང་ཕྲུ་གུ་ལ་« tu »། « Salut » ནི་ཕལ་སྐད་ཡིན། « Bonjour » ས་ཆ་གང་སར་འགྲིག',
      ),
    },
    contrast: m(
      'नेपालीमा पनि आदरका तहहरू छन् (तपाईं / तिमी / तँ)। फ्रान्सेलीमा दुईवटा मात्र छन्: « vous » ≈ तपाईं, « tu » ≈ तिमी।',
      'བོད་སྐད་ལ་ཞེ་ས་དང་ཕལ་སྐད་ཡོད། ཕ་རཱན་སིའི་སྐད་ལ་« vous » ནི་ཞེ་ས་ལྟ་བུ་དང་། « tu » ནི་ཕལ་སྐད་ལྟ་བུ་ཡིན།',
    ),
    examples: [
      { fr: 'Bonjour madame, vous allez bien ?', tr: m('नमस्ते म्याडम, तपाईंलाई सन्चै छ?', 'ཨ་ཅག་ལགས། བཀྲ་ཤིས་བདེ་ལེགས། སྐུ་གཟུགས་བདེ་པོ་ཡིན་པས།') },
      { fr: 'Salut Sarah, tu vas bien ?', tr: m('हाई सारा, तिमीलाई सन्चै छ?', 'སཱ་ར། བཀྲ་ཤིས་བདེ་ལེགས། ཁྱོད་བདེ་པོ་ཡིན་པས།') },
    ],
  },
  {
    id: 'g.ask-repeat',
    version: 1,
    title: { fr: 'Ne pas comprendre, c’est normal', tr: m('नबुझ्नु सामान्य हो', 'གོ་མ་བྱུང་ན་རྒྱུན་ལྡན་ཡིན།') },
    body: {
      fr: 'Les Français parlent vite. Vous avez le droit de dire : « Pardon ? », « Je ne comprends pas », « Vous pouvez répéter, s’il vous plaît ? », « Plus lentement, s’il vous plaît. » C’est poli et très utile.',
      ...m(
        'फ्रान्सेलीहरू छिटो बोल्छन्। तपाईं भन्न सक्नुहुन्छ: « Pardon ? », « Je ne comprends pas », « Vous pouvez répéter, s’il vous plaît ? », « Plus lentement, s’il vous plaît. » यो विनम्र र धेरै उपयोगी छ।',
        'ཕ་རཱན་སིའི་མི་རྣམས་མགྱོགས་པོ་སྐད་ཆ་ཤོད། ཁྱེད་རང་གིས་« Pardon ? »、« Je ne comprends pas »、« Vous pouvez répéter, s’il vous plaît ? »、« Plus lentement, s’il vous plaît. » ཞེས་ཞུ་ཆོག ཡ་རབས་ཡིན་ལ་ཕན་ཐོགས་ཆེ།',
      ),
    },
    examples: [{ fr: 'Pardon ? Je ne comprends pas.', tr: m('माफ गर्नुहोस्? मैले बुझिनँ।', 'དགོངས་དག ངས་ཧ་མ་གོ།') }],
  },
  {
    id: 'g.present-myself',
    version: 1,
    title: { fr: 'Se présenter : trois phrases clés', tr: m('आफ्नो परिचय: तीन मुख्य वाक्य', 'རང་ངོ་སྤྲོད། ཚིག་གྲུབ་གལ་ཆེན་གསུམ།') },
    body: {
      fr: '« Je m’appelle + prénom. » — « Je viens de/du/d’ + pays. » — « J’ai + nombre + ans. » Attention : en français, on dit « j’ai 30 ans » (avec le verbe avoir), pas « je suis 30 ans ».',
      ...m(
        '« Je m’appelle + नाम » — « Je viens de/du/d’ + देश » — « J’ai + सङ्ख्या + ans »। ध्यान दिनुहोस्: फ्रान्सेलीमा उमेर भन्दा « avoir » (हुनु/पास हुनु) क्रिया प्रयोग हुन्छ: « j’ai 30 ans » (शाब्दिक: मसँग ३० वर्ष छ)।',
        '« Je m’appelle + མིང་། » — « Je viens de/du/d’ + ལུང་པ། » — « J’ai + གྲངས་ཀ་ + ans »། དོ་སྣང་གནང་། ཕ་རཱན་སིའི་སྐད་ལ་ལོ་ཚད་བཤད་སྐབས་« avoir » (ཡོད་པ།) བྱ་ཚིག་བེད་སྤྱོད་བྱེད། « j’ai 30 ans » (ཚིག་དོན། ང་ལ་ལོ་༣༠ ཡོད།)',
      ),
    },
    contrast: m(
      'नेपालीमा क्रिया वाक्यको अन्त्यमा आउँछ (म तीस वर्षको हुँ)। फ्रान्सेलीमा क्रिया कर्ताको लगत्तै आउँछ: Je (म) + suis/ai (क्रिया) + …',
      'བོད་སྐད་ལ་བྱ་ཚིག་ཚིག་གྲུབ་ཀྱི་མཇུག་ལ་ཡོང་། ཕ་རཱན་སིའི་སྐད་ལ་བྱ་ཚིག་བྱེད་པ་པོའི་རྗེས་སུ་ཐད་ཀར་ཡོང་། Je (ང་) + ai (བྱ་ཚིག) + …',
    ),
    examples: [
      { fr: 'Je m’appelle Pema. Je viens du Népal. J’ai trente ans.', tr: m('मेरो नाम पेमा हो। म नेपालबाट आएको हुँ। म तीस वर्षको हुँ।', 'ངའི་མིང་ལ་པདྨ་ཟེར། ང་བལ་ཡུལ་ནས་ཡིན། ངའི་ལོ་སུམ་ཅུ་ཡིན།') },
    ],
  },
  {
    id: 'g.un-une',
    version: 1,
    title: { fr: '« Un » ou « une » ?', tr: m('« Un » कि « une »?', '« Un » དང་« une »།') },
    body: {
      fr: 'En français, chaque nom est masculin ou féminin. « un croissant » (masculin), « une baguette » (féminin). Il n’y a pas de règle simple : apprenez le mot avec son article.',
      ...m(
        'फ्रान्सेलीमा हरेक नाम पुलिङ्ग वा स्त्रीलिङ्ग हुन्छ: « un croissant » (पुलिङ्ग), « une baguette » (स्त्रीलिङ्ग)। सजिलो नियम छैन: शब्दलाई सधैँ उसको उपपद (article) सँगै सिक्नुहोस्।',
        'ཕ་རཱན་སིའི་སྐད་ལ་མིང་ཚིག་རེ་རེ་ཕོ་རྟགས་སམ་མོ་རྟགས་ཡིན། « un croissant » (ཕོ་རྟགས།)、« une baguette » (མོ་རྟགས།)། སྒྲིག་གཞི་སླ་པོ་མེད་པས་མིང་ཚིག་དེ་« un/une » དང་མཉམ་དུ་སློབ་རོགས།',
      ),
    },
    contrast: m(
      'नेपालीमा फ्रान्सेली « un / une » जस्तो उपपद हुँदैन। « एउटा » ले अलि मिल्दोजुल्दो काम गर्छ।',
      'བོད་སྐད་ལ་ཡུལ་ཚིག་རྗེས་སུ་« ཞིག » སྦྱར་ནས་གཅིག་གི་དོན་སྟོན། ཕ་རཱན་སིའི་སྐད་ལ་« un/une » མིང་ཚིག་གི་སྔོན་དུ་འཇོག',
    ),
    examples: [
      { fr: 'un croissant, une baguette', tr: m('एउटा क्रोसाँ, एउटा बगेट', 'བག་ལེབ་ཟླ་དབྱིབས་ཞིག བག་ལེབ་རིང་པོ་ཞིག') },
    ],
  },
  {
    id: 'g.shop-politeness',
    version: 1,
    title: { fr: 'Dans un commerce : la politesse d’abord', tr: m('पसलमा: पहिले शिष्टता', 'ཚོང་ཁང་དུ། ཐོག་མར་ཡ་རབས།') },
    body: {
      fr: 'En France, on dit toujours « Bonjour » avant de demander quelque chose. Puis « Je voudrais… » (plus poli que « je veux… ») et « s’il vous plaît ». À la fin : « Merci, au revoir, bonne journée ! »',
      ...m(
        'फ्रान्समा केही माग्नुअघि सधैँ « Bonjour » भनिन्छ। त्यसपछि « Je voudrais… » (« je veux… » भन्दा विनम्र) र « s’il vous plaît »। अन्त्यमा: « Merci, au revoir, bonne journée ! »',
        'ཕ་རཱན་སི་ལ་ཅ་ལག་ཅི་ཞིག་ཞུ་བའི་སྔོན་ལ་རྟག་ཏུ་« Bonjour » ཟེར། དེ་རྗེས་« Je voudrais… » (« je veux… » ལས་ཡ་རབས་ཆེ།) དང་« s’il vous plaît »། མཇུག་ཏུ། « Merci, au revoir, bonne journée ! »',
      ),
    },
    examples: [{ fr: 'Bonjour ! Je voudrais un croissant, s’il vous plaît.', tr: m('नमस्ते! मलाई एउटा क्रोसाँ चाहियो, कृपया।', 'བཀྲ་ཤིས་བདེ་ལེགས། ངར་བག་ལེབ་ཟླ་དབྱིབས་ཞིག་དགོས། ཐུགས་རྗེ་གཟིགས།') }],
  },
  {
    id: 'g.prices',
    version: 1,
    title: { fr: 'Lire et entendre un prix', tr: m('मूल्य पढ्ने र सुन्ने', 'གོང་ཚད་ཀློག་པ་དང་ཉན་པ།') },
    body: {
      fr: 'On écrit « 1,20 € » (avec une virgule) et on dit « un euro vingt ». 1 euro = 100 centimes. « Ça fait deux euros trente » = 2,30 €.',
      ...m(
        '« 1,20 € » (अल्पविरामसहित) लेखिन्छ र « un euro vingt » भनिन्छ। १ युरो = १०० सेन्टिम। « Ça fait deux euros trente » = २,३० €।',
        '« 1,20 € » (ཚེག་ལྟར་« , » དང་མཉམ་དུ།) འབྲི་ཞིང་« un euro vingt » ཟེར། ཡུ་རོ་ ༡ = སེན་ཊིམ་ ༡༠༠། « Ça fait deux euros trente » = ༢,༣༠ €།',
      ),
    },
    examples: [{ fr: 'Ça fait un euro vingt.', tr: m('जम्मा एक युरो बीस सेन्टिम भयो।', 'བསྡོམས་ཡུ་རོ་གཅིག་དང་སེན་ཊིམ་ཉི་ཤུ་རེད།') }],
  },
];

export const NOTES_BY_ID: ReadonlyMap<string, GrammarNote> = new Map(NOTES.map((n) => [n.id, n]));
