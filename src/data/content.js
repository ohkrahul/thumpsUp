// Everything list-shaped in the deck lives here, so a deck edit is a one-line change. Slides that read it: main.js.

// img: the venue has a photo in the deck (the "Locations in Mumbai" slides)
export const venues = [
  { name: 'Nesco', area: 'Goregaon', img: 'venue-nesco' },
  { name: 'Snowball Studios', area: 'Worli' },
  { name: 'Richardson & Cruddas', area: 'Byculla', img: 'venue-richardson-cruddas' },
  { name: 'Famous Studios', area: 'Mahalakshmi', img: 'venue-famous-studios' },
  { name: 'Mehboob Studios', area: 'Bandra West' },
  { name: 'Mukesh Mills', area: 'Colaba', img: 'venue-mukesh-mills' },
  { name: 'Outlet Mall Of India', area: 'Bhiwandi', drift: true },
  { name: 'Raymond Grounds', area: 'Thane', drift: true },
];

// followers in millions; er in % (null: missing in the deck); views as written in the deck
export const hosts = [
  { name: 'VJ Gaelyn Mendonca', handle: 'vjgaelyn', img: 'host-vj-gaelyn', followers: 0.844, er: 1, views: '26K' },
  { name: 'Bani J', handle: 'banij', img: 'host-bani-j', followers: 1.8, er: 1.1, views: '300K' },
  { name: 'Erika Packard', handle: 'erikapackard', img: 'host-erika-packard', followers: 0.368, er: 0.4, views: '127.5K' },
];

