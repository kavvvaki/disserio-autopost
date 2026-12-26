export const SAME = ['words.list.4.0', 'words.list.5.0', 'words.list.9.0']; // FOB, CIF, AIS
const z = (p, o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [`${p}.${k}`, v]));
export const LINES = {
  it: {
    ...z('nav', { goods: 'Merci', lands: 'Paesi', compare: 'Confronta', games: 'Giochi', method: 'Metodo', words: 'Glossario', mine: 'Le mie ricerche' }),
    ...z('ui', { find: 'Trova un prodotto o un paese', none: 'Nessun risultato', theme: 'Tema chiaro o scuro', close: 'Chiudi', more: 'Altro', year: 'Anno', to: 'Destinazione', good: 'Prodotto', from: 'Da dove', all: 'Tutti', zoomIn: 'Ingrandisci', zoomOut: 'Riduci', reset: 'Percorso intero', pause: 'Ferma il movimento', play: 'Avvia il movimento', csv: 'Scarica la tabella CSV', png: 'Scarica la mappa PNG', share: 'Copia il link', shared: 'Link copiato', save: 'Salva', saved: 'Salvato', nodata: 'Nessun dato' }),
    'land.note': 'I totali comprendono solo le merci, non i servizi. Le riesportazioni non sono indicate a parte.',
    ...z('land.fam', { food: 'Alimenti', fuel: 'Combustibili', ore: 'Minerali e pietre', chem: 'Chimica e plastica', med: 'Medicinali', wood: 'Legno e carta', cloth: 'Tessuti, abiti, scarpe', stone: 'Vetro, oro, gemme', metal: 'Metalli' }),
  },
  pl: { 'chain.make.make.0': 'Produkcja', 'chain.make.make.1': 'Surowiec staje się gotowym wyrobem. To tutaj powstaje większość ceny.', 'chain.make.wear.0': 'Szycie', 'chain.make.wear.1': 'Tkaninę kroi się i szyje tam, gdzie jest wiele rąk do pracy.' },
};
