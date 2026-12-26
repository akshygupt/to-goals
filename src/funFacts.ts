export type FunFact = { emoji: string; text: string; topic?: string };

/** Built-in animal fun facts. */
const ANIMAL_FACTS: FunFact[] = [
  { emoji: '🐙', text: 'Octopuses have three hearts and blue blood.' },
  { emoji: '🦦', text: 'Sea otters hold hands while they sleep so they don’t drift apart.' },
  { emoji: '🦒', text: 'A giraffe’s tongue can be about 50 cm long.' },
  { emoji: '🐨', text: 'Koalas can sleep up to 22 hours a day.' },
  { emoji: '🐝', text: 'Honeybees do a “waggle dance” to tell each other where flowers are.' },
  { emoji: '🦩', text: 'Flamingos are pink because of pigments in the food they eat.' },
  { emoji: '🐧', text: 'Gentoo penguins give pebbles to their partners.' },
  { emoji: '🦈', text: 'Sharks have been around longer than trees.' },
  { emoji: '🐘', text: 'Elephants can recognise themselves in a mirror.' },
  { emoji: '🐬', text: 'Dolphins use signature whistles that work like names.' },
  { emoji: '🦉', text: 'Owls can’t move their eyes, so they turn their heads up to 270°.' },
  { emoji: '🐢', text: 'Some tortoises live for more than 150 years.' },
  { emoji: '🐶', text: 'A dog’s nose print is unique, like a human fingerprint.' },
  { emoji: '🦋', text: 'Butterflies taste with their feet.' },
  { emoji: '🐸', text: 'Wood frogs can freeze solid in winter and thaw back to life in spring.' },
  { emoji: '🐿️', text: 'Squirrels forget where they buried many of their nuts, which helps new trees grow.' },
  { emoji: '🦥', text: 'Sloths can hold their breath for up to 40 minutes.' },
  { emoji: '🐼', text: 'Giant pandas spend 10 to 16 hours a day eating bamboo.' },
  { emoji: '🐊', text: 'Crocodiles can’t stick their tongues out.' },
  { emoji: '🦜', text: 'Some parrots can learn hundreds of words.' },
  { emoji: '🐞', text: 'A ladybug can eat thousands of aphids in its lifetime.' },
  { emoji: '🐴', text: 'Horses can sleep standing up.' },
  { emoji: '🐜', text: 'Ants have no lungs: they breathe through tiny holes along their bodies.' },
  { emoji: '🐫', text: 'A camel’s hump stores fat, not water.' },
  { emoji: '🦓', text: 'No two zebras have exactly the same stripes.' },
  { emoji: '🐔', text: 'Chickens are distant relatives of Tyrannosaurus rex.' },
  { emoji: '🐦', text: 'Hummingbirds are the only birds that can fly backwards.' },
  { emoji: '🐠', text: 'In seahorses, it’s the dads who carry the babies.' },
  { emoji: '🦇', text: 'Bats are the only mammals that can truly fly.' },
  { emoji: '🐍', text: 'Snakes smell with their tongues.' },
  { emoji: '🐋', text: 'Humpback whales sing songs that can go on for hours.' },
  { emoji: '🐳', text: 'The blue whale is the largest animal known to have ever lived.' },
  { emoji: '🐱', text: 'A group of cats is called a clowder.' },
  { emoji: '🦔', text: 'Hedgehogs got their name from the pig-like grunts they make while foraging in hedges.' },
  { emoji: '🐌', text: 'Snails have thousands of tiny teeth on a tongue-like ribbon.' },
];

const EARTH_FACTS: FunFact[] = [
  { emoji: '🌊', text: 'More than 70% of Earth’s surface is covered by water.' },
  { emoji: '🏔️', text: 'Mount Everest grows a few millimetres every year as tectonic plates push together.' },
  { emoji: '🏜️', text: 'Antarctica is the largest desert on Earth.' },
  { emoji: '🌏', text: 'The Pacific Ocean is bigger than all of Earth’s land put together.' },
  { emoji: '⚡', text: 'Lightning strikes somewhere on Earth about 45 times every second.' },
  { emoji: '🧲', text: 'Earth’s magnetic poles have flipped many times over the planet’s history.' },
  { emoji: '🌐', text: 'Earth isn’t a perfect ball: it bulges out a little at the equator.' },
  { emoji: '🌊', text: 'The deepest point in the ocean, the Challenger Deep, is nearly 11 km down.' },
  { emoji: '🌲', text: 'Scientists estimate Earth has more than 3 trillion trees.' },
  { emoji: '🌳', text: 'The Amazon rainforest makes a big share of its own rain.' },
  { emoji: '🌋', text: 'There are around 1,350 potentially active volcanoes on land.' },
];

