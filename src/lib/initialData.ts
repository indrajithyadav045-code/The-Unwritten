import { Article, Author, Category, PublicationSettings } from '../types';

export const INITIAL_SETTINGS: PublicationSettings = {
  name: 'THE UNWRITTEN',
  tagline: 'Every thought deserves a story.',
  description: 'An independent digital publication founded by Indrajit Yadav, exploring artificial intelligence, technology, cinema, philosophy, and human culture.',
  founderName: 'Indrajit Yadav',
  founderRole: 'Founder & Editor-in-Chief',
  founderEmail: 'indrajithyadav045@gmail.com',
  founderPortfolio: 'https://indrajityadav.vercel.app/',
  generalEnquiriesEmail: 'nexarivo.studio@gmail.com',
  editorialSubmissionsEmail: 'nexarivo.studio@gmail.com',
  collaborationEmail: 'nexarivo.studio@gmail.com',
  buyMeACoffeeUrl: 'https://buymeacoffee.com/indrajit.yadav',
  coffeePrice: 5,
  linkedinUrl: 'https://www.linkedin.com/in/indrajit-yadav-m',
  instagramUrl: 'https://instagram.com/indrajit.dir',
  githubUrl: 'https://github.com/indrajithyadav045-code',
  allowComments: true,
  useLiveSupabase: false,
};

export const AUTHORS: Author[] = [
  {
    id: 'author-indrajit',
    name: 'Indrajit Yadav',
    role: 'Founder & Editor-in-Chief',
    bio: 'Indrajit Yadav is an engineering student, technology enthusiast, and aspiring filmmaker with a passion for artificial intelligence, storytelling, cinema, and creative exploration. He founded THE UNWRITTEN as an independent publication to explore ideas, share knowledge, document perspectives, and build a platform where curiosity meets creativity and every perspective gets an opportunity to be heard.',
    avatar: '/founder-indrajit.jpg',
    email: 'indrajithyadav045@gmail.com',
    website: 'https://indrajityadav.vercel.app/',
    github: 'https://github.com/indrajithyadav045-code',
    linkedin: 'https://www.linkedin.com/in/indrajit-yadav-m',
    instagram: 'https://instagram.com/indrajit.dir',
    isFounder: true,
    passions: [
      'Engineering Student',
      'Artificial Intelligence Enthusiast',
      'Technology Explorer',
      'Aspiring Filmmaker',
      'Creative Writer',
    ],
  },
  {
    id: 'author-julian',
    name: 'Julian Vance',
    role: 'Senior Editor & Philosophy Contributor',
    bio: 'Julian writes at the intersection of cognitive sciences, computational ethics, and classical literary theory. Former fellow at the Center for Humane Technology.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    twitter: '@julianvance',
    email: 'julian@theunwritten.press',
    isFounder: false,
  },
  {
    id: 'author-elena',
    name: 'Elena Rostova',
    role: 'Cinema Critic & Visual Culture Fellow',
    bio: 'Elena is a documentary cinematographer and cultural essayist based in Berlin. Her analyses probe cinematic rhythm, analog celluloid textures, and narrative architecture.',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
    twitter: '@elenarostova',
    email: 'elena@theunwritten.press',
    isFounder: false,
  },
  {
    id: 'author-marcus',
    name: 'Dr. Marcus Thorne',
    role: 'Staff Scientist & Astrobiology Contributor',
    bio: 'Theoretical physicist and researcher investigating thermodynamics, complex systems, and the epistemic boundaries of deep space observation.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    email: 'marcus@theunwritten.press',
    isFounder: false,
  },
  {
    id: 'author-aria',
    name: 'Aria Chen',
    role: 'Systems Architect & Engineering Fellow',
    bio: 'Aria specializes in resilient distributed architectures, zero-knowledge computation, and pedagogical computer science education.',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    email: 'aria@theunwritten.press',
    isFounder: false,
  },
];

