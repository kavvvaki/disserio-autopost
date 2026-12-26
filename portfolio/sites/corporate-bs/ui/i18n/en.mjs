// Texts of the 3.0 design: the first screen, the result of the translator, the calculator, the archive. {n}, {max}, {t} are filled in by the code.
export default {
  hero: {
    badge: 'Office survival kit', h1: 'We translate corporate into', accent: 'human', lead: 'We decode vague messages, show the real meaning and help you answer without extra drama.',
    start: 'Start translating', all: 'All tools', phrases: 'phrases explained', tools: 'free tools', langs: 'languages', free: 'Free', freeSub: 'no sign-up',
  },
  nav: { home: 'Home', more: 'More' },
  tr: {
    toHuman: 'Corporate → human', toCorp: 'Human → corporate', example: 'Example', clear: 'Clear', paste: 'Paste', count: '{n} of {max}', answerIn: 'Answer in',
    why: 'Why we think so', whyNone: 'No known phrase was found, so this is a guess from the general tone.', how: 'How we count', method: 'Sharpness is the weight of the strongest phrase we recognised. Fog is the share of words that promise nothing. Both are satire, not a measurement of a real person.',
    polite: 'Polite', firm: 'To the point', smile: 'With a smile', askThem: 'Good questions to ask', privacy: 'The text stays in your browser. We do not receive it.',
    corpPh: 'Say it in plain words. For example: I do not want to do this', corpOut: 'Closest corporate phrases', corpNone: 'Nothing similar yet. Try shorter and simpler words.', toCorpGo: 'Make it corporate',
  },
  cards: {
    crisisRead: 'Read the crisis', sticker: 'Stay calm. There is a slide for that.', day: 'Phrase of the day', topics: 'Popular topics', topicsAll: 'All phrases',
    langs: '{n} languages', langsLead: 'We suggest a language from your browser settings and remember your choice.',
  },
  cost: {
    currency: 'Currency', minutes: 'Length, minutes', often: 'How often', once: 'Once', weekly: 'Every week', daily: 'Every working day', planned: 'One such meeting', perYear: 'In a year', perPerson: 'Per person', reset: 'Reset',
    formula: 'Formula: people × yearly salary ÷ 2,080 working hours × length. Taxes, rent and coffee are not included, so the real price is higher.',
  },
  crisis: { next: 'Next crisis in {t}', archive: 'Previous crises' },
  book: { search: 'Find a phrase', none: 'Nothing found. Try another word.' },
  jobs: { copy: 'Copy the questions', note: 'These are signals to clarify, not proof that the employer is bad.' },
  faq: {
    title: 'Questions and answers',
    items: [
      ['Is this a real artificial intelligence?', 'No. The translator looks for phrases from our phrasebook and for buzzwords, each with its own weight. That is why it works at once and without the internet after the page has loaded.'],
      ['Where does my text go?', 'Nowhere. Everything is calculated on your device. Still, do not paste passwords, personal data or trade secrets anywhere, including here.'],
      ['Can I send the suggested reply?', 'The polite version, yes: read it once more and add the details. The version with a smile is a joke; use it only with people who will understand it.'],
      ['What do the two scores mean?', 'They are satire. They show how sharp and how empty the wording is, not what a real person is like or what they intended.'],
    ],
  },
};