const SPACE_FACTS: FunFact[] = [
  { emoji: '☀️', text: 'Sunlight takes about 8 minutes to reach Earth.' },
  { emoji: '🪐', text: 'Saturn is less dense than water.' },
  { emoji: '🌕', text: 'The Moon drifts about 3.8 cm farther from Earth every year.' },
  { emoji: '🌕', text: 'A day on Venus is longer than its year.' },
  { emoji: '👣', text: 'With no wind on the Moon, astronauts’ footprints could last for millions of years.' },
  { emoji: '🔴', text: 'Mars has the tallest volcano in the solar system: Olympus Mons.' },
  { emoji: '⭐', text: 'A teaspoon of neutron star would weigh about a billion tonnes.' },
  { emoji: '🛰️', text: 'The International Space Station circles Earth about every 90 minutes.' },
  { emoji: '🪐', text: 'Jupiter is more than twice as massive as all the other planets combined.' },
  { emoji: '🚀', text: 'Yuri Gagarin became the first person in space in 1961.' },
  { emoji: '🪐', text: 'Uranus spins on its side.' },
  { emoji: '🔇', text: 'Space is silent: sound needs air (or something else) to travel through.' },
];

const TECH_FACTS: FunFact[] = [
  { emoji: '🐛', text: 'The first computer “bug” was a real moth found inside a Harvard computer in 1947.' },
  { emoji: '📱', text: 'A modern smartphone is far more powerful than the computers that guided the Apollo Moon landings.' },
  { emoji: '🔋', text: 'Alessandro Volta built the first battery, the voltaic pile, around 1800.' },
  { emoji: '💾', text: 'IBM’s first hard drive (1956) stored about 5 MB and weighed about a tonne.' },
  { emoji: '📡', text: 'Actress Hedy Lamarr co-invented frequency hopping, an idea behind later wireless tech like Wi-Fi and Bluetooth.' },
  { emoji: '🖱️', text: 'The first computer mouse, built by Douglas Engelbart’s team in the 1960s, had a wooden shell.' },
  { emoji: '🔌', text: 'The transistor, the building block of every computer chip, was invented at Bell Labs in 1947.' },
  { emoji: '🧮', text: 'Ada Lovelace wrote what is seen as the first computer program, in 1843.' },
  { emoji: '🌐', text: 'The first website went online in 1991, and you can still visit it today.' },
  { emoji: '⌨️', text: 'The QWERTY keyboard layout was designed for typewriters in the 1870s.' },
  { emoji: '📶', text: 'Bluetooth is named after a Viking king, Harald Bluetooth.' },
];

const FEMINISM_FACTS: FunFact[] = [
  { emoji: '🗳️', text: 'In 1893 New Zealand became the first self-governing country to give women the vote.' },
  { emoji: '✊', text: 'Olympe de Gouges wrote the Declaration of the Rights of Woman in 1791.' },
  { emoji: '📚', text: 'Mary Wollstonecraft published “A Vindication of the Rights of Woman” in 1792.' },
  { emoji: '🔬', text: 'Marie Curie was the first woman to win a Nobel Prize, and the first person to win two.' },
  { emoji: '🏛️', text: 'Sirimavo Bandaranaike of Sri Lanka became the world’s first female prime minister in 1960.' },
  { emoji: '🗽', text: 'The 1848 Seneca Falls Convention was the first women’s rights convention in the United States.' },
  { emoji: '🗳️', text: 'In 1906 Finland let women both vote and stand for parliament, a first in Europe.' },
  { emoji: '🇨🇭', text: 'Swiss women only won the right to vote in federal elections in 1971.' },
  { emoji: '🎓', text: 'Malala Yousafzai became the youngest Nobel Peace Prize laureate, at 17.' },
  { emoji: '🏃‍♀️', text: 'In 1967 Kathrine Switzer became the first woman to run the Boston Marathon as an official entrant.' },
  { emoji: '💜', text: 'International Women’s Day is celebrated every year on 8 March.' },
  { emoji: '🇬🇷', text: 'Women in Greece won the right to vote in national elections in 1952.' },
];