export const CATEGORIES: Category[] = [
  {
    id: 'cinema-filmmaking',
    name: 'Cinema / Filmmaking',
    slug: 'cinema-filmmaking',
    description: 'Film analysis, directing, screenwriting, cinematography, editing, storytelling, film history, and visual rhetoric.',
    editorialLead: 'Light, shadow, and the architecture of time preserved in photochemical frames.',
    coverImage: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'culture-society',
    name: 'Culture / Society',
    slug: 'culture-society',
    description: 'Culture, traditions, social issues, identity, history, human behaviour, and social change in an interconnected world.',
    editorialLead: 'The subtle rituals, fractures, and shifting tapestries of human coexistence.',
    coverImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'ideas-perspectives',
    name: 'Ideas / Perspectives',
    slug: 'ideas-perspectives',
    description: 'Philosophy, opinions, thought-provoking essays, reflections, critical thinking, and original counter-intuitive perspectives.',
    editorialLead: 'Unorthodox viewpoints and contemplation unconstrained by ephemeral consensus.',
    coverImage: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'technology-ai',
    name: 'Technology / Artificial Intelligence',
    slug: 'technology-ai',
    description: 'AI, software, computing, digital technology, emerging technologies, autonomous systems, and digital sovereignty.',
    editorialLead: 'Scrutinizing the machinery and predictive models that reshape human cognition.',
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'books-literature',
    name: 'Books / Literature',
    slug: 'books-literature',
    description: 'Book reviews, author profiles, literary analysis, reading recommendations, novel craft, and deep literary discussions.',
    editorialLead: 'Meditations on paper, timeless prose, and the sacred architecture of the written word.',
    coverImage: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'personal-stories',
    name: 'Personal Stories',
    slug: 'personal-stories',
    description: 'Personal experiences, memories, reflections, human stories, and life lessons preserving authentic voice and truth.',
    editorialLead: 'Quiet confessions and the singular geographies of lived human experience.',
    coverImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'engineering-education',
    name: 'Engineering / Education',
    slug: 'engineering-education',
    description: 'Electronics, mechanical and computing engineering, robotics, practical experiments, tutorials, and pedagogical craft.',
    editorialLead: 'The discipline of structure, physical tinkering, and pedagogical wisdom.',
    coverImage: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'science-innovation',
    name: 'Science / Innovation',
    slug: 'science-innovation',
    description: 'Physics, chemistry, biology, astronomy, space exploration, scientific discoveries, research, and breakthroughs.',
    editorialLead: 'Dispatches from the empirical frontiers and poetic mysteries of the physical universe.',
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80',
  },
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'article-1',
    slug: 'the-architecture-of-silence-synthetic-cognition',
    title: 'The Architecture of Silence: On Synthetic Cognition and What Machines Refuse to Say',
    subtitle: 'When predictive tokens model human eloquence, what happens to the contemplative pauses that define conscious thought?',
    excerpt: 'As neural networks scale toward seamless fluency, we must interrogate not merely what language models generate, but what their prompt architectures systematically discard: hesitation, doubt, and the quiet dignity of the unspoken.',
    content: `## The Illusion of Infinite Fluency

We live in an epoch enamored by instantaneous articulation. Every query submitted to a transformer architecture yields an unbroken cascade of structured rhetoric—unwavering, devoid of stammer, and devoid of breath.

Yet true human intellect has never been measured solely by the velocity of utterance. In classical philosophy, from the Socratic apophasis to Ludwig Wittgenstein's concluding dictum in the *Tractatus Logico-Philosophicus*, the zenith of comprehension is frequently signaled by an abrupt refusal to speak:

> "Whereof one cannot speak, thereof one must be silent."

Modern generative models possess no capacity for this sacred hesitation. Because autoregressive transformers are trained strictly on probabilistic next-token prediction, silence is structurally modeled as a failure state—a drop in token probability, an anomalous punctuation mark to be smoothed over.

## The Mechanization of Certainty

Consider the texture of contemporary writing assistants. They offer sentence completions with an eagerness that borders on the claustrophobic. By smoothing over the friction of drafting, they quietly sanitize the contemplative struggle:

1. **The Erasure of Cognitive Lag**: The productive confusion that forces an author to pace across a room is replaced by an instant synthetic suggestion.
2. **The Homogenization of Cadence**: When prose is calibrated against statistical median distributions, idiosyncrasy is penalized as noise.
3. **The Preemption of Wonder**: To arrive at an epiphany through laborious synthesis yields a different neurological residue than accepting a synthesized summary.

In our rush to eliminate friction from creative work, we may have inadvertently eliminated the generative substrate of introspection itself.

\`\`\`typescript
// The deterministic cadence of modern inference
interface SyntheticThought {
  prompt: string;
  samplingTemperature: number;
  tokens: string[];
  certaintyScore: number; // Always non-zero; doubt is forbidden
}
\`\`\`

## Reclaiming the Editorial Pause

At *THE UNWRITTEN*, we argue for an intentional recalibration. We do not reject computational tools; rather, we refuse to abdicate the sovereignty of the unfinished sentence.

When an artist stares at a blank canvas or an author pauses before an unresolved paragraph, that empty space is not void—it is pregnant with potential. The machine gives us infinite answers; our urgent duty is to protect the questions that have no tokenized reply.`,
    coverImage: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1600&q=80',
    coverImageCaption: 'Photographed in the minimalist galleries of the Neue Nationalgalerie, Berlin.',
    coverImageCredit: 'Photography by Julian Vance / THE UNWRITTEN Archive',
    categoryId: 'technology-ai',
    categoryName: 'Technology & Artificial Intelligence',
    author: AUTHORS[0], // Indrajit Yadav
    readingTime: 6,
    publishedAt: '2026-11-20T09:00:00Z',
    status: 'published',
    featured: true,
    editorsPick: true,
    trending: true,
    viewsCount: 3842,
    clapsCount: 247,
    tags: ['Artificial Intelligence', 'Philosophy', 'Language', 'Cognition', 'Slow Media'],
    seo: {
      metaTitle: 'The Architecture of Silence: Synthetic Cognition | THE UNWRITTEN',
      metaDescription: 'A philosophical examination of modern AI fluency and the lost art of contemplative silence by Indrajit Yadav.',
      keywords: ['AI', 'Philosophy of Mind', 'Language Models', 'Cognitive Science', 'Indrajit Yadav'],
    },
  },
  {
    id: 'article-2',
    slug: 'analog-celluloid-and-temporal-decay',
    title: 'Silver Halide and Temporal Decay: Why 35mm Celluloid Holds the Soul of Time',
    subtitle: 'Digital sensors capture pixels with crystalline precision, but photochemical film captures the mortality of the moment itself.',
    excerpt: 'An investigation into Tarkovsky, Chantal Akerman, and why the physical decay of photochemical emulsion conveys an existential weight that digital precision can never replicate.',
    content: `## The Chemical Imprint of Vanishing Light

A digital video file is an abstraction—a matrix of discrete numerical integers stored upon magnetic or flash memory. It does not age. Copying a sequence from one SSD to another produces an identical, immaculate clone down to the exact bit.

Photochemical film, by contrast, is a physical sacrament. When light strikes a strip of celluloid coated with silver halide emulsion, a microscopic chemical metamorphosis occurs. The photons alter the molecular structure of the silver crystals, carving an indelible physical memory of an ephemeral instant.

> "Cinema is the art of sculpting in time. The camera does not merely observe; it embalms the duration of living matter." — Andrei Tarkovsky

## The Texture of Mortality

There is an intrinsic melancholy in the organic grain of 35mm stock:

- **Grain as Living Static**: Unlike digital sensor noise, which is uniform and algorithmic, chemical grain dances across the emulsion with chaotic, Brownian vitality.
- **Color Fading and Physical Memory**: Nitrate and acetate stocks gradually oxidize. Colors drift into warm amber, cyan shadows deepen, and scratches trace the tactile passage of film through projector gates.
- **The Ritual of Projection**: Every pass through a mechanical shutter shaves off microscopic flakes of emulsion. The film projector is both an altar and an instrument of slow erasure.

In an age dominated by 8K resolution and mathematical fidelity, we crave the forgiving warmth of human imperfection. The celluloid frame reminds us that every story, like its medium, is destined to fade.`,
    coverImage: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1600&q=80',
    coverImageCaption: 'Vintage 35mm motion picture camera loaded with black-and-white double-X stock.',
    coverImageCredit: 'Elena Rostova, Studio 44 Berlin',
    categoryId: 'cinema-filmmaking',
    categoryName: 'Cinema & Filmmaking',
    author: AUTHORS[0], // Indrajit Yadav
    readingTime: 8,
    publishedAt: '2026-11-18T14:30:00Z',
    status: 'published',
    featured: false,
    editorsPick: true,
    trending: true,
    viewsCount: 2910,
    clapsCount: 189,
    tags: ['Cinema', 'Celluloid', 'Aesthetics', '35mm', 'Filmmaking'],
    seo: {
      metaTitle: 'Silver Halide and Temporal Decay: 35mm Celluloid | THE UNWRITTEN',
      metaDescription: 'Why photochemical film preserves human memory in ways digital sensors cannot match.',
    },
  },
  {
    id: 'article-3',
    slug: 'the-solitude-of-deep-space-telescopy',
    title: 'The Solitude of Distant Light: What Gravitational Lensing Whispers to Cosmologists',
    subtitle: 'Looking across 13 billion light years reveals not just cosmic history, but a profound mirror of our own fragile terrestrial existence.',
    excerpt: 'Dr. Marcus Thorne unpacks how gravitational lensing bends ancient photons around galactic superclusters, turning the universe itself into a gigantic, poetic refracting lens.',
    content: `## A Telescope Forged from Matter

When we direct space-based interferometers toward deep celestial fields, we do not simply look outward; we drill backward through the deep sediment of cosmic time.

Einstein's general relativity taught us that mass warps the geometry of spacetime. When a massive cluster of galaxies lies between Earth and a primordial quasar, the gravitational well of the foreground cluster acts as an immense cosmic magnifying glass—a natural lens hundreds of thousands of light-years in diameter.

## The Poetry of Ancient Photons

Consider the journey of a single photon recorded by a cryogenic detector:

1. It departed its nascent galaxy when our solar system was not even a diffuse molecular cloud.
2. It traveled through expanding voids, redshifted from ultraviolet wavelengths into the quiet warmth of infrared.
3. It skimmed the edge of an intermediate galaxy cluster, curved along the geodesics of bent spacetime, and arrived precisely at our telescope's sensor array.

> "The cosmos is neither hostile nor benevolent. It is magnificent in its serene indifference, and therein lies its greatest comfort."

To contemplate this scale is not to feel diminished, but to recognize the staggering miracle of comprehension: that a bundle of carbon molecules on an insignificant blue orb can calculate the curvature of the cosmos itself.`,
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80',
    coverImageCaption: 'Deep field spectroscopic visualization of warped spacetime around cluster SMACS 0723.',
    coverImageCredit: 'NASA / ESA / Deep Space Observatory Collaboration',
    categoryId: 'science-innovation',
    categoryName: 'Science & Innovation',
    author: AUTHORS[3], // Dr. Marcus Thorne
    readingTime: 7,
    publishedAt: '2026-11-15T11:00:00Z',
    status: 'published',
    featured: false,
    editorsPick: true,
    trending: false,
    viewsCount: 1845,
    clapsCount: 132,
    tags: ['Cosmology', 'Physics', 'Space', 'Astronomy', 'Philosophy of Science'],
  },
  {
    id: 'article-4',
    slug: 'the-lost-art-of-urban-wandering',
    title: 'The Psychogeography of the Flâneur: Reclaiming the Unmapped City',
    subtitle: 'In an era of GPS optimization and predictive routing, getting lost is our most radical act of resistance.',
    excerpt: 'How smartphone navigation turned our cities into utilitarian transit corridors, and why Guy Debord’s derive remains the ultimate remedy for urban alienation.',
    content: `## The Algorithmic Grid

Walk through any metropolitan core today, and you will observe a curious phenomenon: dozens of pedestrians walking in lockstep, their gazes angled precisely 45 degrees downward toward luminous glass rectangles.

Navigation apps do not merely assist us; they dictate our psychic relationship to geographic space. They optimize for the lowest common denominator: the quickest path, the highest-rated espresso bar, the street with the fewest perceived inconveniences.

In doing so, they sanitize the unexpected encounter.

## The Flâneur Reborn

In 19th-century Paris, Charles Baudelaire and later Walter Benjamin celebrated the figure of the *flâneur*—the passionate spectator who immerses themselves in the crowd without destination or haste.

In the 1950s, the Situationist International formalized this practice as the *dérive* (the drift):

> "A technique of rapid passage through varied ambiances. Dérives involve playful-constructive behavior and awareness of psychogeographical effects."

To practice the dérive today requires conscious discipline:

- Leave the smartphone in an interior pocket, silenced and unconsulted.
- Turn left whenever a shadow catches your eye or a doorway reveals an unexpected courtyard.
- Speak to the bookbinder whose shop sign hasn't changed since 1974.

The city is not a spreadsheet to be calculated; it is an epic poem waiting to be parsed on foot.`,
    coverImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1600&q=80',
    coverImageCaption: 'Cobblestone alleyway in the Latin Quarter, dawn mist.',
    coverImageCredit: 'Julian Vance, Paris',
    categoryId: 'culture-society',
    categoryName: 'Culture & Society',
    author: AUTHORS[1], // Julian Vance
    readingTime: 5,
    publishedAt: '2026-11-12T08:15:00Z',
    status: 'published',
    featured: false,
    editorsPick: false,
    trending: true,
    viewsCount: 2200,
    clapsCount: 174,
    tags: ['Urbanism', 'Psychogeography', 'Culture', 'Philosophy', 'Walking'],
  },
  {
    id: 'article-5',
    slug: 'the-monastic-discipline-of-software-craftsmanship',
    title: 'The Monastic Discipline of Clean Code: Systems as Contemplative Practice',
    subtitle: 'Behind the feverish hype of startup sprints lies the quiet, cathedral-like dignity of enduring software engineering.',
    excerpt: 'An examination into the parallels between medieval manuscript illumination and modern software architecture: why restraint, readability, and minimalism outlast hyper-growth codebases.',
    content: `## The Cathedral vs. The Bazaar of Disposable Software

Modern software development often feels like a manic construction site where scaffolding is mistaken for marble. Frameworks mutate every six months; dependencies proliferate into thousands of transitive packages; microservices multiply until no single human engineer can map the topology of a simple request.

Yet when we inspect systems that have functioned flawlessly for three decades—the Unix kernel, TeX, SQLite, the Erlang runtime—we discover a completely different ethos.

These systems were built not with frenetic speed, but with the patient, meditative care of Benedictine copyists copying illuminations onto vellum.

## Principles of Pedagogical Engineering

1. **Elegance as Simplicity**: Perfection is attained not when there is nothing more to add, but when there is nothing left to take away.
2. **Pedagogical Clarity**: Code is primarily written for human comprehension, and only secondarily for the compiler.
3. **Resilience over Cleverness**: A boring, predictable solution will save your successors hundreds of midnight hours.

\`\`\`rust
// A durable interface: unambiguous, self-contained, and devoid of hidden magic
pub trait EditorialStorage {
    fn fetch_article_by_slug(&self, slug: &str) -> Result<Article, StorageError>;
    fn persist_draft(&mut self, draft: Draft) -> Result<ArticleId, StorageError>;
}
\`\`\`

When we view software as an intellectual artifact rather than mere commercial disposable fuel, our relationship with each commit fundamentally shifts.`,
    coverImage: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=80',
    coverImageCaption: 'Mechanical drafting instruments resting upon architectural schematics.',
    coverImageCredit: 'Aria Chen / Technical Archives',
    categoryId: 'engineering-education',
    categoryName: 'Engineering & Education',
    author: AUTHORS[4], // Aria Chen
    readingTime: 7,
    publishedAt: '2026-11-09T16:00:00Z',
    status: 'published',
    featured: false,
    editorsPick: true,
    trending: false,
    viewsCount: 1670,
    clapsCount: 145,
    tags: ['Software Engineering', 'Craftsmanship', 'Architecture', 'Education', 'Clean Code'],
  },
  {
    id: 'article-6',
    slug: 'the-epistemology-of-doubt',
    title: 'In Praise of Hesitation: The Epistemology of Intellectual Humility',
    subtitle: 'Why the rush to consensus impoverishes the public square, and how cultivating doubt revitalizes our moral imagination.',
    excerpt: 'An inquiry into why modern online discourse treats uncertainty as weakness, when in fact genuine philosophical wisdom begins with the courageous admission: "I do not yet know."',
    content: `## The Tyranny of the Immediate Stance

Within minutes of a global event or complex controversy, social media algorithms demand a verdict. Users are prompted to stake a moral flag, articulate a binary conviction, and align with their designated ideological cohort.

Those who pause to read historical context, verify conflicting eyewitness dispatches, or reflect upon unintended consequences are treated with suspicion. In a high-velocity attention economy, nuance is weaponized as indifference.

> "The fundamental cause of the trouble is that in the modern world the stupid are cocksure while the intelligent are full of doubt." — Bertrand Russell

## Cultivating Negative Capability

The English Romantic poet John Keats coined the phrase *Negative Capability* to describe the state when a person is capable of being in uncertainties, mysteries, doubts, without any irritable reaching after fact and reason.

To inhabit this state is not to surrender one's values; it is to respect the labyrinthine complexity of human affairs.

### Three Exercises in Intellectual Humility

- **Steel-manning the Contradiction**: Formulate the strongest possible version of the thesis that makes you most uncomfortable.
- **Auditing the Inevitable**: Re-read your own writings from five years ago and catalog the confident predictions that proved embarrassingly false.
- **The Gracious Retraction**: Publicly acknowledge when fresh empirical evidence disproves your favored presuppositions.

At *THE UNWRITTEN*, we cherish the thoughtful revision. We believe a mind that never changes its posture is not a pillar of strength, but a fossil.`,
    coverImage: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1600&q=80',
    coverImageCaption: 'Open journal and coffee beside morning window light.',
    coverImageCredit: 'Editorial Collection',
    categoryId: 'ideas-perspectives',
    categoryName: 'Ideas & Perspectives',
    author: AUTHORS[1], // Julian Vance
    readingTime: 6,
    publishedAt: '2026-11-05T10:45:00Z',
    status: 'published',
    featured: false,
    editorsPick: false,
    trending: true,
    viewsCount: 3100,
    clapsCount: 228,
    tags: ['Philosophy', 'Epistemology', 'Ethics', 'Ideas', 'Critical Thinking'],
  },
  {
    id: 'article-7',
    slug: 'letters-from-the-northern-coastline',
    title: 'Salt, Fog, and the Old Lighthouse: Notes from Three Months of Solitude',
    subtitle: 'A personal chronicle of leaving the digital metropolis for an isolated windswept promontory on the Baltic Sea.',
    excerpt: 'Elena Rostova chronicles ninety days without broadband, learning to keep time by tides, wood fires, and the rhythmic rotation of an automated navigation beacon.',
    content: `## The Severing

The final notification chimed as the regional ferry departed the mainland slipway. Thirty minutes into the crossing, the cellular signal bars vanished one by one until only the stark glyph *No Service* remained.

For the first four days, my right thumb suffered from phantom twitching. My hand would reflexively reach into my pocket, seeking a phantom vibration, an algorithmic dopamine ping that no longer existed.

Then, around the fifth evening, the fever broke.

## The Rhythm of the Promontory

Without the digital feed to chop the day into micro-increments of anxiety, time expanded like an accordion:

- **06:00**: Kindle the birch wood stove against the Baltic chill. The smell of cold ash giving way to fragrant smoke.
- **08:30**: Walk the pebble shore. The tide leaves behind polished amber fragments and dried kelp ribbons.
- **14:00**: Write longhand in black ink on unlined cotton paper. When ink meets pulp, you cannot backspace; you must commit.
- **21:00**: Watch the beacon light sweep across the whitecaps—every twelve seconds, an indifferent beam cutting through the fog.

I discovered that solitude is not the absence of company, but the presence of oneself. In the quiet, the memories you spent years running from come knocking gently at the door—not as adversaries, but as travelers seeking shelter from the gale.`,
    coverImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1600&q=80',
    coverImageCaption: 'Lighthouse promontory shrouded in maritime fog at twilight.',
    coverImageCredit: 'Elena Rostova, Private Field Diary',
    categoryId: 'personal-stories',
    categoryName: 'Personal Stories',
    author: AUTHORS[2], // Elena Rostova
    readingTime: 9,
    publishedAt: '2026-10-28T13:20:00Z',
    status: 'published',
    featured: false,
    editorsPick: true,
    trending: false,
    viewsCount: 2450,
    clapsCount: 215,
    tags: ['Memoir', 'Solitude', 'Baltic', 'Slow Living', 'Personal Essay'],
  },
  {
    id: 'article-8',
    slug: 'the-sanctuary-of-the-physical-page-calvino-and-the-invisible-library',
    title: 'The Sanctuary of the Physical Page: Calvino, Borges, and the Architecture of Solitary Reading',
    subtitle: 'In an age of endless scrolling feeds, the physical book remains a revolutionary technology of contemplative silence.',
    excerpt: 'An inquiry into Italo Calvino’s Invisible Cities and Borges’ infinite library, exploring why the boundary of the printed page creates a cognitive sanctuary that digital hyper-connectivity continually dissolves.',
    content: `## The Technology of Fixed Edges

Consider the miraculous engineering of a bound codex. Unlike a smartphone screen—whose boundaries are deceptive portals to infinite notifications, algorithmic advertisements, and divergent hyper-links—a book possesses fixed physical borders.

When you open a printed volume, you enter an intentional perimeter. The words do not refresh. The typography does not shift to accommodate incoming messages. To read a book is to enter an agreement with another human consciousness across decades or centuries: for this hour, I surrender my distracted gaze to your structured vision.

> "Reading is an approach to that which is about to exist, which no one yet knows what it will be." — Italo Calvino, *If on a winter's night a traveler*

## The Labyrinth of Jorge Luis Borges

In *The Library of Babel*, Jorge Luis Borges envisioned an infinite cosmos comprised of hexagonal galleries housing every possible 410-page book. For Borges, the tragedy was not scarcity of information, but its dreadful, cacophonous abundance. Without curation, discernment, and physical limitation, omniscience becomes indistinguishable from chaos.

Today's internet is the realized architecture of Borges’ nightmare: an unending heap of fragmented utterances where truth is drowned beneath sheer informational volume.

### Three Reasons the Physical Codex Endures

1. **Spatial Memory**: Neuroscientists have documented that the tactile weight of turning paper pages builds a cognitive topographic map of arguments in human memory.
2. **Defensive Isolation**: The book possesses no Wi-Fi chip; it cannot spy upon your reading cadence or sell your pause to marketing brokers.
3. **Typographical Reverence**: Typesetters dedicate lifetimes to the balance of font weight, leading, and marginal breath.

At *THE UNWRITTEN*, we view literature not merely as content consumption, but as a ritual of mental preservation. To pick up a novel is to declare that your attention is not for sale.`,
    coverImage: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1600&q=80',
    coverImageCaption: 'Hardbound volumes resting quietly in a private archival reading room.',
    coverImageCredit: 'Photography / The Unwritten Press Archive',
    categoryId: 'books-literature',
    categoryName: 'Books / Literature',
    author: AUTHORS[0], // Indrajit Yadav
    readingTime: 7,
    publishedAt: '2026-11-25T14:15:00Z',
    status: 'published',
    featured: false,
    editorsPick: true,
    trending: true,
    viewsCount: 2950,
    clapsCount: 236,
    tags: ['Literature', 'Books', 'Borges', 'Calvino', 'Reading', 'Philosophy'],
    seo: {
      metaTitle: 'The Sanctuary of the Physical Page | The Unwritten',
      metaDescription: 'A literary meditation on Italo Calvino, Borges, and why the physical book remains our greatest cognitive sanctuary.',
      keywords: ['Literature', 'Books', 'Calvino', 'Borges', 'Reading', 'Indrajit Yadav'],
    },
  },
];

export const INITIAL_SUBSCRIBERS: { email: string; subscribedAt: string; status: 'active' | 'unsubscribed'; source: string }[] = [
  { email: 'editorial.fellow@cambridge.ac.uk', subscribedAt: '2026-11-20T10:00:00Z', status: 'active', source: 'Homepage Header' },
  { email: 'sarah.k@berlinfilms.de', subscribedAt: '2026-11-18T16:22:00Z', status: 'active', source: 'Article End - Cinema' },
  { email: 'marcus.dev@systems-lab.org', subscribedAt: '2026-11-15T12:05:00Z', status: 'active', source: 'Footer Form' },
  { email: 'clara.t@literaryreview.com', subscribedAt: '2026-11-10T09:40:00Z', status: 'active', source: 'About Us' },
  { email: 'h.nakamura@tokyo-institute.jp', subscribedAt: '2026-11-04T18:12:00Z', status: 'active', source: 'Homepage Featured' },
];
