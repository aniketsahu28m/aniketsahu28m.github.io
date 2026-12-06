// Everything on the personal side lives here. Edit this file, not the HTML.
// Photos are Unsplash ids and are stand-ins until Aniket sends his own.
// icon = a Tabler icon name (tabler.io/icons).
// tz/city/lat/lon: where the flight shows local time and measures distance from Bengaluru. glow: cabin light colour.

window.IMG = (id, w = 1600) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

window.LIFE = {
  draft: true, // shows a small "draft" note while stand-in photos are in use
  email: "sahuaniket2128@gmail.com",
  home: { name: "Bengaluru", lat: 12.97, lon: 77.59, tz: "Asia/Kolkata" },

  worlds: {
    kitchen: { label: "Kitchen", color: "#C9955B", on: "#1A1209", blurb: "The food I make at home, and how I make it." },
    sport:   { label: "Sport",   color: "#93A97E", on: "#11170C", blurb: "What I play, and the matches I still think about." },
    travel:  { label: "Travel",  color: "#86B3BC", on: "#0C181B", blurb: "A poster for every country I've been to." },
  },

  stats: [
    { n: "13", label: "Countries" },
    { n: "3", label: "Cities I've lived in" },
    { n: "2", label: "Continents" },
  ],

  countries: [
    {
      name: "India", tz: "Asia/Kolkata", city: "Kolkata", lat: 22.57, lon: 88.36, glow: "#e3a46a", id: "356", iso2: "in", continent: "Asia", note: "Home",
      hero: "1682582036641-91dfe7b66ba6", heroPos: "50% 60%",
      tagline: "Spice. Colour. Home.",
      facts: [
        { icon: "building-monument", h: "Ancient wonders", t: "The Taj Mahal, the temples of Hampi and the ghats of Varanasi." },
        { icon: "pepper", h: "A thousand cuisines", t: "Every state cooks differently, from Bengali fish curry to a Kerala sadya." },
        { icon: "sparkles", h: "Festivals all year", t: "Durga Puja, Diwali, Holi and Eid, often within a few months." },
        { icon: "mountain", h: "Every landscape", t: "The Himalayas, the Thar Desert, the backwaters and 7,500 km of coast." },
      ],
      phrase: ["Atithi Devo Bhava", "The guest is God"],
      polaroids: [["Kolkata", "1677307816181-1446ab18913e"], ["Jaipur", "1603262110263-fb0112e7cc33"], ["Kerala", "1602216056096-3b40cc0c9944"], ["Varanasi", "1706186839147-0d708602587b"]],
      motto: "Satyameva Jayate · Truth alone triumphs", stamp: "Bharat · India",
    },
    {
      name: "Bhutan", tz: "Asia/Thimphu", city: "Thimphu", lat: 27.47, lon: 89.64, glow: "#a9b98f", id: "064", iso2: "bt", continent: "Asia",
      hero: "1585940043926-92f50991d354", heroPos: "50% 50%",
      tagline: "Dzongs. Mountains. Happiness.",
      facts: [
        { icon: "building-monument", h: "Tiger's Nest", t: "Paro Taktsang clings to a cliff about 900 m above the valley." },
        { icon: "mood-smile", h: "Gross National Happiness", t: "Progress is measured by wellbeing, not just by GDP." },
        { icon: "trees", h: "Carbon negative", t: "Forests cover over 70% of the land and absorb more carbon than the country emits." },
        { icon: "mountain", h: "Himalayan kingdom", t: "Home to Gangkhar Puensum, the highest unclimbed mountain in the world." },
      ],
      phrase: ["Kuzuzangpo la", "Hello"],
      polaroids: [["Paro Taktsang", "1638246439638-b37095b34879"], ["Punakha Dzong", "1602058033339-b9325bb3a6c3"], ["Thimphu", "1650747857310-c359fd3ee5c5"], ["Prayer flags", "1629778634400-21720d1b92b3"]],
      motto: "Druk Yul · Land of the Thunder Dragon", stamp: "Kingdom of Bhutan",
    },
    {
      name: "Thailand", tz: "Asia/Bangkok", city: "Bangkok", lat: 13.76, lon: 100.5, glow: "#e8a24e", id: "764", iso2: "th", continent: "Asia",
      hero: "1762950297584-23ea657c1bf8", heroPos: "50% 55%",
      tagline: "Temples. Street food. Islands.",
      facts: [
        { icon: "building-monument", h: "Golden temples", t: "Tens of thousands of Buddhist temples, from Wat Arun to the ruins of Ayutthaya." },
        { icon: "bowl", h: "Street food capital", t: "Pad thai, som tam and mango sticky rice, cooked on the pavement." },
        { icon: "beach", h: "Islands and beaches", t: "Phuket, Krabi and the Phi Phi islands on the Andaman Sea." },
        { icon: "heart", h: "Land of smiles", t: "Famous for its warmth, and never colonised by a European power." },
      ],
      phrase: ["Mai pen rai", "Never mind, no worries"],
      polaroids: [["Bangkok", "1690299490301-2eb3865bee58"], ["Chiang Mai", "1599576838688-8a6c11263108"], ["Phuket", "1551418843-01c6b62e864d"], ["Ayutthaya", "1680960395754-50ab855f5d9a"]],
      motto: "Nation · Religion · King", stamp: "Kingdom of Thailand",
    },
    {
      name: "Singapore", tz: "Asia/Singapore", city: "Singapore", lat: 1.35, lon: 103.82, glow: "#7f9cc2", id: "702", iso2: "sg", continent: "Asia",
      hero: "1686455746257-0210c23f7064", heroPos: "50% 60%",
      tagline: "Gardens. Hawkers. Skyline.",
      facts: [
        { icon: "building-skyscraper", h: "A city in a garden", t: "Supertrees, rooftop parks and the Gardens by the Bay." },
        { icon: "tools-kitchen-2", h: "Hawker culture", t: "Its hawker centres are on UNESCO's list of intangible heritage." },
        { icon: "language", h: "Four languages", t: "English, Malay, Mandarin and Tamil, all official." },
        { icon: "ship", h: "Crossroads of the sea", t: "One of the busiest ports in the world, on a small island." },
      ],
      phrase: ["Shiok", "Delicious, wonderful"],
      polaroids: [["Gardens by the Bay", "1558289675-f8a783516e7b"], ["Chinatown", "1536163713675-42cf53cbd4f5"], ["Sentosa", "1662385834577-0c6628d57eab"], ["Hawker centre", "1584198414538-f469f6fad430"]],
      motto: "Majulah Singapura · Onward Singapore", stamp: "Republic of Singapore",
    },
    {
      name: "Malaysia", tz: "Asia/Kuala_Lumpur", city: "Kuala Lumpur", lat: 3.14, lon: 101.69, glow: "#8fb2c9", id: "458", iso2: "my", continent: "Asia",
      hero: "1706182560512-a607687c2c85", heroPos: "50% 50%",
      tagline: "Towers. Rainforest. Roti.",
      facts: [
        { icon: "building-skyscraper", h: "Petronas Towers", t: "The tallest twin towers in the world, 452 m over Kuala Lumpur." },
        { icon: "trees", h: "Ancient rainforest", t: "Taman Negara is thought to be over 130 million years old." },
        { icon: "bowl", h: "Three cuisines in one", t: "Nasi lemak, roti canai and char kway teow, at any hour." },
        { icon: "beach", h: "Islands", t: "Langkawi, Penang and the reefs off Borneo." },
      ],
      phrase: ["Selamat datang", "Welcome"],
      polaroids: [["Kuala Lumpur", "1596422846543-75c6fc197f07"], ["Penang", "1585644198841-c350f0d9d05c"], ["Langkawi", "1622665645573-b0b5dea09d98"], ["Batu Caves", "1589304122321-2344bad22557"]],
      motto: "Bersekutu Bertambah Mutu · Unity is strength", stamp: "Malaysia",
    },
    {
      name: "France", tz: "Europe/Paris", city: "Paris", lat: 48.86, lon: 2.35, glow: "#e8b48a", id: "250", iso2: "fr", continent: "Europe",
      hero: "1766773549088-62b781012d36", heroPos: "50% 50%",
      tagline: "Art. Culture. Romance.",
      facts: [
        { icon: "building-monument", h: "Iconic landmarks", t: "Home to the Eiffel Tower, the Louvre and the Palace of Versailles." },
        { icon: "cheese", h: "World-famous cuisine", t: "From buttery croissants to fine wine and cheese." },
        { icon: "palette", h: "Rich in art and history", t: "The heart of art, fashion and architecture for centuries." },
        { icon: "leaf", h: "Breathtaking diversity", t: "From the Riviera to the vineyards of Bordeaux and the Alps." },
      ],
      phrase: ["Joie de vivre", "The joy of living"],
      polaroids: [["Provence", "1600759487717-62bbb608106e"], ["Bordeaux", "1598535074430-da61dfcef328"], ["Paris", "1595540089942-545def48cf3e"], ["Côte d'Azur", "1703152792682-a1fe5f3dedb4"]],
      motto: "Liberté · Égalité · Fraternité", stamp: "République Française",
    },
    {
      name: "Italy", tz: "Europe/Rome", city: "Rome", lat: 41.9, lon: 12.5, glow: "#dd9466", id: "380", iso2: "it", continent: "Europe",
      hero: "1761733133824-ab5b1d81e493", heroPos: "50% 50%",
      tagline: "History. Food. Piazzas.",
      facts: [
        { icon: "building-monument", h: "Ancient Rome", t: "The Colosseum, the Forum and the Pantheon, standing for nearly 2,000 years." },
        { icon: "pizza", h: "Born here", t: "Pizza, pasta, gelato and espresso, done properly." },
        { icon: "palette", h: "The Renaissance", t: "Florence was home to Michelangelo, Leonardo and Botticelli." },
        { icon: "glass-full", h: "Wine country", t: "Tuscany, Piedmont and the Veneto, from Chianti to Prosecco." },
      ],
      phrase: ["La dolce vita", "The sweet life"],
      polaroids: [["Venice", "1558271736-cd043ef2e855"], ["Florence", "1687817997684-c9335cce7c5c"], ["Amalfi", "1612698093158-e07ac200d44e"], ["Rome", "1552832230-c0197dd311b5"]],
      motto: "Repubblica Italiana", stamp: "Italia",
    },
    {
      name: "Vatican City", tz: "Europe/Vatican", city: "Vatican City", lat: 41.9, lon: 12.45, glow: "#cfa874", id: "336", iso2: "va", continent: "Europe",
      hero: "1569758884082-8c6707fdba31", heroPos: "50% 40%",
      tagline: "Faith. Art. Basilica.",
      facts: [
        { icon: "building-church", h: "St Peter's Basilica", t: "One of the largest churches in the world, under Michelangelo's dome." },
        { icon: "palette", h: "The Sistine Chapel", t: "Michelangelo painted its ceiling between 1508 and 1512." },
        { icon: "map-pin", h: "Smallest country", t: "About 0.44 square km, entirely inside Rome." },
        { icon: "book", h: "Vatican Museums", t: "Centuries of papal collections, ending at a double-spiral staircase." },
      ],
      phrase: ["Urbi et Orbi", "To the city and to the world"],
      polaroids: [["St Peter's Square", "1610655769765-be8a0dd9627a"], ["The museums", "1507671135563-4ef600e03179"], ["Sistine Chapel", "1576016770956-debb63d92058"], ["The Basilica", "1619696300587-4d0e5c5668c9"]],
      motto: "Stato della Città del Vaticano", stamp: "Città del Vaticano",
    },
    {
      name: "Switzerland", tz: "Europe/Zurich", city: "Bern", lat: 46.95, lon: 7.45, glow: "#a9c4dc", id: "756", iso2: "ch", continent: "Europe",
      hero: "1571274834067-3a24675547b4", heroPos: "50% 50%",
      tagline: "Alps. Lakes. Chocolate.",
      facts: [
        { icon: "mountain", h: "The Matterhorn", t: "4,478 m of rock and snow above Zermatt." },
        { icon: "train", h: "Mountain railways", t: "Trains climb to the Jungfraujoch, the highest railway station in Europe." },
        { icon: "cheese", h: "Cheese and chocolate", t: "Fondue, raclette, and some of the highest chocolate eating per person anywhere." },
        { icon: "clock", h: "Watchmaking", t: "Centuries of precision, much of it in the Jura mountains." },
      ],
      phrase: ["Grüezi", "Hello"],
      polaroids: [["Zermatt", "1507039102241-5ec61d624406"], ["Lucerne", "1658093271921-199c7a03edc6"], ["Interlaken", "1605825856823-cabe105ab0af"], ["Zurich", "1620563092215-0fbc6b55cfc5"]],
      motto: "Unus pro omnibus, omnes pro uno", stamp: "Confoederatio Helvetica",
    },
    {
      name: "Liechtenstein", tz: "Europe/Vaduz", city: "Vaduz", lat: 47.14, lon: 9.52, glow: "#9fbd8e", id: "438", iso2: "li", continent: "Europe",
      hero: "1668030837521-03e6c10ee21d", heroPos: "50% 60%",
      tagline: "Castles. Alps. Quiet.",
      facts: [
        { icon: "building-castle", h: "Vaduz Castle", t: "The prince's family still lives in the castle above the capital." },
        { icon: "map-pin", h: "Doubly landlocked", t: "One of only two countries surrounded entirely by landlocked countries." },
        { icon: "bike", h: "Small enough to cross", t: "About 25 km end to end, easy to cycle in an afternoon." },
        { icon: "crown", h: "A tiny monarchy", t: "Around 40,000 people and a reigning prince." },
      ],
      phrase: ["Klein, aber fein", "Small, but fine"],
      polaroids: [["Vaduz", "1512424113276-fa9f6a112384"], ["Malbun", "1688764896137-cab79ecd7974"], ["Alpine trails", "1497285144625-fb1c52452312"], ["Balzers", "1508682641856-78948a748357"]],
      motto: "Für Gott, Fürst und Vaterland", stamp: "Fürstentum Liechtenstein",
    },
    {
      name: "Austria", tz: "Europe/Vienna", city: "Vienna", lat: 48.21, lon: 16.37, glow: "#93bccb", id: "040", iso2: "at", continent: "Europe",
      hero: "1633886648986-ec392f72d900", heroPos: "50% 50%",
      tagline: "Music. Alps. Coffeehouses.",
      facts: [
        { icon: "music", h: "City of music", t: "Mozart was born in Salzburg; Vienna was home to Beethoven, Haydn and Schubert." },
        { icon: "coffee", h: "Coffeehouse culture", t: "In a Viennese café, one coffee buys you the whole afternoon." },
        { icon: "mountain", h: "The Alps", t: "Nearly two-thirds of the country is mountains." },
        { icon: "building-castle", h: "Imperial palaces", t: "Schönbrunn and the Hofburg, seats of the Habsburgs." },
      ],
      phrase: ["Gemütlichkeit", "Warmth and good cheer"],
      polaroids: [["Vienna", "1604437567998-1d67c2035233"], ["Salzburg", "1603892710963-331039c8dc66"], ["Hallstatt", "1512862244754-9a53c913e1c3"], ["Innsbruck", "1553537316-86354ef82879"]],
      motto: "Republik Österreich", stamp: "Österreich",
    },
    {
      name: "Germany", tz: "Europe/Berlin", city: "Berlin", lat: 52.52, lon: 13.4, glow: "#a9c0d8", id: "276", iso2: "de", continent: "Europe",
      hero: "1688511274183-d3cc7ea49732", heroPos: "50% 50%",
      tagline: "History. Castles. Beer.",
      facts: [
        { icon: "building-monument", h: "Berlin", t: "The Brandenburg Gate, and what's left of the Wall." },
        { icon: "building-castle", h: "Fairytale castles", t: "Neuschwanstein is said to have inspired Disney's Sleeping Beauty castle." },
        { icon: "beer", h: "Beer and bread", t: "Well over a thousand breweries, and a different bread in every region." },
        { icon: "train", h: "Engineering", t: "Autobahns, fast trains and some of the world's best-known car makers." },
      ],
      phrase: ["Wanderlust", "The love of wandering"],
      polaroids: [["Berlin", "1587330979470-3595ac045ab0"], ["Munich", "1649609765902-254a227dc960"], ["Cologne", "1562400236-e0bd593eabba"], ["Hamburg", "1569150216991-aba1feb19ac5"]],
      motto: "Einigkeit und Recht und Freiheit", stamp: "Bundesrepublik Deutschland",
    },
    {
      name: "Ukraine", tz: "Europe/Kyiv", city: "Kyiv", lat: 50.45, lon: 30.52, glow: "#92b6de", id: "804", iso2: "ua", continent: "Europe",
      hero: "1576990543162-7e1df5effea4", heroPos: "50% 50%",
      tagline: "Domes. Fields. Courage.",
      facts: [
        { icon: "building-church", h: "Golden domes", t: "Kyiv's St Sophia's Cathedral dates back to the 11th century." },
        { icon: "plant-2", h: "Breadbasket of Europe", t: "Some of the most fertile black soil in the world." },
        { icon: "bowl", h: "Borscht", t: "Ukrainian borscht cooking is on UNESCO's list of heritage needing urgent safeguarding." },
        { icon: "palette", h: "Folk art", t: "Embroidered vyshyvanka shirts and hand-painted pysanky eggs." },
      ],
      phrase: ["Ласкаво просимо", "Welcome"],
      polaroids: [["Kyiv", "1577327189956-2822fa672918"], ["Lviv", "1572940252238-edf9d51925ba"], ["Odesa", "1620380593388-b36ea64e19ba"], ["Carpathians", "1628522983129-0d800408b8eb"]],
      motto: "Україна · Ukraine", stamp: "Україна · Ukraine",
    },
  ],

  // The dots the hero photo (assets/me.webp) breaks into on scroll; both are made by tools/avatar/.
  // A cut-out PNG path also works here. Empty = a stand-in bust made of points.
  photo: "assets/me-points.bin",

  // What Aniket cooks (his list, 6 Dec 2026). Photos are Unsplash stand-ins until he sends his own.
  kitchen: [
    { name: "Biryani", kind: "Indian", img: "1631515243349-e0cb75fb8d3a" },
    { name: "Baking cakes", kind: "Baking", img: "1606890737304-57a1ca8a5b62" },
    { name: "Pasta", kind: "Italian", img: "1621996346565-e3dbc646d9a9" },
    { name: "Chicken", kind: "Mains", img: "1598103442097-8b74394b95c6" },
    { name: "Indian cuisine", kind: "Home", img: "1742281257687-092746ad6021" },
    { name: "Bengali cuisine", kind: "Home", img: "1654863404432-cac67587e25d" },
  ],

  // The Michelin Guide. Facts checked against the Wikipedia article (6 Dec 2026).
  michelin: {
    stars: [
      [1, "High-quality cooking, worth a stop."],
      [2, "Excellent cooking, worth a detour."],
      [3, "Exceptional cuisine, worth a special journey."],
    ],
    facts: [
      ["1900", "A tyre company prints a free guide so French drivers have somewhere to go."],
      ["1920", "André Michelin sees copies propping up a workbench, so they start charging for it."],
      ["1926", "The first stars, one at a time."],
      ["1931", "The full three-star scale, and the red cover."],
      ["Today", "Inspectors eat anonymously. Michelin pays the bill, never the restaurant."],
    ],
  },

  // Little thoughts from Ratatouille (2007).
  ratatouille: [
    "Anyone can cook. That's Gusteau's line, and the whole film argues about what it means.",
    "Remy tastes a strawberry and a piece of cheese, one at a time and then together. Flavour, explained in one scene.",
    "Anton Ego's review says a critic's real job is to stand up for something new.",
    "One spoon of ratatouille takes Ego back to his mother's kitchen. Food is memory.",
  ],

  // Endurance. Numbers are Aniket's own (6 Dec 2026).
  endurance: {
    tenK: "1:17", // 10 km in 1 hour 17 minutes
    usual10k: "1:00 to 1:15",
    ride: { km: 200, where: "Kudremukh", what: "Cycled 200 km through the Kudremukh ghats" },
  },
  sports: [
    { name: "Badminton", line: "The sport I love the most.", icon: "ball-tennis" },
    { name: "Cricket", line: "The sport I've played the most.", icon: "cricket" },
    { name: "Chess", line: "You can play my bot further up this page.", icon: "chess-knight" },
    { name: "Running", line: "A regular 10K runner. Endurance is the point.", icon: "run" },
    { name: "Cycling", line: "200 km through Kudremukh.", icon: "bike" },
  ],

  // Writing. Empty href = not published yet.
  writing: [
    { kind: "Substack", title: "Field notes", line: "Longer essays, mostly about travel.", href: "" },
    { kind: "Journal", title: "Country journals", line: "One for each country I've been to.", href: "" },
    { kind: "Travel blog", title: "Routes", line: "Practical write-ups of the trips.", href: "" },
    { kind: "Documentary", title: "Short films", line: "Short documentaries cut from trip footage.", href: "" },
  ],

  now: [
    "Final year of Computer Science and Communication at MIT Manipal.",
    "Living in Bengaluru.",
    "Writing up my trips, one country at a time.",
    "Looking for a full-time role from January 2027. The work side has the details.",
  ],

  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/aniketsahu28" },
    { label: "GitHub", href: "https://github.com/aniketsahu28m" },
  ],
};
