// Everything list-shaped in the deck lives here, so a deck edit is a one-line change. Slides that read it: main.js.

export const venues = [
  { name: 'Ballard Estate', area: 'Fort' },
  { name: 'Nesco', area: 'Goregaon' },
  { name: 'Snowball Studios', area: 'Worli' },
  { name: 'Richardson & Cruddas', area: 'Byculla' },
  { name: 'Famous Studios', area: 'Mahalakshmi' },
  { name: 'Mehboob Studios', area: 'Bandra West' },
  { name: 'Mukesh Mills', area: 'Colaba' },
  { name: 'IFBE', area: 'Fort' },
  { name: 'Outlet Mall Of India', area: 'Bhiwandi', drift: true },
  { name: 'Raymond Grounds', area: 'Thane', drift: true },
];

export const hosts = [
  { name: 'VJ Gaelyn', img: 'host-vj-gaelyn' },
  { name: 'Bani J', img: 'host-bani-j' },
  { name: 'Erika Packard', img: 'host-erika-packard' },
];

export const mainActs = [
  { name: 'Hanumankind', img: 'pf-hanumankind' },
  { name: 'Reble', img: 'pf-reble' },
];

export const performers = [
  ['Chaar Diwaari', 'pf-chaar-diwaari'], ['Paal Dabba', 'pf-paal-dabba'], ['Tsumyoki', 'pf-tsumyoki'],
  ['Dhanji', 'pf-dhanji'], ['Naam Sujal', 'pf-naam-sujal'], ['Lashcurry', 'pf-lashcurry'],
  ['Siyaahi', 'pf-siyaahi'], ['Vichaar', 'pf-vichaar'], ['99side', 'pf-99side'],
].map(([name, img]) => ({ name, img }));

// followers in millions; er in %; views as written in the deck
export const creators = [
  { name: 'Funcho (Dhruv & Shyam)', handle: 'funcho', img: 'cr-funcho', followers: 2.7, er: 2, views: '1.6M' },
  { name: 'Vedang Raina', handle: 'vedangraina', img: 'cr-vedang-raina', followers: 1.1, er: 4.2, views: '1.3M' },
  { name: 'Mumbaiker Nikhil', handle: 'nikkkhil', img: 'cr-mumbaiker-nikhil', followers: 1.3, er: 1.9, views: '534K' },
  { name: 'Anmol Raina', handle: 'anmolraina13', img: 'cr-anmol-raina', followers: 0.456, er: 1.7, views: '253K' },
  { name: 'Priyanka Kochhar', handle: 'bikewithgirl', img: 'cr-priyanka-kochhar', followers: 2.1, er: 1.8, views: '1M' },
  { name: 'Varun Sood', handle: 'varunsood12', img: 'cr-varun-sood', followers: 1.6, er: 0.3, views: '45.2K' },
  { name: 'Robin Behl', handle: 'robin_behl14', img: 'cr-robin-behl', followers: 0.0321, er: 1.4, views: '15K' },
  { name: 'Krishna Shroff', handle: 'kishushroff', img: 'cr-krishna-shroff', followers: 1.4, er: 3.3, views: '751K' },
  { name: 'Danish Shetty', handle: 'danshet', img: 'cr-danish-shetty', followers: 3.3, er: 0.1, views: '327.3K' },
  { name: 'Mustafa Ahmed', handle: 'mustafa_thebull_ahmed', img: 'cr-mustafa-ahmed', followers: 0.303, er: 1.4, views: '103K' },
  { name: 'Akshada Patil', handle: 'overlydaa', img: 'cr-akshada-patil', followers: 0.307, er: 1.6, views: '159K' },
  { name: 'Rekha Kataria', handle: 'riakataria_', img: 'cr-rekha-kataria', followers: 0.476, er: 2.4, views: '262K' },
  { name: 'Orange Juice Gang', handle: 'ourangejuicegang', img: null, followers: 0.101, er: 1.5, views: '35.9K' },
  { name: 'Focused Indian', img: 'cr-focused-indian' },
  { name: 'Sidharth Sarfare', img: 'cr-sidharth-sarfare' },
  { name: 'Saurabh Ghadge', img: 'cr-saurabh-ghadge' },
  { name: 'Just Neel Things', img: 'cr-just-neel-things' },
  { name: 'Shubham Nitin Jadhav', img: 'cr-shubham-jadhav' },
  { name: 'Shravan Kshirsagar', img: 'cr-shravan-kshirsagar' },
];

export const fmtFollowers = (m) => (m >= 1 ? `${+m.toFixed(1)}M` : `${Math.round(m * 1000)}K`);