const CULTURE_FACTS: FunFact[] = [
  { emoji: '🎭', text: 'Ancient Greek theatre gave us the words “drama”, “comedy” and “tragedy”.' },
  { emoji: '🎵', text: 'The oldest known song, the Hurrian Hymn, is about 3,400 years old.' },
  { emoji: '🗣️', text: 'More than 7,000 languages are spoken in the world today.' },
  { emoji: '🖼️', text: 'The Mona Lisa has no visible eyebrows.' },
  { emoji: '🍫', text: 'The Aztecs used cacao beans as money.' },
  { emoji: '🎆', text: 'Fireworks were invented in China more than a thousand years ago.' },
  { emoji: '📖', text: '“Don Quixote” is often called the first modern novel.' },
  { emoji: '🫖', text: 'Afternoon tea became a British tradition in the 1840s, thanks to Anna, Duchess of Bedford.' },
  { emoji: '🍣', text: 'Sushi began as a way of preserving fish in fermented rice.' },
  { emoji: '🎬', text: 'India makes more films each year than any other country.' },
  { emoji: '🏅', text: 'The ancient Olympic Games were first recorded in Olympia in 776 BC.' },
];

const PEOPLE_FACTS: FunFact[] = [
  { emoji: '👑', text: 'Cleopatra lived closer in time to the Moon landing than to the building of the Great Pyramid.' },
  { emoji: '🎨', text: 'Leonardo da Vinci wrote many of his notes in mirror writing.' },
  { emoji: '🎼', text: 'Beethoven kept composing music after he lost his hearing.' },
  { emoji: '🍎', text: 'Isaac Newton ran England’s Royal Mint and hunted down coin forgers.' },
  { emoji: '⚡', text: 'Nikola Tesla held around 300 patents.' },
  { emoji: '🧪', text: 'Albert Einstein was offered the presidency of Israel in 1952 and turned it down.' },
  { emoji: '🏛️', text: 'Socrates never wrote anything down; we know his ideas through students like Plato.' },
  { emoji: '🗺️', text: 'In the 1300s Ibn Battuta travelled about 120,000 km across Africa, Asia and Europe.' },
  { emoji: '🕊️', text: 'Nelson Mandela spent 27 years in prison before becoming South Africa’s president.' },
  { emoji: '✈️', text: 'Amelia Earhart was the first woman to fly solo across the Atlantic.' },
  { emoji: '🔭', text: 'Galileo turned a telescope to the sky and discovered four of Jupiter’s moons.' },
  { emoji: '🤼', text: 'Abraham Lincoln is in the US National Wrestling Hall of Fame.' },
];

const HISTORY_FACTS: FunFact[] = [
  { emoji: '🔺', text: 'The Great Pyramid of Giza was the tallest human-made structure for about 3,800 years.' },
  { emoji: '🧱', text: 'The Great Wall of China was built and rebuilt over about 2,000 years.' },
  { emoji: '🖨️', text: 'Gutenberg’s printing press, around 1440, made books much cheaper to produce.' },
  { emoji: '📅', text: 'The ancient Egyptians created a 365-day calendar.' },
  { emoji: '⚔️', text: 'The Hundred Years’ War actually lasted 116 years.' },
  { emoji: '🗿', text: 'Many of Easter Island’s famous heads have bodies buried underground.' },
  { emoji: '🏟️', text: 'Rome’s Colosseum could hold around 50,000 spectators.' },
  { emoji: '⛵', text: 'Vikings reached North America about 500 years before Columbus.' },
  { emoji: '🧱', text: 'The Berlin Wall fell on 9 November 1989.' },
  { emoji: '🚂', text: 'The first public railway to use steam trains opened in England in 1825.' },
  { emoji: '🏛️', text: 'At its height, the Roman Empire stretched from Britain to the Middle East.' },
  { emoji: '📜', text: 'The Library of Alexandria was one of the largest libraries of the ancient world.' },
];

export type FactTopic = { key: string; label: string; emoji: string; facts: FunFact[] };

/** Topics the user can pick in Settings. "mine" holds the user's own facts (filled in at runtime). */
export const FACT_TOPICS: FactTopic[] = [
  { key: 'animals', label: 'Animals', emoji: '🐾', facts: ANIMAL_FACTS },
  { key: 'earth', label: 'Planet Earth', emoji: '🌍', facts: EARTH_FACTS },
  { key: 'space', label: 'Space', emoji: '🚀', facts: SPACE_FACTS },
  { key: 'tech', label: 'Technology & electronics', emoji: '🔌', facts: TECH_FACTS },
  { key: 'feminism', label: 'Feminism', emoji: '✊', facts: FEMINISM_FACTS },
  { key: 'culture', label: 'Culture', emoji: '🎭', facts: CULTURE_FACTS },
  { key: 'people', label: 'Historical figures', emoji: '👑', facts: PEOPLE_FACTS },
  { key: 'history', label: 'History', emoji: '📜', facts: HISTORY_FACTS },
];
export const MY_FACTS_KEY = 'mine';
export const DEFAULT_TOPICS = ['animals', MY_FACTS_KEY];