// set 1: the creators added in December (deck 60–62, then 68–69), set 2: the earlier list (deck 64–67)
export const creators = [
  { set: 1, name: 'Suhana Khan', handle: 'suhanakhan2', img: 'cr-suhana-khan', followers: 6.1, er: 4.1, views: '3.8M' },
  { set: 1, name: 'Vedang Raina', handle: 'vedangraina', img: 'cr-vedang-raina', followers: 1.1, er: 4.2, views: '1.3M' },
  { set: 1, name: 'Khushi Kapoor', handle: 'khushikapoor', img: 'cr-khushi-kapoor', followers: 1.9, er: 2.6, views: '900K' },
  { set: 1, name: 'Shanaya Kapoor', handle: 'shanayakapoor02', img: 'cr-shanaya-kapoor', followers: 2.8, er: 2.6, views: '703K' },
  { set: 1, name: 'Abhay Verma', handle: 'verma.abhay_', img: 'cr-abhay-verma', followers: 1.6, er: 3.9, views: '1M' },
  { set: 1, name: 'Mumbaiker Nikhil', handle: 'nikkkhil', img: 'cr-mumbaiker-nikhil', followers: 1.3, er: 1.9, views: '534K' },
  { set: 1, name: 'Funcho (Dhruv & Shyam)', handle: 'funcho', img: 'cr-funcho', followers: 2.7, er: 2, views: '1.6M' },
  { set: 1, name: 'Abhimanyu', handle: 'abhimanyud', img: 'cr-abhimanyu', followers: 0.27, er: 1.3, views: '99.6K' },
  { set: 1, name: 'Aashna Shroff', handle: 'aashnashroff', img: 'cr-aashna-shroff', followers: 1, er: 0.4, views: '194K' },
  { set: 1, name: 'Barkha Singh', handle: 'barkhasingh0308', img: 'cr-barkha-singh', followers: 2.6, er: 0.3, views: '346K' },
  { set: 1, name: 'Taneesho', handle: 'taneesho', img: 'cr-taneesho', followers: 0.635, er: 3.6, views: '677K' },
  { set: 1, name: 'Tarini Shah', handle: 'tarini_shah', img: 'cr-tarini-shah', followers: 0.571, er: 1.1, views: '185K' },
  { set: 1, name: 'Sakshi Shivdasani', handle: 'sakshishivdasani', img: 'cr-sakshi-shivdasani', followers: 0.468, er: 1.2, views: '182K' },
  { set: 1, name: 'Naina Bee', handle: 'nainabee', img: 'cr-naina-bee', followers: 0.218, er: 1.5, views: '117K' },
  { set: 2, name: 'Anmol Raina', handle: 'anmolraina13', img: 'cr-anmol-raina', followers: 0.456, er: 1.7, views: '253K' },
  { set: 2, name: 'Priyanka Kochhar', handle: 'bikewithgirl', img: 'cr-priyanka-kochhar', followers: 2.1, er: 1.8, views: '1M' },
  { set: 2, name: 'Varun Sood', handle: 'varunsood12', img: 'cr-varun-sood', followers: 1.6, er: 0.3, views: '45.2K' },
  { set: 2, name: 'Robin Behl', handle: 'robin_behl14', img: 'cr-robin-behl', followers: 0.0321, er: 1.4, views: '15K' },
  { set: 2, name: 'Krishna Shroff', handle: 'kishushroff', img: 'cr-krishna-shroff', followers: 1.4, er: 3.3, views: '751K' },
  { set: 2, name: 'Danish Shetty', handle: 'danshet', img: 'cr-danish-shetty', followers: 3.3, er: 0.1, views: '327.3K' },
  { set: 2, name: 'Mustafa Ahmed', handle: 'mustafa_thebull_ahmed', img: 'cr-mustafa-ahmed', followers: 0.303, er: 1.4, views: '103K' },
  { set: 2, name: 'Akshada Patil', handle: 'overlydaa', img: 'cr-akshada-patil', followers: 0.307, er: 1.6, views: '159K' },
  { set: 2, name: 'Rekha Kataria', handle: 'riakataria_', img: 'cr-rekha-kataria', followers: 0.476, er: 2.4, views: '262K' },
  { set: 2, name: 'Orange Juice Gang', handle: 'ourangejuicegang', img: null, followers: 0.101, er: 1.5, views: '35.9K' },
  // The deck has only names for these six; handles and stats from Qoruz (qoruz.com/<handle>/instagram, as of Dec 2026),
  // not the team's tool. "Sidharth" in the deck is Siddhant Sarfare (@sidhantsarfare). Shravan's handle came from the user.
  { set: 2, name: 'Focused Indian', handle: 'focusedindian', img: 'cr-focused-indian', followers: 1.6, er: 2.15, views: '628.8K' },
  { set: 2, name: 'Siddhant Sarfare', handle: 'sidhantsarfare', img: 'cr-sidharth-sarfare', followers: 0.729, er: 4.21, views: '368.5K' },
  { set: 2, name: 'Saurabh Ghadge', handle: 'saurabhghadge_vines', img: 'cr-saurabh-ghadge', followers: 1.9, er: 1.48, views: '859.7K' },
  { set: 2, name: 'Just Neel Things', handle: 'just_neel_things', img: 'cr-just-neel-things', followers: 2.9, er: 1.8, views: '744.5K' },
  { set: 2, name: 'Shubham Nitin Jadhav', handle: 'shubhammjadhavv', img: 'cr-shubham-jadhav', followers: 0.2094, er: 1.67, views: '79.1K' },
  { set: 2, name: 'Shravan Kshirsagar', handle: 'shravan1kshirsagar', img: 'cr-shravan-kshirsagar', followers: 0.073, er: 2.16, views: '51.5K' },
];

// Thunder Push notifications (deck 16): [time, title, body]
export const pushes = {
  pre: [
    ['4:00 PM', 'Something Toofani is chilling in the freezer right now. 🥶', 'Time to get your movie snacks sorted. The big rumble is coming. ⚡😋'],
    ['5:00 PM', '⚡ WARNING ⚡', '24 hours until the ultimate THUNDER arrives. Don’t say we didn’t warn you.'],
    ['6:00 PM', 'Alert: Tomorrow, we raise a toast to THUNDER!!! ⚡😋', ''],
  ],
  day: [
    ['4:00 PM', 'A THUNDEROUS evening ahead. ⚡', 'Cold drink. Toofani content awaits you. ☺️'],
    ['5:00 PM', 'Alert: Thunder Is Here ⚡', 'Thunder Unleashed. Don’t just watch it, feel it. ☺️🥶'],
    ['6:00 PM', 'Your Thums Up is perfectly chilled. 🧊', 'Don’t just watch the storm. Drink it in. Experience Thunder Unleashed. ⚡😊'],
  ],
};

