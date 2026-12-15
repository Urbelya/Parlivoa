import type { VocabItem } from './types';
import { m } from './helpers';

const v = (x: Omit<VocabItem, 'version' | 'level' | 'kind'> & Partial<Pick<VocabItem, 'version' | 'level' | 'kind'>>): VocabItem => ({
  version: 1,
  level: 'preA1',
  kind: x.fr.includes(' ') ? 'expression' : 'word',
  ...x,
});

/** Lexique du chapitre 1. Qualité > quantité : chaque entrée est contextualisée. */
export const VOCAB: VocabItem[] = [
  // ---------- Leçon 1 : saluer et survivre ----------
  v({ id: 'v.bonjour', fr: 'Bonjour', pos: 'interj', register: 'neutral', image: 'sun', sayItLike: 'bon-jour', definitionFr: 'Pour saluer, le matin et l’après-midi.', tr: m('नमस्ते', 'བཀྲ་ཤིས་བདེ་ལེགས།', { boT: 'tashi delek' }), examples: [{ fr: 'Bonjour madame !', tr: m('नमस्ते, म्याडम!', 'ཨ་ཅག་ལགས། བཀྲ་ཤིས་བདེ་ལེགས།') }], tags: ['greeting'] }),
  v({ id: 'v.bonsoir', fr: 'Bonsoir', pos: 'interj', register: 'neutral', image: 'moon', definitionFr: 'Pour saluer, le soir.', tr: m('शुभ सन्ध्या (साँझको अभिवादन)', 'དགོང་མོ་བདེ་ལེགས།', { boT: 'gongmo delek' }), tags: ['greeting'] }),
  v({ id: 'v.salut', fr: 'Salut', pos: 'interj', register: 'informal', image: 'wave', definitionFr: 'Bonjour ou au revoir, avec les amis (familier).', tr: m('नमस्ते / हाई (साथीहरूसँग, अनौपचारिक)', 'བཀྲ་ཤིས་བདེ་ལེགས། (གྲོགས་པོ་ལ།)', { boNote: 'Pas d’équivalent familier unique ; à valider.' }), tags: ['greeting'] }),
  v({ id: 'v.au-revoir', fr: 'Au revoir', pos: 'interj', register: 'neutral', image: 'door', definitionFr: 'Pour partir poliment.', tr: m('फेरि भेटौँला', 'ག་ལེར་ཕེབས། / ག་ལེར་བཞུགས།', { boT: 'kale phep / kale shu', boNote: 'ཕེབས = à celui qui part, བཞུགས = à celui qui reste' }), tags: ['greeting'] }),
  v({ id: 'v.bonne-journee', fr: 'Bonne journée', pos: 'expr', register: 'neutral', image: 'sun', definitionFr: 'Souhait poli en partant, pendant la journée.', tr: m('तपाईंको दिन शुभ रहोस्', 'ཉིན་མོ་བདེ་ལེགས།', { boT: 'nyinmo delek' }), tags: ['greeting'] }),
  v({ id: 'v.merci', fr: 'Merci', pos: 'interj', register: 'neutral', image: 'heart', tr: m('धन्यवाद', 'ཐུགས་རྗེ་ཆེ།', { boT: 'thukje che' }), tags: ['politeness'] }),
  v({ id: 'v.merci-beaucoup', fr: 'Merci beaucoup', pos: 'expr', register: 'neutral', image: 'heart', tr: m('धेरै धेरै धन्यवाद', 'ཐུགས་རྗེ་ཧ་ཅང་ཆེ།'), tags: ['politeness'] }),
  v({ id: 'v.svp', fr: 's’il vous plaît', pos: 'expr', register: 'formal', image: 'please', definitionFr: 'Pour demander poliment (avec « vous »).', tr: m('कृपया', 'ཐུགས་རྗེ་གཟིགས།', { boT: 'thukje sik' }), synonyms: ['s’il te plaît (avec « tu »)'], tags: ['politeness'] }),
  v({ id: 'v.excusez-moi', fr: 'Excusez-moi', pos: 'expr', register: 'formal', image: 'raise-hand', definitionFr: 'Pour attirer l’attention ou s’excuser poliment.', tr: m('माफ गर्नुहोस्', 'དགོངས་དག', { boT: 'gong dak' }), tags: ['politeness', 'survival'] }),
  v({ id: 'v.pardon', fr: 'Pardon', pos: 'interj', register: 'neutral', image: 'raise-hand', definitionFr: 'Pour s’excuser, ou pour demander de répéter : « Pardon ? »', tr: m('माफ गर्नुहोस् / के भन्नुभयो?', 'དགོངས་དག'), tags: ['politeness', 'survival'] }),
  v({ id: 'v.oui', fr: 'Oui', pos: 'adv', image: 'yes', tr: m('हो / हजुर', 'ལགས། / ཡིན།', { boT: 'la / yin' }), tags: ['basics'] }),
  v({ id: 'v.non', fr: 'Non', pos: 'adv', image: 'no', tr: m('होइन', 'ལགས་མིན། / མིན།', { boT: 'la min' }), tags: ['basics'] }),
  v({ id: 'v.je-ne-comprends-pas', fr: 'Je ne comprends pas', pos: 'expr', image: 'question', tr: m('मैले बुझिनँ', 'ངས་ཧ་མ་གོ།', { boT: 'ngé ha ma go' }), tags: ['survival'] }),
  v({ id: 'v.repeter', fr: 'Vous pouvez répéter, s’il vous plaît ?', pos: 'expr', register: 'formal', image: 'repeat', tr: m('कृपया फेरि भन्नुहुन्छ?', 'ཡང་བསྐྱར་གསུང་རོགས་གནང་།', { boT: 'yang kyar sung rok nang' }), synonyms: ['Pardon ?', 'Vous pouvez répéter ?'], tags: ['survival'] }),
  v({ id: 'v.lentement', fr: 'Plus lentement, s’il vous plaît', pos: 'expr', register: 'formal', image: 'snail', tr: m('कृपया अलि बिस्तारै बोल्नुहोस्', 'ཀ་ལེ་ཀ་ལེ་གསུང་རོགས་གནང་།', { boT: 'kale kale sung rok nang' }), tags: ['survival'] }),
  v({ id: 'v.d-accord', fr: 'D’accord', pos: 'expr', image: 'yes', tr: m('हुन्छ / ठिक छ', 'ལགས་སོ། / འགྲིག', { boT: 'laso' }), tags: ['basics'] }),

  // ---------- Leçon 2 : se présenter ----------
  v({ id: 'v.je-m-appelle', fr: 'Je m’appelle…', pos: 'expr', image: 'badge', tr: m('मेरो नाम … हो', 'ངའི་མིང་ལ་ … ཟེར།', { boT: 'ngé ming la … ser' }), examples: [{ fr: 'Je m’appelle Momo.', tr: m('मेरो नाम मोमो हो।', 'ངའི་མིང་ལ་མོ་མོ་ཟེར།') }], tags: ['identity'] }),
  v({ id: 'v.comment-vous-appelez-vous', fr: 'Comment vous appelez-vous ?', pos: 'expr', register: 'formal', image: 'question', tr: m('तपाईंको नाम के हो?', 'ཁྱེད་རང་གི་མཚན་ལ་ག་རེ་ཞུ་གི་ཡོད།', { boT: 'khyerang gi tsen la kare shu gi yö' }), synonyms: ['Tu t’appelles comment ? (familier)'], tags: ['identity'] }),
  v({ id: 'v.je-suis', fr: 'Je suis…', pos: 'expr', image: 'badge', tr: m('म … हुँ', 'ང་ … ཡིན།', { boT: 'nga … yin' }), examples: [{ fr: 'Je suis cuisinier.', tr: m('म भान्से हुँ।', 'ང་མ་བྱན་ཡིན།') }], tags: ['identity'] }),
  v({ id: 'v.enchante', fr: 'Enchanté', pos: 'adj', image: 'handshake', definitionFr: '« Ravi de vous rencontrer ». Une femme écrit « Enchantée » (même prononciation).', tr: m('तपाईंलाई भेटेर खुसी लाग्यो', 'ཁྱེད་རང་མཇལ་བྱུང་བས་དགའ་པོ་བྱུང་།'), tags: ['identity', 'politeness'] }),
  v({ id: 'v.j-ai-ans', fr: 'J’ai … ans', pos: 'expr', image: 'cake', tr: m('म … वर्षको हुँ', 'ངའི་ལོ་ … ཡིན།', { boT: 'ngé lo … yin' }), examples: [{ fr: 'J’ai trente ans.', tr: m('म तीस वर्षको हुँ।', 'ངའི་ལོ་སུམ་ཅུ་ཡིན།') }], tags: ['identity', 'numbers'] }),
  v({ id: 'v.je-viens-de', fr: 'Je viens de…', pos: 'expr', image: 'globe', tr: m('म … बाट आएको हुँ', 'ང་ … ནས་ཡིན།', { boT: 'nga … né yin' }), examples: [{ fr: 'Je viens du Népal.', tr: m('म नेपालबाट आएको हुँ।', 'ང་བལ་ཡུལ་ནས་ཡིན།') }, { fr: 'Je viens d’Inde.', tr: m('म भारतबाट आएको हुँ।', 'ང་རྒྱ་གར་ནས་ཡིན།') }], tags: ['identity'] }),
  v({ id: 'v.nepal', fr: 'le Népal', pos: 'noun', gender: 'm', article: 'le', image: 'globe', tr: m('नेपाल', 'བལ་ཡུལ།', { boT: 'bal yul' }), tags: ['countries'] }),
  v({ id: 'v.inde', fr: 'l’Inde', pos: 'noun', gender: 'f', article: 'l’', image: 'globe', tr: m('भारत', 'རྒྱ་གར།', { boT: 'gyagar' }), tags: ['countries'] }),
  v({ id: 'v.tibet', fr: 'le Tibet', pos: 'noun', gender: 'm', article: 'le', image: 'globe', tr: m('तिब्बत', 'བོད།', { boT: 'bö' }), tags: ['countries'] }),
  v({ id: 'v.france', fr: 'la France', pos: 'noun', gender: 'f', article: 'la', image: 'globe', tr: m('फ्रान्स', 'ཕ་རཱན་སི།'), tags: ['countries'] }),
  // Nombres
  v({ id: 'v.n1', fr: 'un', pos: 'num', image: 'n1', tr: m('एक (१)', 'གཅིག (༡)', { neT: 'ek', boT: 'chik' }), tags: ['numbers'] }),
  v({ id: 'v.n2', fr: 'deux', pos: 'num', image: 'n2', tr: m('दुई (२)', 'གཉིས (༢)', { neT: 'dui', boT: 'nyi' }), tags: ['numbers'] }),
  v({ id: 'v.n3', fr: 'trois', pos: 'num', image: 'n3', tr: m('तीन (३)', 'གསུམ (༣)', { neT: 'tin', boT: 'sum' }), tags: ['numbers'] }),
  v({ id: 'v.n4', fr: 'quatre', pos: 'num', image: 'n4', tr: m('चार (४)', 'བཞི (༤)', { neT: 'char', boT: 'shi' }), tags: ['numbers'] }),
  v({ id: 'v.n5', fr: 'cinq', pos: 'num', image: 'n5', tr: m('पाँच (५)', 'ལྔ (༥)', { neT: 'pa͂ch', boT: 'nga' }), tags: ['numbers'] }),
  v({ id: 'v.n6', fr: 'six', pos: 'num', image: 'n6', tr: m('छ (६)', 'དྲུག (༦)', { neT: 'chha', boT: 'druk' }), tags: ['numbers'] }),
  v({ id: 'v.n7', fr: 'sept', pos: 'num', image: 'n7', sayItLike: 'sète (le p est muet)', tr: m('सात (७)', 'བདུན (༧)', { neT: 'sat', boT: 'dün' }), tags: ['numbers'] }),
  v({ id: 'v.n8', fr: 'huit', pos: 'num', image: 'n8', tr: m('आठ (८)', 'བརྒྱད (༨)', { neT: 'aṭh', boT: 'gyé' }), tags: ['numbers'] }),
  v({ id: 'v.n9', fr: 'neuf', pos: 'num', image: 'n9', tr: m('नौ (९)', 'དགུ (༩)', { neT: 'nau', boT: 'gu' }), tags: ['numbers'] }),
  v({ id: 'v.n10', fr: 'dix', pos: 'num', image: 'n10', sayItLike: 'disse', tr: m('दस (१०)', 'བཅུ (༡༠)', { neT: 'das', boT: 'chu' }), tags: ['numbers'] }),
  v({ id: 'v.n20', fr: 'vingt', pos: 'num', image: 'n20', sayItLike: 'vin (le g et le t sont muets)', tr: m('बीस (२०)', 'ཉི་ཤུ (༢༠)'), tags: ['numbers'] }),
  v({ id: 'v.n30', fr: 'trente', pos: 'num', image: 'n30', tr: m('तीस (३०)', 'སུམ་ཅུ (༣༠)'), tags: ['numbers'] }),
  v({ id: 'v.n40', fr: 'quarante', pos: 'num', image: 'n40', tr: m('चालीस (४०)', 'བཞི་བཅུ (༤༠)'), tags: ['numbers'] }),

  // ---------- Leçon 3 : à la boulangerie ----------
  v({ id: 'v.baguette', fr: 'une baguette', pos: 'noun', gender: 'f', article: 'une', plural: 'des baguettes', image: 'baguette', definitionFr: 'Un pain long et fin, très courant en France.', tr: m('बगेट (लामो फ्रान्सेली पाउरोटी)', 'ཕ་རཱན་སིའི་བག་ལེབ་རིང་པོ།'), tags: ['bakery', 'food'] }),
  v({ id: 'v.croissant', fr: 'un croissant', pos: 'noun', gender: 'm', article: 'un', plural: 'des croissants', image: 'croissant', tr: m('क्रोसाँ (अर्धचन्द्राकार पाउरोटी)', 'ཟླ་ཚེས་དབྱིབས་ཀྱི་བག་ལེབ།'), tags: ['bakery', 'food'] }),
  v({ id: 'v.pain-chocolat', fr: 'un pain au chocolat', pos: 'noun', gender: 'm', article: 'un', plural: 'des pains au chocolat', image: 'pain-chocolat', tr: m('चकलेट भएको पाउरोटी', 'ཅོ་ཀོ་ལེཊ་ཅན་གྱི་བག་ལེབ།'), tags: ['bakery', 'food'] }),
  v({ id: 'v.pain', fr: 'le pain', pos: 'noun', gender: 'm', article: 'le', image: 'bread', tr: m('पाउरोटी', 'བག་ལེབ།', { boT: 'paklep' }), tags: ['bakery', 'food'] }),
  v({ id: 'v.je-voudrais', fr: 'Je voudrais…', pos: 'expr', register: 'formal', image: 'please', definitionFr: 'Forme polie pour demander. Plus poli que « je veux ».', tr: m('मलाई … चाहियो', 'ངར་ … ཞིག་དགོས།', { boT: 'ngar … shik gö' }), examples: [{ fr: 'Je voudrais une baguette, s’il vous plaît.', tr: m('मलाई एउटा बगेट चाहियो, कृपया।', 'ངར་བག་ལེབ་རིང་པོ་ཞིག་དགོས། ཐུགས་རྗེ་གཟིགས།') }], tags: ['bakery', 'politeness'] }),
  v({ id: 'v.qu-est-ce-que-je-vous-sers', fr: 'Qu’est-ce que je vous sers ?', pos: 'expr', register: 'formal', image: 'question', definitionFr: 'Question du vendeur : « Que voulez-vous ? »', tr: m('तपाईंलाई के दिऊँ?', 'ཁྱེད་རང་ལ་ག་རེ་དགོས།', { boT: 'khyerang la kare gö' }), synonyms: ['Vous désirez ?', 'Je vous écoute.'], tags: ['bakery'] }),
  v({ id: 'v.ce-sera-tout', fr: 'Ce sera tout ?', pos: 'expr', register: 'formal', image: 'question', definitionFr: 'Le vendeur demande si vous voulez autre chose. Si vous avez fini : « Oui, c’est tout. »', tr: m('यति नै हो? (अरू केही चाहिन्छ?)', 'དེ་ཙམ་ཡིན་པས།', { boT: 'detsam yin pé' }), synonyms: ['Et avec ceci ?', 'Autre chose ?'], tags: ['bakery'] }),
  v({ id: 'v.c-est-tout', fr: 'C’est tout', pos: 'expr', image: 'yes', tr: m('यति नै हो', 'དེ་ཙམ་ཡིན།', { boT: 'detsam yin' }), tags: ['bakery'] }),
  v({ id: 'v.c-est-combien', fr: 'C’est combien ?', pos: 'expr', image: 'coins', tr: m('कति पर्छ?', 'གོང་ག་ཚོད་རེད།', { boT: 'gong katsö re' }), synonyms: ['Ça coûte combien ?', 'Combien je vous dois ?'], tags: ['bakery', 'money'] }),
  v({ id: 'v.ca-fait', fr: 'Ça fait…', pos: 'expr', image: 'coins', definitionFr: 'Pour annoncer le prix total : « Ça fait un euro vingt. »', tr: m('जम्मा … भयो', 'བསྡོམས་ … རེད།'), tags: ['bakery', 'money'] }),
  v({ id: 'v.euro', fr: 'un euro', pos: 'noun', gender: 'm', article: 'un', plural: 'des euros', image: 'coins', definitionFr: 'La monnaie de la France. 1 € = 100 centimes.', tr: m('युरो', 'ཡུ་རོ།'), tags: ['money'] }),
  v({ id: 'v.centimes', fr: 'des centimes', pos: 'noun', gender: 'm', article: 'des', image: 'coins', tr: m('सेन्टिम (युरोको सयौँ भाग)', 'སེན་ཊིམ། (ཡུ་རོ་གཅིག་གི་བརྒྱ་ཆ་གཅིག)'), tags: ['money'] }),
  v({ id: 'v.voila', fr: 'Voilà', pos: 'interj', image: 'give', definitionFr: 'Pour donner quelque chose : « Voilà votre baguette. »', tr: m('यो लिनुहोस्', 'འདི་གནང་།', { boT: 'di nang' }), tags: ['bakery'] }),

  // ---------- Leçon 4 : au café ----------
  v({ id: 'v.vous-desirez', fr: 'Vous désirez ?', pos: 'expr', register: 'formal', image: 'question', definitionFr: 'Question du serveur ou du vendeur : « Que voulez-vous ? »', tr: m('तपाईंलाई के चाहियो?', 'ཁྱེད་རང་ལ་ག་རེ་དགོས།'), synonyms: ['Qu’est-ce que je vous sers ?', 'Je vous écoute.'], tags: ['cafe'] }),
  v({ id: 'v.cafe', fr: 'un café', pos: 'noun', gender: 'm', article: 'un', plural: 'des cafés', image: 'coffee', definitionFr: 'En France, « un café » est un petit café noir (un expresso). C’est aussi le lieu où on le boit.', tr: m('कफी (सानो कप, कालो)', 'ཀ་ཧྥེ། (ཕོར་པ་ཆུང་ཆུང་། ནག་པོ།)'), tags: ['cafe', 'drinks'] }),
  v({ id: 'v.the', fr: 'un thé', pos: 'noun', gender: 'm', article: 'un', plural: 'des thés', image: 'tea', sayItLike: 'té', tr: m('चिया', 'ཇ།', { boT: 'ja' }), tags: ['cafe', 'drinks'] }),
  v({ id: 'v.chocolat-chaud', fr: 'un chocolat chaud', pos: 'noun', gender: 'm', article: 'un', image: 'hot-chocolate', tr: m('तातो चकलेट (पेय)', 'ཅོ་ཀོ་ལེཊ་ཚ་པོ། (བཏུང་བ།)'), tags: ['cafe', 'drinks'] }),
  v({ id: 'v.jus-orange', fr: 'un jus d’orange', pos: 'noun', gender: 'm', article: 'un', image: 'juice', tr: m('सुन्तलाको जुस', 'ཚ་ལུ་མའི་ཁུ་བ།'), tags: ['cafe', 'drinks'] }),
  v({ id: 'v.eau', fr: 'de l’eau', pos: 'noun', gender: 'f', article: 'de l’', image: 'water', definitionFr: 'On dit « de l’eau » : on ne compte pas l’eau. Une bouteille d’eau, un verre d’eau.', tr: m('पानी', 'ཆུ།', { neT: 'pāni', boT: 'chu' }), tags: ['cafe', 'drinks'] }),
  v({ id: 'v.je-prends', fr: 'Je prends…', pos: 'expr', image: 'please', definitionFr: 'Pour commander : « Je prends un thé, s’il vous plaît. » Courant et poli.', tr: m('म … लिन्छु', 'ངས་ … ལེན།'), examples: [{ fr: 'Je prends un café, s’il vous plaît.', tr: m('म एउटा कफी लिन्छु, कृपया।', 'ངས་ཀ་ཧྥེ་ཞིག་ལེན། ཐུགས་རྗེ་གཟིགས།') }], tags: ['cafe', 'politeness'] }),
  v({ id: 'v.sucre', fr: 'du sucre', pos: 'noun', gender: 'm', article: 'du', image: 'sugar', tr: m('चिनी', 'ཀ་ར།', { boT: 'kara' }), tags: ['cafe'] }),
  v({ id: 'v.avec', fr: 'avec', pos: 'prep', image: 'with', definitionFr: '« Un thé avec du sucre » : le thé + le sucre.', tr: m('सँग / सहित', 'མཉམ་དུ། / ཡོད་པ།'), tags: ['cafe'] }),
  v({ id: 'v.sans', fr: 'sans', pos: 'prep', image: 'without', definitionFr: '« Un café sans sucre » : pas de sucre. Après « sans », on ne dit pas « du ».', tr: m('बिना', 'མེད་པ།'), tags: ['cafe'] }),
  v({ id: 'v.sur-place', fr: 'sur place', pos: 'expr', image: 'table', definitionFr: 'Vous restez dans le café pour boire.', tr: m('यहीँ बसेर (पिउने)', 'འདི་རུ་བསྡད་ནས། (འཐུང་རྒྱུ།)'), tags: ['cafe'] }),
  v({ id: 'v.a-emporter', fr: 'à emporter', pos: 'expr', image: 'takeaway', definitionFr: 'Vous partez avec la boisson (gobelet en carton).', tr: m('लैजानका लागि', 'ཕྱིར་ཁྱེར་རྒྱུ།'), tags: ['cafe'] }),
  v({ id: 'v.addition', fr: 'L’addition, s’il vous plaît.', pos: 'expr', register: 'formal', image: 'bill', definitionFr: 'Pour demander à payer, au café ou au restaurant.', tr: m('बिल दिनुहोस्, कृपया।', 'རྩིས་ཤོག་གནང་རོགས།'), tags: ['cafe', 'money'] }),

  // ---------- Leçon 5 : à la gare ----------
  v({ id: 'v.ou-est', fr: 'Où est… ?', pos: 'expr', image: 'where', definitionFr: 'Pour demander l’endroit d’une chose : « Où est le quai ? ». Pour plusieurs choses : « Où sont… ? »', tr: m('… कहाँ छ?', '… ག་པར་ཡོད།'), examples: [{ fr: 'Excusez-moi, où est le quai numéro sept ?', tr: m('माफ गर्नुहोस्, प्लेटफर्म नम्बर सात कहाँ छ?', 'དགོངས་དག མེ་འཁོར་འབབ་སྟེགས་ཨང་བདུན་པ་ག་པར་ཡོད།') }], tags: ['station', 'directions'] }),
  v({ id: 'v.billet', fr: 'un billet', pos: 'noun', gender: 'm', article: 'un', plural: 'des billets', image: 'ticket', definitionFr: 'Un billet de train. Attention : « un billet », c’est aussi l’argent en papier (un billet de 10 €).', tr: m('टिकट', 'ཤོག་འཛིན།'), tags: ['station'] }),
  v({ id: 'v.train', fr: 'le train', pos: 'noun', gender: 'm', article: 'le', plural: 'les trains', image: 'train', tr: m('रेल', 'མེ་འཁོར།', { boT: 'mekhor' }), tags: ['station'] }),
  v({ id: 'v.quai', fr: 'le quai', pos: 'noun', gender: 'm', article: 'le', plural: 'les quais', image: 'platform', sayItLike: 'ké', definitionFr: 'L’endroit où on monte dans le train : « quai numéro sept ».', tr: m('प्लेटफर्म', 'མེ་འཁོར་འབབ་སྟེགས།'), tags: ['station'] }),
  v({ id: 'v.numero', fr: 'le numéro', pos: 'noun', gender: 'm', article: 'le', image: 'badge', tr: m('नम्बर', 'ཨང་གྲངས།'), tags: ['station', 'numbers'] }),
  v({ id: 'v.pour', fr: 'pour', pos: 'prep', image: 'one-way', definitionFr: 'Avant la ville où vous allez : « un billet pour Lyon ».', tr: m('… का लागि (जाने ठाउँ)', '… ལ། (འགྲོ་ས།)'), tags: ['station'] }),
  v({ id: 'v.aller-simple', fr: 'un aller simple', pos: 'noun', gender: 'm', article: 'un', image: 'one-way', definitionFr: 'Un billet pour aller, sans revenir.', tr: m('एकतर्फी टिकट (जाने मात्र)', 'ཕྱོགས་གཅིག་གི་ཤོག་འཛིན། (འགྲོ་རྒྱུ་ཁོ་ན།)'), tags: ['station'] }),
  v({ id: 'v.aller-retour', fr: 'un aller-retour', pos: 'noun', gender: 'm', article: 'un', image: 'return', definitionFr: 'Un billet pour aller et revenir.', tr: m('जाने-आउने टिकट', 'འགྲོ་ལོག་གི་ཤོག་འཛིན།'), tags: ['station'] }),
  v({ id: 'v.a-gauche', fr: 'à gauche', pos: 'expr', image: 'left', tr: m('देब्रे तिर', 'གཡོན་ཕྱོགས་སུ།'), tags: ['directions'] }),
  v({ id: 'v.a-droite', fr: 'à droite', pos: 'expr', image: 'right', tr: m('दाहिने तिर', 'གཡས་ཕྱོགས་སུ།'), tags: ['directions'] }),
  v({ id: 'v.tout-droit', fr: 'tout droit', pos: 'expr', image: 'straight', sayItLike: 'tou droi', tr: m('सिधा', 'ཐད་ཀར།'), tags: ['directions'] }),
  v({ id: 'v.toilettes', fr: 'les toilettes', pos: 'noun', gender: 'f', article: 'les', image: 'toilets', definitionFr: 'Toujours au pluriel : « Où sont les toilettes ? »', tr: m('शौचालय', 'གསང་སྤྱོད།'), tags: ['station', 'directions'] }),
  v({ id: 'v.a-quelle-heure', fr: 'À quelle heure ?', pos: 'expr', image: 'clock', definitionFr: 'Pour demander l’heure d’un départ : « Le train part à quelle heure ? » — « À dix heures. »', tr: m('कति बजे?', 'ཆུ་ཚོད་ག་ཚོད་ལ།'), tags: ['station', 'time'] }),
];

export const VOCAB_BY_ID: ReadonlyMap<string, VocabItem> = new Map(VOCAB.map((x) => [x.id, x]));
export function vocab(id: string): VocabItem {
  const x = VOCAB_BY_ID.get(id);
  if (!x) throw new Error(`Vocabulaire inconnu : ${id}`);
  return x;
}