// Event flow (deck 73–75): phase is an index into phases (our tags; the performances now come before the storm,
// so they sit under "Experience the adrenaline"); part is the slide it sits on; an empty detail is empty in the deck
export const phases = ['Arrive', 'Explore', 'Experience the adrenaline', 'Witness the storm', 'Celebrate'];
export const runOfShow = [
  [1, 0, '6:00 – 6:30 PM', 'Guest arrival & registration', 'Guests arrive at the venue and receive their event credentials / NFC wristbands. A high-energy welcome zone sets the tone, with Thums Up served ice-cold from a fog-covered cooler.'],
  [1, 1, '6:30 – 8:00 PM', 'Explore Thunder Land', 'Guests explore the venue, experience installations, participate in challenges and capture content.'],
  [1, 1, 'Throughout', 'Thunderbolt Hunt', 'Guests scan hidden thunderbolts placed across the venue to unlock surprise rewards.'],
  [1, 1, 'Throughout', 'Hero Installation: Tesla Coil', 'Guests experience the electric spectacle of the Tesla coil installation, creating a signature photo and video moment.'],
  [1, 1, 'Throughout', 'Interactive Gaming Arena', 'Guests participate in challenges such as Run the Thunder, Floor Is Thunder, Thunder Reflex and RC car racing.'],
  [1, 1, 'Throughout', 'Photo Opportunities', 'Guests capture pictures at the Infinite Thunder Wall and other branded installations.'],
  [1, 2, '8:00 – 8:10 PM', 'The Adrenaline Builds', 'The host invites guests towards the main arena. Music intensifies, stage lighting shifts to electric blue and red, and the LED screen starts displaying storm-inspired visuals.'],
  [1, 2, '8:10 – 8:30 PM', 'Live Stunt Showcase', 'Professional drifting cars and stunt riders take over the arena with high-speed drifts, precision manoeuvres, synchronised formations and motorcycle stunts.'],
  [2, 2, '8:30 – 8:45 PM', 'Opening Performance', 'A high-impact dance performance by The Vixens Crew / Kings United opens the entertainment segment.'],
  [2, 2, '8:45 – 9:00 PM', 'Divyansh Kacholia', 'Divyansh takes the stage with a live act built entirely on rhythm, mixing folk sounds with modern beats and building the energy toward the countdown.'],
  [2, 2, '9:00 – 9:15 PM', 'Dabzee', 'Dabzee lifts the crowd with a high-energy set, taking the room to its peak just before the big countdown. DVK builds the rhythm, Dabzee turns it up, and then the arena goes dark.'],
  [2, 3, '9:15 – 9:30 PM', 'The Big Countdown', 'The arena goes dark. A countdown begins on the towering vertical screen. At zero, a buzzer is activated, triggering a simulated thunderbolt/lightning sequence that travels towards the main screen.'],
  [2, 3, 'At 9:30 PM', 'Master Film Reveal', 'The Thums Up Film premieres on the giant screen. The film is followed by a dramatic sonic and lighting climax, with the stage illuminated to signal the start of the celebration.'],
  [2, 4, '9:45 – 10:00 PM', 'Photo Op with Celebrities and catch up while DJ Plays', ''],
].map(([part, phase, time, segment, detail]) => ({ part, phase, time, segment, detail }));

export const sumFollowers = (list) => list.reduce((s, x) => s + (x.followers ?? 0), 0);
export const fmtFollowers = (m) => (m >= 1 ? `${+m.toFixed(1)}M` : `${+(m * 1000).toFixed(1)}K`);
