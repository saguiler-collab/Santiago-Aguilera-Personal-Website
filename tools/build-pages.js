#!/usr/bin/env node
/**
 * Generates the section landing pages and detail pages for the site.
 *
 * Every .dc.html page here shares ~95% of its structure (head/meta, helmet, rail,
 * nav, hero, reveal + stagger observers, ink CTA band, footer). Hand-maintaining
 * ~23 near-identical files would guarantee drift, so they're generated from the
 * PAGES spec below. Edit the spec (or this template) and re-run:
 *
 *     node tools/build-pages.js
 *
 * Hand-written pages (Home, About, Academics, Research, Curiosities, Media,
 * SiteNav, SymbolRail) are NOT touched by this script.
 *
 * Content note: where a real detail wasn't known at build time the copy says so
 * plainly ("Waiting on details") rather than inventing achievements. This is a
 * real person's portfolio going to universities.
 */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
/* Every .dc.html lives here, pages and shared components alike, because the runtime
   resolves <dc-import name="X"> against one directory. index.html is the exception:
   a static host serves it for "/", so it is written to the root with its paths
   un-relativised. See the block that generates it. */
const PHOTO_MANIFEST = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, "../assets/photos/manifest.json"), "utf8")); }
  catch (e) { return {}; }
})();

const PAGES_DIR = path.join(ROOT, "pages");
/* The design system is referenced two ways and they are not the same string any more.
   DS_DIR is where it is on disk, relative to the repo root. DS is how a page links to
   it, and the generated pages live one level down in pages/, so it needs the walk-up.
   index.html strips that back off when it is written to the root. */
const DS_DIR = "_ds/santiago-aguilera-design-system-9830153d-9277-4c73-8263-d161c385797f";
const DS = "../" + DS_DIR;
const NS = "SantiagoAguileraDesignSystem_983015";

/**
 * The public origin, e.g. "https://santiagoaguilera.com" (no trailing slash).
 *
 * Setting this turns on <link rel="canonical">, absolute og:url / og:image, and
 * sitemap.xml. While it is empty those are omitted entirely: a canonical tag
 * pointing at the wrong host actively hurts search ranking, so saying nothing is
 * safer than guessing at the Vercel domain before it exists.
 */
const SITE_ORIGIN = "https://santiaguilera-personalwebsite.vercel.app";

/* Profile links live in assets/site-config.js so all ~30 pages share one list.
   see the comment there. Pages read window.SA_SOCIALS at render time. */

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const attr = (s) => esc(s).replace(/"/g, "&quot;");

/* ---------------------------------------------------------------- spec ---- */

const SECTION_LINKS = [
  { label: "About", href: "About.dc.html" },
  { label: "Academics", href: "Academics.dc.html" },
  { label: "Research & projects", href: "Research.dc.html" },
  { label: "Leadership & service", href: "Leadership.dc.html" },
  { label: "Activities", href: "Activities.dc.html" },
  { label: "Music & Drums", href: "Drums.dc.html" },
  { label: "Curiosities", href: "Curiosities.dc.html" },
  { label: "Media", href: "Media.dc.html" },
  { label: "Contact", href: "Contact.dc.html" }
];

// siblings shown in each page's footer + "more in this section" strip
const GROUPS = {
  about: { title: "Places", items: [
    { label: "Mexico", href: "Place-Mexico.dc.html" },
    { label: "Colombia", href: "Place-Colombia.dc.html" },
    { label: "Panama", href: "Place-Panama.dc.html" },
    { label: "Trinidad & Tobago", href: "Place-Trinidad.dc.html" },
    { label: "Pennsburg, Pennsylvania", href: "Place-UnitedStates.dc.html" }
  ]},
  academics: { title: "Academics", items: [
    { label: "International School of Port of Spain", href: "Academics-ISPS.dc.html" },
    { label: "Perkiomen School", href: "Academics-Perkiomen.dc.html" },
    { label: "Exeter Summer", href: "Academics-ExeterSummer.dc.html" },
    { label: "Computational Biology at Carnegie Mellon University", href: "Academics-CompBio.dc.html" }
  ]},
  research: { title: "Research", items: [
    { label: "CellAtlas GBM", href: "Research-CellAtlas.dc.html" },
    { label: "SanaSanita", href: "Research-MedicalApp.dc.html" },
    { label: "Venezuelan Immigration", href: "Research-Venezuela.dc.html" },
    { label: "CSR-x", href: "Research-CSRx.dc.html" }
  ]},
  leadership: { title: "Leadership & service", items: [
    { label: "HOSA", href: "Leadership-HOSA.dc.html" },
    { label: "Model UN", href: "Leadership-MUN.dc.html" },
    { label: "GVMUN", href: "Leadership-GVMUN.dc.html" },
    { label: "Student Council / Senate", href: "Leadership-StudentCouncil.dc.html" },
    { label: "Hospital Shadowing", href: "Leadership-Shadowing.dc.html" },
    { label: "Volunteering", href: "Leadership-Volunteering.dc.html" },
    { label: "The Perkiomenite", href: "Leadership-Perkiomenite.dc.html" }
  ]},
  activities: { title: "Activities", items: [
    { label: "Swimming", href: "Activities-Swimming.dc.html" },
    { label: "Weightlifting", href: "Activities-Weightlifting.dc.html" },
    { label: "Running", href: "Activities-Running.dc.html" }
  ]},
  drums: { title: "Music & Drums", items: [
    { label: "SonoArte", href: "Drums-SonoArte.dc.html" },
    { label: "Beyond the kit", href: "Drums-Instruments.dc.html" },
    { label: "AP Vybz", href: "Drums-APVybz.dc.html" },
    { label: "ISPS School Musicals", href: "Drums-Musicals.dc.html" },
    { label: "MYP e-Portfolio", href: "Drums-MYPPortfolio.dc.html" },
    { label: "Rock band at Perkiomen", href: "Drums-Rockband.dc.html" }
  ]},
  curiosities: { title: "Curiosities", items: [
    { label: "Literature", href: "Curiosities-Literature.dc.html" },
    { label: "Music", href: "Curiosities-Music.dc.html" },
    { label: "Video Games", href: "Curiosities-Videogames.dc.html" }
  ]}
};

/* Each section carries its own palette, so the site is not one colour end to end and
   you can tell where you are from across the room. Four of them are real brands:
   Perkiomen purple and gold, ISPS navy and cyan, SanaSanita teal, and a violet
   "Atlas" for the computational work. A reader can override all of it from the nav. */
const SECTION_PALETTE = {
  about: "sky", academics: "perkiomen", research: "atlas",
  leadership: "isps", activities: "noir", drums: "ferrari", curiosities: "gilt"
};
const PAGE_PALETTE = {
  "Academics-ISPS.dc.html": "isps",
  "Academics-Perkiomen.dc.html": "perkiomen",
  "Academics-ExeterSummer.dc.html": "exeter",
  "Academics-CompBio.dc.html": "cmu",
  "Research-CellAtlas.dc.html": "atlas",
  "Research-MedicalApp.dc.html": "sana",
  "Research-Venezuela.dc.html": "sky",
  "Research-CSRx.dc.html": "csrx",
  "Curiosities-Videogames.dc.html": "arcade"
};
const paletteFor = (p) => PAGE_PALETTE[p.file] || SECTION_PALETTE[p.section] || "library";

/* A page that is mostly a "still being written" note is thin content. Left in the
   index it drags on the whole site's quality signal, and it is a poor thing for an
   admissions officer to land on from a search result. So those pages carry
   noindex,follow and stay out of sitemap.xml.

   The test is the prose the page actually has, not a hand-kept list, so a page
   re-enters the index by being written rather than by someone remembering to take
   it off a list. `follow` because the links on them should still count. */
const PROSE_MIN_WORDS = 70;
const proseWords = (p) => [p.intro, ...(p.body || []), ...(p.steps || []).map((x) => x.body || x)]
  .filter((x) => typeof x === "string")
  .join(" ").split(/\s+/).filter(Boolean).length;
const isThin = (p) => Boolean(p.tbd) && proseWords(p) < PROSE_MIN_WORDS;

/* A place page takes its country's flag colors as the accent, over the section's
   palette. Set on the root so the whole page follows, the scroll rail included. */
const PAGE_COUNTRY = {
  "Place-Mexico.dc.html": "mexico",
  "Place-Colombia.dc.html": "colombia",
  "Place-Panama.dc.html": "panama",
  "Place-Trinidad.dc.html": "trinidad",
  "Place-UnitedStates.dc.html": "usa"
};

const TBD = "To be added";

const PAGES = [
  /* ---------------------------------------------------------- landings ---- */
  {
    file: "Leadership.dc.html", section: "leadership", kind: "landing",
    eyebrow: "Leadership & service", title: "What I organize",
    lede: "A club I started, a newsroom I run, and service hours.",
    desc: "HOSA, GVMUN, hospital shadowing, volunteering, and the Perkiomenite.",
    intro: "These are things I took on myself. I started the HOSA chapter at Perkiomen because the school did not have one. I direct the journalism team at GVMUN and lead the school paper. The rest is service work and student government.",
    cards: [
      { eyebrow: "Founder & President", title: "HOSA", href: "Leadership-HOSA.dc.html", body: "Founded Perkiomen's chapter to create opportunities for students interested in healthcare." },
      { eyebrow: "Delegate", title: "Model UN", href: "Leadership-MUN.dc.html", body: "Representing Nigeria in SPECPOL at Princeton, and Eagle MUNC." },
      { eyebrow: "Director of Journalism", title: "GVMUN", href: "Leadership-GVMUN.dc.html", body: "Six articles on world issues, published to the Global Virtual Model United Nations newsletter. Read them all." },
      { eyebrow: "Student government", title: "Student Council / Senate", href: "Leadership-StudentCouncil.dc.html", body: "Representing classmates at ISPS, and student government at Perkiomen." },
      { eyebrow: "Clinical", title: "Hospital Shadowing", href: "Leadership-Shadowing.dc.html", body: "Eleven days at a public pediatric hospital in Veracruz." },
      { eyebrow: "Service", title: "Volunteering", href: "Leadership-Volunteering.dc.html", body: "Community work, in and out of school." },
      { eyebrow: "Co-Editor-in-Chief", title: "The Perkiomenite", href: "Leadership-Perkiomenite.dc.html", body: "Leading and writing for the school paper." }
    ],
    slots: [{ key: "leadership-hero", ratio: "1600 / 1200", label: "With fellow students in the gym" }],
    next: { title: "The work behind it", lede: "Research and projects, in detail.", href: "Research.dc.html", label: "See the research" }
  },
  {
    file: "Activities.dc.html", section: "activities", kind: "landing",
    eyebrow: "Activities", title: "Swimming, lifting, running",
    lede: "Swimming, lifting and running. Music has its own section.",
    desc: "Varsity swimming, Olympic weightlifting, and road racing.",
    intro: "I swim varsity at Perkiomen. I started lifting in August 2024, and I started running in Trinidad and still do. Music has its own section, Music & Drums.",
    cards: [
      { eyebrow: "Varsity", title: "Swimming", href: "Activities-Swimming.dc.html", body: "Varsity at Perkiomen, and a Most Improved award." },
      { eyebrow: "Olympic lifting", title: "Weightlifting", href: "Activities-Weightlifting.dc.html", body: "Training since August 2024, and my numbers." },
      { eyebrow: "Road racing", title: "Running", href: "Activities-Running.dc.html", body: "The RBC Race for the Kids 15K, three years running, and years of 5Ks across Trinidad." }
    ],
    slots: [{ key: "activities-hero", ratio: "1050 / 1400", label: "In the Perkiomen weight room" }],
    next: { title: "What I do with the rest of it", lede: "Languages, manga, and whatever the group is playing.", href: "Curiosities.dc.html", label: "See the curiosities" }
  },

  /* ------------------------------------------------------------ places ---- */
  {
    file: "Place-Mexico.dc.html", section: "about", parent: { label: "About", href: "About.dc.html" },
    eyebrow: "About · Mexico", title: "Monterrey", lede: "Nuevo León, Mexico. From 2011, age three.",
    desc: "Monterrey, Nuevo León. AIM and LICEO, and the city I measure every other place against.",
    intro: "We moved to Monterrey in 2011, when I was three. It is the first place I remember. I went to AIM first and then to LICEO.",
    body: ["It is still the city I compare every other place to."],
    media: [
      {
        "title": "Dressing up",
        "body": [
          "Two costumes from Monterrey: a pirate, and the Halloween zombie at the top of this page."
        ],
        "slots": [
          "mx-4"
        ]
      },
      {
        "title": "Back in Mexico",
        "slots": [
          "mx-5",
          "mx-6"
        ],
        "gallery": true
      }
    ],
    facts: [["Years", "2011 onward"], ["Schools", "AIM, then LICEO"], ["Language", "Spanish"]],
    slots: [
      { key: "mx-7", ratio: "825 / 1100", label: "Halloween in Monterrey, as a zombie" },
      { key: "mx-1", ratio: "4 / 3", label: "Monterrey" },
      { key: "mx-2", ratio: "1 / 1", label: "AIM or LICEO" },
      { key: "mx-3", ratio: "4 / 3", label: "Family in Monterrey" },
      { key: "mx-5", ratio: "1454 / 2576", label: "Inside a church in Mexico" },
      { key: "mx-6", ratio: "1200 / 1600", label: "Back home in Mexico, summer 2026" },
      { key: "mx-4", ratio: "3 / 4", label: "Dressed up as a pirate" }
    ],
    next: { title: "Next: Colombia", lede: "Altitude, and a second accent in the same language.", href: "Place-Colombia.dc.html", label: "Go to Colombia" }
  },
  {
    file: "Place-Colombia.dc.html", section: "about", parent: { label: "About", href: "About.dc.html" },
    eyebrow: "About · Colombia", title: "Bogotá", lede: "Colombia. December 2016, age eight.",
    desc: "Bogotá, Colombia. Colegio Tilata in La Calera, altitude, and a second accent.",
    intro: "We moved to Bogotá in December 2016, when I was eight. I went to Colegio Tilatá in La Calera, just outside the city.",
    media: [
      {
        "title": "Arriving at altitude",
        "body": [
          "Bogotá sits at 2,640 meters, and running felt different at that altitude. We arrived in December 2016, when I was eight."
        ]
      },
      {
        "title": "Colegio Tilatá",
        "body": [
          "I went to Colegio Tilatá, in La Calera, just outside the city, in the gray uniform you can see here."
        ],
        "slots": ["co-9"]
      },
      {
        "title": "Spanish in Colombia",
        "body": [
          "The Spanish in Colombia sounded different from the Spanish I grew up with. The accent and the slang changed, and I had to change with them."
        ]
      },
      {
        "title": "Where my Venezuela paper started",
        "body": [
          "Bogotá is also where I first saw Venezuelan migration up close. It was in the news and on the streets. In my brother's classroom, some of his classmates were refugees. Years later, in Trinidad, it became my research paper."
        ]
      },
      {
        "title": "Out of the city",
        "slots": [
          "co-4",
          "co-5",
          "co-10",
          "co-6",
          "co-7",
          "co-8"
        ],
        "gallery": true
      }
    ],
    facts: [["Arrived", "December 2016"], ["School", "Colegio Tilata, La Calera"], ["Altitude", "2,640 m"], ["Age", "Eight to ten"]],
    slots: [
      { key: "co-11", ratio: "1200 / 1600", label: "On a balcony in the hills, in the Tilatá shirt" },
      { key: "co-9", ratio: "720 / 960", label: "With my brother, ready for school in our Colegio Tilatá uniforms" },
      { key: "co-10", ratio: "1200 / 1600", label: "Lying on a bronze goat above a canyon" },
      { key: "co-4", ratio: "3 / 4", label: "Riding a mammoth at the dinosaur park" },
      { key: "co-5", ratio: "3 / 4", label: "Face to face with a T. rex, map guide in hand" },
      { key: "co-6", ratio: "8 / 7", label: "Life jacket on, ready for the canoe" },
      { key: "co-7", ratio: "3 / 2", label: "Outside the shelter we built" },
      { key: "co-1", ratio: "4 / 3", label: "Bogotá" },
      { key: "co-2", ratio: "1 / 1", label: "Colegio Tilata" },
      { key: "co-3", ratio: "4 / 3", label: "La Calera" },
      { key: "co-8", ratio: "2 / 3", label: "With an alpaca and its keeper in the Andes, Peru" }
    ],
    next: { title: "Next: Panama", lede: "Where I started playing drums.", href: "Place-Panama.dc.html", label: "Go to Panama" }
  },
  {
    file: "Place-Panama.dc.html", section: "about", parent: { label: "About", href: "About.dc.html" },
    eyebrow: "About · Panama", title: "Ciudad de Panamá", lede: "Panama. July 2019, age ten.",
    desc: "Ciudad de Panamá. The International School of Panama, and SonoArte, where I started drumming.",
    intro: "I went to the International School of Panama. This is also where I started playing drums, at SonoArte.",
    body: ["I have kept playing drums in every place since. The Music & Drums section tells that story."],
    facts: [["Arrived", "July 2019"], ["School", "International School of Panama"], ["Music", "SonoArte"]],
    slots: [
      { key: "pa-4", ratio: "3 / 4", label: "At the Cerro Ancón nature reserve" },
      { key: "pa-1", ratio: "4 / 3", label: "Ciudad de Panamá" },
      { key: "pa-2", ratio: "1 / 1", label: "SonoArte" },
      { key: "pa-3", ratio: "4 / 3", label: "International School of Panama" }
    ],
    next: { title: "Next: Trinidad & Tobago", lede: "StuCo, and Stronger Together.", href: "Place-Trinidad.dc.html", label: "Go to Trinidad" }
  },
  {
    file: "Place-Trinidad.dc.html", section: "about", parent: { label: "About", href: "About.dc.html" },
    eyebrow: "About · Trinidad & Tobago", title: "Port of Spain", lede: "Trinidad & Tobago. August 2021, age twelve.",
    desc: "Port of Spain. The International School of Port of Spain, Student Council, Stronger Together, and SonoArte online.",
    intro: "We moved to Port of Spain in August 2021, when I was twelve, and I went to the International School of Port of Spain. Schools were coming back from remote learning, and that is where Stronger Together started.",
    media: [
      {
        "title": "Student Council and Stronger Together",
        "body": [
          "I joined Student Council and helped run Stronger Together. It was a student-led initiative to support classmates through the return to in-person school."
        ]
      },
      {
        "title": "The drums carried over",
        "body": [
          "I kept taking lessons with SonoArte, the Panama school, online."
        ]
      },
      {
        "title": "My Personal Project",
        "body": [
          "My Personal Project came from living here. It is a paper on Venezuelan migration to Trinidad and Tobago."
        ]
      },
      {
        "title": "Around Trinidad and Tobago",
        "slots": [
          "tt-4",
          "tt-6",
          "tt-5",
          "tt-8"
        ],
        "gallery": true
      }
    ],
    facts: [["Arrived", "August 2021"], ["School", "International School of Port of Spain"], ["Led", "Student Council · Stronger Together"], ["Music", "SonoArte, online from Panama"], ["Capstone", "Venezuelan migration paper, 2025"]],
    slots: [
      { key: "tt-1", ratio: "4 / 3", label: "Port of Spain" },
      { key: "tt-2", ratio: "1 / 1", label: "ISPS" },
      { key: "tt-3", ratio: "4 / 3", label: "Stronger Together" },
      { key: "tt-7", ratio: "4 / 3", label: "Out in the tall grass, Trinidad" },
      { key: "tt-4", ratio: "4 / 3", label: "On a bench by the water, with the dog" },
      { key: "tt-6", ratio: "465 / 640", label: "A walk with the dog" },
      { key: "tt-5", ratio: "736 / 867", label: "Turning sixteen" },
      { key: "tt-8", ratio: "3 / 4", label: "In the sea with friends, Tobago" }
    ],
    next: { title: "Next: Pennsburg, Pennsylvania", lede: "Boarding at Perkiomen.", href: "Place-UnitedStates.dc.html", label: "Go to the US" }
  },
  {
    file: "Place-UnitedStates.dc.html", section: "about", parent: { label: "About", href: "About.dc.html" },
    eyebrow: "About · Pennsylvania", title: "Pennsburg, Pennsylvania", lede: "Boarding since August 2025. The return after fifteen years.",
    desc: "Boarding at Perkiomen School in Pennsburg, Pennsylvania since August 2025.",
    intro: "Pennsburg, Pennsylvania, is where I board at Perkiomen School. I came back to the United States in August 2025, fifteen years after leaving the country I was born in.",
    media: [
      {
        "title": "Coming back",
        "body": [
          "I came back to the United States in August 2025, at sixteen. I was a newcomer in the country I was born in. Spanish was my first language, and the last time I lived here I was two."
        ]
      },
      {
        "title": "Pennsburg",
        "body": [
          "Pennsburg is the first place I have lived without my family. Health science, HOSA, Model UN, the Perkiomenite, varsity swimming and the rock band are all here. The Perkiomen page has more."
        ]
      },
      {
        "title": "Along the way",
        "slots": [
          "us-8",
          "us-5",
          "us-9",
          "us-4"
        ],
        "gallery": true
      }
    ],
    facts: [["Arrived", "August 2025"], ["Away", "Fifteen years, five countries"], ["School", "Perkiomen School"], ["Born", "Houston, Texas, in 2008"]],
    slots: [
      { key: "us-7", ratio: "854 / 538", label: "With the Perkiomen Panther mascot" },
      { key: "us-2", ratio: "4 / 3", label: "Perkiomen School campus" },
      { key: "us-3", ratio: "1 / 1", label: "Pennsburg, Pennsylvania" },
      { key: "us-5", ratio: "1389 / 1500", label: "The Mexican and American flags, side by side" },
      { key: "us-4", ratio: "3 / 4", label: "Under Cloud Gate, Chicago" },
      { key: "us-8", ratio: "3 / 4", label: "New York, with One World Trade Center behind me" },
      { key: "us-9", ratio: "1060 / 720", label: "By the Manhattan Bridge at night, New York" }
    ],
    next: { title: "The academics", lede: "Two schools, and the work that came out of them.", href: "Academics.dc.html", label: "See the academics" }
  },
  {
    file: "Academics-ISPS.dc.html", section: "academics", parent: { label: "Academics", href: "Academics.dc.html" },
    eyebrow: "Academics · Trinidad & Tobago", title: "International School of Port of Spain", lede: "2021–2025. Student Council, and Stronger Together.",
    desc: "ISPS. Student Council and the Stronger Together initiative.",
    intro: "I went to ISPS from 2021 to 2025, in grades 7 to 10. I was on Student Council and helped start Stronger Together. I also played in AP Vybz, the school's music club, and finished the IB Middle Years Programme.",
    media: [
      {
        "title": "The school",
        "body": [
          "The International School of Port of Spain is a private, not-for-profit, coeducational day school offering Pre-Kindergarten through grade 12. It opened in September 1994, and it is an assisted school of the U.S. Department of State's Office of Overseas Schools.",
          "The year runs on a northern-hemisphere calendar: two semesters, late August to mid-January and mid-January to late June, split into four grading periods."
        ],
        "points": [
          ["Small", "308 students and 47 faculty in 2026."],
          ["Mixed", "56.2% of students come from the receiving state, Trinidad and Tobago, 18.2% are U.S. citizens and 25.6% are from third countries. Students represent Trinidad and Tobago, the USA, the UK, Canada and France."],
          ["Divisions", "113 in elementary, 57 in middle school, 125 in high school and 13 in PreK."]
        ],
        "slots": ["isps-6"]
      },
      {
        "title": "The system I studied in",
        "body": [
          "ISPS is an assisted school of the U.S. State Department, and it offers the IB, AP and the American Diploma. My own years there were the IB Middle Years Programme, grades 7 to 10."
        ],
        "points": [
          ["IB, AP and the American Diploma", "All three are offered in high school."],
          ["Standardized tests", "MAP and the SAT are offered. The ACT is not."],
          ["Accreditation", "NEASC, with a U.S. Principal Officer's representative holding a voting seat on the school board."],
          ["Language", "Spanish is the language offered."]
        ]
      },
      {
        "title": "Student Council and Stronger Together",
        "body": [
          "Student Council meant representing my class and running school-wide events. Stronger Together was a student-led initiative supporting classmates through the return to in-person school after remote learning.",
          "I was also my homeroom's representative, one of the white-shirted Student Council members in the photo."
        ],
        "slots": ["isps-8"]
      },
      {
        "title": "AP Vybz, the music organization",
        "body": [
          "AP Vybz is ISPS's student music organization, and I was its vice-president and a drummer. When a new executive team took over, the club leaned into performing: three shows between January and April, at the Valentine's Day event, the St. Patrick's Day event and the Talent Show. The full story is in the Music & Drums section."
        ],
        "slots": ["isps-9"]
      },
      {
        "title": "Mayaro house",
        "body": [
          "ISPS students belong to houses, and I am a proud member of Mayaro. That is me on the rope in the tug of war."
        ],
        "slots": ["isps-11"]
      },
      {
        "title": "Finishing the MYP",
        "body": [
          "I finished the IB Middle Years Programme with the highest MYP score in my class. I also earned the MYP Bilingual Diploma, for completing the program in English and Spanish. My Personal Project was the Venezuelan migration paper."
        ],
        "points": [
          ["Highest MYP score in my class", ""],
          ["MYP Bilingual Diploma", "Completed in English and Spanish, confirmed by the IB Bilingual Certificate."],
          ["Personal Project Award", "For my Personal Project."]
        ]
      },
      {
        "title": "The IB results",
        "body": [
          "These are my IB Middle Years Programme results for the May 2025 session, issued on August 21, 2025. I fully met every service-as-action requirement. My Personal Project got a 7, the top mark."
        ],
        "points": [
          ["Personal Project", "7"],
          ["Spanish Language Acquisition (Proficient)", "6"],
          ["Integrated Humanities", "6"],
          ["English Language & Literature", "5"],
          ["Interdisciplinary", "5"],
          ["Physics", "5"],
          ["Mathematics", "5"],
          ["Music, assessed in Spanish", "5"]
        ],
        "slots": ["isps-myp"]
      },
      {
        "title": "The bilingual certificate",
        "body": [
          "The IB issued my Bilingual Certificate the same day. It confirms the MYP Bilingual Diploma: I completed the program in two languages."
        ],
        "points": [
          ["Awarded by", "The International Baccalaureate, Geneva."],
          ["Dated", "August 21, 2025."],
          ["Languages", "English and Spanish."]
        ],
        "slots": ["isps-bil"]
      },
      {
        "title": "The Mr. Jeffries Memorial Award",
        "body": [
          "The Mr. Jeffries Memorial Award is for loyalty and dedication to the ISPS community. It is named for G. Jeffrey Sieunath (1938 to 2005), who provided 11 years of transportation services to the school. The school's board lists one winner a year in each division. I won it for Middle School in 2023, and I got a plaque of my own for the 2022 to 2023 school year."
        ],
        "points": [
          [
            "Awarded for",
            "Loyalty and dedication to the ISPS community."
          ],
          [
            "In the school's words",
            "ISPS says the award honors students who embody one word: “Exemplary”. It lists dedication, integrity, optimism, curiosity, care and global-mindedness."
          ],
          [
            "Division and year",
            "Middle School, 2023."
          ],
          [
            "Named for",
            "G. Jeffrey Sieunath, who gave the school 11 years of transportation services."
          ]
        ],
        "slots": [
          "isps-13",
          "isps-14"
        ]
      },
      {
        "title": "Collecting awards",
        "body": [
          "Shaking hands on stage at one of the awards ceremonies."
        ],
        "slots": [
          "isps-15"
        ]
      },
      {
        "title": "The same subjects, year after year",
        "body": [
          "I won an English award in all four years. The subjects below came up more than once too."
        ],
        "points": [
          ["English", "Grades 7, 8, 9 and 10."],
          ["Individuals & Societies", "Grades 7, 8 and 10."],
          ["Music", "Grades 8, 9 and 10."],
          ["Spanish", "Grades 7 and 8, then the MYP Bilingual Diploma."],
          ["Design", "Grade 7, Grade 9, and a web design award in Grade 8."]
        ]
      },
      {
        "title": "In the design workshop",
        "body": [
          "Design earned me three awards: Most Dedicated Designer in Grade 7, a web design Certificate of Excellence in Grade 8, and Academic Excellence in Design I in Grade 9. In the workshop we measured plywood, marked cuts and used a circular saw."
        ],
        "slots": [
          "isps-17"
        ]
      },
      {
        "title": "Side projects",
        "body": [
          "Smaller projects I did next to my main classes, some of them with classmates."
        ],
        "points": [
          ["Shell Shock", "A World War I project we built together in class. It is a model trench in a black cardboard box, with barbed wire, soil, a wooden figure holding its head and cut-out posters about shell shock."],
          ["Guayasamín", "For Spanish class I recreated “Madre y Niño con Fondo Amarillo” by Oswaldo Guayasamín, scaling the original to my board with one scale factor and repainting it in my own palette. I also gave a short cultural presentation on him."]
        ],
        "slots": ["isps-22", "isps-5"]
      },
    {
        "title": "Where the Venezuela paper came from",
        "body": [
          "In Grade 9 Individuals & Societies we spent weeks on migration. Ten days after I turned in that unit's paper, I listed Venezuelan migration as a Personal Project topic."
        ]
      },
      {
        "title": "Clubs and sport",
        "slots": ["isps-18"],
        "points": [
          ["Peak Performers", "The running club."],
          ["Secondary Schools Games, 2025", "Took part, in running."],
          ["Debate Club and Journalism Club", "Arguing a position, and writing for the school."],
          ["High school basketball", "The Caimans Champions Challenge 2025, U17 Boys."],
          ["In-class debates", "Doping in sport, zoos and phones at school."]
        ]
      },
      {
        "title": "Yearbook photos",
        "slots": ["isps-26", "isps-27"]
      }
    ],
    facts: [["Years", "2021 – 2025"], ["GPA", "4.0 unweighted, 4.06 weighted"], ["School", "PreK–12, 308 students"], ["Accreditation", "NEASC"], ["Roles", "Student Council · Stronger Together"], ["Programme", "IB Middle Years Programme"], ["Result", "Highest MYP score in my class · bilingual diploma"], ["House", "Mayaro"], ["Awards", "23 class certificates, grades 7 to 10"]],
    awards: {
      title: "Four years of awards",
      lede: "Awarded across the IB Middle Years Programme, grades 7 through 10, some of them for the top result in the class. Scans of every certificate are below.",
      groups: [
        { title: "Grade 7 · 2021–22", items: [
          { label: "Historian Award", detail: "Individuals & Societies" },
          { label: "Academic Excellence", detail: "Spanish" },
          { label: "Most Persistent Learner", detail: "English Language & Literature" },
          { label: "Most Dedicated Designer", detail: "Design" },
          { label: "Consistent Effort", detail: "Physical Education" }
        ]},
        { title: "Grade 8 · 2022–23", items: [
          { label: "Mr. Jeffries Memorial Award", detail: "Middle School winner for 2022–23, for loyalty and dedication to the ISPS community. Named for G. Jeffrey Sieunath, who provided 11 years of transportation services to the school." },
          { label: "Academic Excellence", detail: "English · Music · Spanish Capable · Individuals & Societies · Drama" },
          { label: "Most Improved", detail: "Art" },
          { label: "Consistent Effort", detail: "Science" },
          { label: "Certificate of Excellence", detail: "Outstanding web design, October 12, 2022." },
          { label: "Certificate of Transition", detail: "Completing middle school, June 14, 2023." }
        ]},
        { title: "Grade 9 · 2023–24", items: [
          { label: "Overall Excellence", detail: "English 9 · Music I (MYP Year 4)" },
          { label: "Academic Excellence", detail: "Design I · Physical Health & Education" },
          { label: "Consistent Effort", detail: "Integrated Math II" }
        ]},
        { title: "Grade 10 · 2024–25", items: [
          { label: "Personal Project Award", detail: "For my Personal Project, the MYP capstone." },
          { label: "MYP Bilingual Diploma", detail: "For completing the Middle Years Programme in English and Spanish." },
          { label: "Academic Excellence", detail: "English 10 · Individuals & Societies · Pre-Calculus · Physics 2 · Music 2" },
          { label: "Most Consistent Effort", detail: "Chemistry" }
        ]},
        { title: "Athletics · 2025", items: [
          { label: "Secondary Schools Games", detail: "Certificate of participation, in running." },
          { label: "Caimans Champions Challenge", detail: "Certificate of participation, U17 Boys Basketball." }
        ]}
      ]
    },
    readers: [
      {
        "kicker": "The certificates",
        "heading": "Every certificate, as scanned",
        "intro": "The 27 certificates behind the list above, grade by grade. Pick a year and scroll. The PDFs open in a new tab as well.",
        "items": [
          {
            "kicker": "Grade 10",
            "title": "Grade 10 certificates, 2024–25",
            "pages": 7,
            "blurb": "The Personal Project Award, Academic Excellence in English, Individuals & Societies, Pre-Calculus, Physics and Music, and Most Consistent Effort in Chemistry.",
            "pdf": "/assets/docs/isps-certs-grade10.pdf",
            "dir": "/assets/docs/isps-certs-grade10",
            "sizes": [[1500, 1110], [1500, 1143], [1500, 1123], [1500, 1123], [1500, 1108], [1500, 1081], [1500, 1111]]
          },
          {
            "kicker": "Grade 9",
            "title": "Grade 9 certificates, 2023–24",
            "pages": 5,
            "blurb": "Overall Excellence in English 9 and Music I, Academic Excellence in Design I and Physical Health & Education, and Consistent Effort in Integrated Math II.",
            "pdf": "/assets/docs/isps-certs-grade9.pdf",
            "dir": "/assets/docs/isps-certs-grade9",
            "sizes": [[1500, 1100], [1500, 1106], [1500, 1089], [1500, 1100], [1500, 1126]]
          },
          {
            "kicker": "Grade 8",
            "title": "Grade 8 certificates, 2022–23",
            "pages": 9,
            "blurb": "A web design Certificate of Excellence from October 2022, seven class awards, and the Certificate of Transition that completed middle school in June 2023.",
            "pdf": "/assets/docs/isps-certs-grade8.pdf",
            "dir": "/assets/docs/isps-certs-grade8",
            "sizes": [[1500, 1078], [1500, 1124], [1500, 1087], [1500, 1086], [1500, 1105], [1500, 1080], [1500, 1097], [1500, 1098], [1500, 1087]]
          },
          {
            "kicker": "Grade 7",
            "title": "Grade 7 certificates, 2021–22",
            "pages": 4,
            "blurb": "The Historian Award, Academic Excellence in Spanish, Most Persistent Learner in English, and Most Dedicated Designer in Design.",
            "pdf": "/assets/docs/isps-certs-grade7.pdf",
            "dir": "/assets/docs/isps-certs-grade7",
            "sizes": [[1500, 1114], [1500, 1092], [1500, 1094], [1500, 1092]]
          },
          {
            "kicker": "Athletics",
            "title": "Athletics certificates, 2025",
            "pages": 2,
            "blurb": "Certificates of participation in the 2025 Secondary Schools Games and the Caimans Champions Challenge 2025, U17 Boys Basketball.",
            "pdf": "/assets/docs/isps-certs-athletics.pdf",
            "dir": "/assets/docs/isps-certs-athletics",
            "sizes": [[1500, 1103], [1500, 1094]]
          }
        ]
      }
    ],
    hero: "isps-19",
    slots: [
      { key: "isps-1", ratio: "4 / 3", label: "ISPS campus" },
      { key: "isps-2", ratio: "4 / 3", label: "Student Council" },
      { key: "isps-3", ratio: "1 / 1", label: "Awards ceremony" },
      { key: "isps-6", ratio: "1092 / 1176", label: "The International School of Port of Spain 2026 fact sheet, from the U.S. Department of State Office of Overseas Schools" },
      { key: "isps-8", ratio: "376 / 264", label: "Student Council at ISPS, in the white polos" },
      { key: "isps-9", ratio: "382 / 270", label: "AP Vybz, the school music organization" },
      { key: "isps-10", ratio: "772 / 447", label: "AP Vybz members performing and rehearsing" },
      { key: "isps-11", ratio: "408 / 300", label: "Tug of war for Mayaro house" },
      { key: "isps-12", ratio: "213 / 223", label: "Student portrait at ISPS" },
      { key: "isps-13", ratio: "576 / 800", label: "The Mr. Jeffries Memorial Award plaque: for loyalty and dedication to the ISPS community, 2022–2023" },
      { key: "isps-14", ratio: "900 / 1200", label: "The Mr. Jeffries Memorial Award board at ISPS, with my 2023 entry (other winners' names blurred)" },
      { key: "isps-15", ratio: "848 / 480", label: "Shaking hands on stage at an ISPS awards ceremony" },
      { key: "isps-17", ratio: "975 / 1300", label: "Cutting with a circular saw in the design workshop" },
      { key: "isps-18", ratio: "848 / 480", label: "Out in front on a group run in Port of Spain" },
      { key: "isps-22", ratio: "1602 / 1666", label: "Shell Shock, our World War I class project: a trench diorama" },
      { key: "isps-26", ratio: "1 / 1", label: "Freshman year" },
      { key: "isps-27", ratio: "1 / 1", label: "Sophomore year" },
      { key: "isps-19", ratio: "704 / 1089", label: "In the ISPS polo, in the design workshop" },
      { key: "isps-myp", ratio: "1242 / 1500", label: "IB Middle Years Programme course results, May 2025 session" },
      { key: "isps-bil", ratio: "1147 / 1311", label: "The IB Bilingual Certificate of the Middle Years Programme, August 21, 2025" },
      { key: "isps-5", ratio: "1400 / 1238", label: "My recreation, for Spanish class" }
    ],
    next: { title: "Next: Perkiomen", lede: "The health science track, and boarding.", href: "Academics-Perkiomen.dc.html", label: "Go to Perkiomen" }
  },
  {
    file: "Academics-Perkiomen.dc.html", section: "academics", parent: { label: "Academics", href: "Academics.dc.html" },
    eyebrow: "Academics · Pennsylvania", title: "Perkiomen School", lede: "Pennsburg, Pennsylvania. Boarding since August 2025.",
    desc: "Perkiomen School. Health science track, HOSA, Model UN, journalism, swimming, and the rock band.",
    intro: "I board at Perkiomen and I am on the health science track. Most of my clubs, sports and leadership roles are here too.",
    body: ["My first room was small, with a desk, a bed and a window. It was the start of my own adventure. Boarding changed how I work. Nobody schedules my evenings, so I plan each week myself."],
    media: [
      {
        "title": "What I do here",
        "body": [
          "Alongside the health science track, I do these:"
        ],
        "points": [
          [
            "Class of '27 President",
            "Student Senate."
          ],
          [
            "Founder and President",
            "Perkiomen's HOSA chapter."
          ],
          [
            "Co-Editor-in-Chief and writer",
            "The Perkiomenite, the school paper."
          ],
          [
            "Writer",
            "A short story and a sestina, published in the 2026 Palantir, the student literary magazine."
          ],
          [
            "Dorm proctor",
            ""
          ],
          [
            "Secretary",
            "Investment & Philanthropy Club."
          ],
          [
            "Clubs",
            "Science Fair and Research Club, Model UN, DECA, Latin American Club, and the Be a Friend Project."
          ],
          [
            "Sport and music",
            "Varsity swimming, Olympic lifting, and drums in the rock band."
          ]
        ]
      },
      {
        "title": "Grades",
        "body": [
          "My GPA is 4.0 unweighted and 4.83 weighted."
        ]
      },
      {
        "title": "Awards night",
        "body": [
          "I was called up for two awards at Perkiomen's awards ceremony. One is the Medical Spirit and Promise Award, presented through Perkiomen's medical institute. The other is a Science and Math Award from the Rochester Institute of Technology, which comes with a scholarship."
        ],
        "points": [
          [
            "Medical Spirit and Promise Award",
            "From the Perkiomen faculty, for the health science track and the work around it."
          ],
          [
            "RIT Science and Math Award",
            "Includes a scholarship of $29,000 a year, renewable and worth up to $116,000, if I am admitted to an RIT BS/BFA program and enroll in fall 2027."
          ]
        ],
        "slots": ["perk-17"]
      },
      {
        "title": "Around campus",
        "slots": [
          "perk-16",
          "perk-19",
          "perk-13",
          "perk-14",
          "perk-15",
          "perk-20",
          "perk-6",
          "perk-5",
          "perk-8",
          "perk-9",
          "perk-10",
          "perk-11",
          "perk-2",
          "perk-4"
        ],
        "gallery": true
      }
    ],
    facts: [["Arrived", "August 2025"], ["Track", "Health science"], ["Status", "Boarding student"]],
    awards: {
      title: "Awards at Perkiomen",
      lede: "Junior year. One for the medical track, one for math and science, one from the pool.",
      groups: [
        { title: "Grade 11", items: [
          { label: "Medical Spirit & Promise Award", detail: "Presented through Perkiomen's medical institute, for the health science track and the work around it." },
          { label: "RIT Science & Math Award and scholarship", detail: "2026. Rochester Institute of Technology: $29,000 a year, renewable, up to $116,000, if admitted to an RIT BS/BFA program and enrolling in fall 2027." },
          { label: "Most Improved, Varsity Boys Swimming", detail: "2026. See the swimming page." },
          { label: "AP International Diploma", detail: "Featured by Perkiomen School for earning it." }
        ]}
      ]
    },
    slots: [
      { key: "perk-16", ratio: "733 / 1000", label: "At the microphone in a Perkiomen tie" },
      { key: "perk-15", ratio: "4 / 3", label: "With friends on the lawn at Perkiomen" },
      { key: "perk-20", ratio: "1600 / 1002", label: "In class with friends" },
      { key: "perk-12", ratio: "854 / 538", label: "With the Perkiomen Panther mascot" },
      { key: "perk-1", ratio: "4 / 3", label: "Perkiomen campus" },
      { key: "perk-2", ratio: "4 / 3", label: "Medical Spirit and Promise Award, Perkiomen School" },
      { key: "perk-4", ratio: "4 / 3", label: "Science and Math Award, Rochester Institute of Technology" },
      { key: "perk-3", ratio: "1 / 1", label: "Awards night" },
      { key: "perk-17", ratio: "1600 / 1067", label: "Receiving the folder at Perkiomen's awards ceremony" },
      { key: "perk-19", ratio: "719 / 1000", label: "Stepping away from the podium at an outdoor ceremony" },
      { key: "perk-5", ratio: "4 / 3", label: "A birthday dinner in the dining hall" },
      { key: "perk-6", ratio: "3 / 4", label: "Meeting Alberto, the anatomy skeleton, in class" },
      { key: "perk-7", ratio: "4 / 3", label: "My first room at Perkiomen, the start of my own adventure" },
      { key: "perk-8", ratio: "1600 / 1067", label: "Perkiomen School's post on earning the AP International Diploma" },
      { key: "perk-9", ratio: "2016 / 1512", label: "A winter sunset over campus" },
      { key: "perk-10", ratio: "2016 / 1512", label: "Dusk on the lawn" },
      { key: "perk-13", ratio: "1125 / 1500", label: "With Senator Pennycuick" },
      { key: "perk-14", ratio: "1125 / 1500", label: "Happy in the blazer and tie" },
      { key: "perk-11", ratio: "2016 / 1512", label: "A rainbow after the storm" }
    ],
    video: { src: "/assets/video/perk-suit.mp4", poster: "/assets/video/perk-suit.jpg", ratio: "9 / 16", width: 340, label: "In the Perkiomen blazer and tie" },
    next: { title: "Next: Exeter Summer", lede: "A summer of coursework away from home.", href: "Academics-ExeterSummer.dc.html", label: "Go to Exeter Summer" }
  },
  {
    file: "Academics-ExeterSummer.dc.html", section: "academics", parent: { label: "Academics", href: "Academics.dc.html" },
    eyebrow: "Academics · Summer program", title: "Exeter Summer", lede: "Phillips Exeter Academy.",
    desc: "Exeter Summer at Phillips Exeter Academy. Coursework and Harkness-style seminars.",
    intro: "I spent summer 2025 at Phillips Exeter Academy. Exeter teaches around the Harkness table: twelve students and one oval table.",
    media: [
      {
        "title": "The Hamm '55 Leadership Program",
        "body": [
          "This track is built around social justice and community engagement. It focuses on the philosophy, interpretation and execution of leadership."
        ],
        "points": [
          [
            "Practical leadership seminar",
            "We built models that show what violence and a lack of opportunity do to people cut off by discrimination. The project was physical, not written."
          ],
          [
            "Leadership analysis",
            "I investigated and presented the leadership of Franklin Delano Roosevelt and compared it to the models we had been taught."
          ],
          [
            "Edward M. Kennedy Institute",
            "A visit during the program."
          ]
        ],
        "slots": [
          "exeter-3",
          "exeter-2"
        ]
      },
      {
        "title": "Besides leadership",
        "body": [
          "I also did online SAT prep and an advanced math course on introductory calculus."
        ]
      },
      {
        "title": "Around campus",
        "slots": [
          "exeter-1",
          "exeter-13",
          "exeter-11",
          "exeter-12",
          "exeter-14"
        ],
        "gallery": true
      },
      {
        "title": "Outside class",
        "slots": [
          "exeter-6",
          "exeter-7",
          "exeter-8",
          "exeter-9",
          "exeter-10",
          "exeter-4",
          "exeter-5"
        ],
        "gallery": true
      }
    ],
    readers: [
      {
        "kicker": "The project",
        "heading": "Believe It or Not",
        "intro": "The seminar project asked us to make the impact of violence and lack of opportunity visible. These pages are part of that work. The numbers are the ones printed on the designs.",
        "items": [
          {
            "kicker": "Awareness design",
            "title": "Believe It or Not: our awareness designs from the leadership seminar",
            "pages": 3,
            "blurb": "Pages from the Hamm '55 leadership seminar project. Each one pairs a symbol with the number it stands for, then says \"believe it or not\" and explains it. Scroll through all three.",
            "pdf": "/assets/docs/inequality-models.pdf",
            "dir": "/assets/docs/inequality-models"
          }
        ]
      }
    ],
    facts: [["Program", "Hamm '55 Leadership Program"], ["Place", "Exeter, New Hampshire"], ["Focus", "Social justice · community engagement"], ["Also", "SAT prep · intro calculus"]],
    hero: "exeter-3",
    slots: [
      { key: "exeter-1", ratio: "4 / 3", label: "Along the river in Exeter" },
      { key: "exeter-2", ratio: "4 / 3", label: "A team huddle in class" },
      { key: "exeter-3", ratio: "4 / 3", label: "Under the Exeter banner" },
      { key: "exeter-4", ratio: "4 / 3", label: "Canobie Lake Park, summer 2025" },
      { key: "exeter-5", ratio: "4 / 3", label: "Friends and instructors signing shirts on the last day" },
      { key: "exeter-6", ratio: "3 / 4", label: "Hanging out in the dorm common room" },
      { key: "exeter-7", ratio: "7 / 6", label: "Celebrating under the Exeter banner" },
      { key: "exeter-8", ratio: "4 / 3", label: "Evening football on the lawn with friends from the program" },
      { key: "exeter-9", ratio: "4 / 3", label: "Blazer on, sunset over the river" },
      { key: "exeter-10", ratio: "3 / 4", label: "Arms out on the dock" },
      { key: "exeter-11", ratio: "4 / 3", label: "The quad on a bright summer day" },
      { key: "exeter-12", ratio: "4 / 3", label: "The Academy building at dusk" },
      { key: "exeter-13", ratio: "3 / 4", label: "Leadership readings, highlighted and annotated" },
      { key: "exeter-14", ratio: "4 / 3", label: "Inside the Phillips Exeter Academy library" }
    ],
    next: { title: "Next: Comp Bio", lede: "Computational biology at Carnegie Mellon.", href: "Academics-CompBio.dc.html", label: "Go to Comp Bio" }
  },
  {
    file: "Academics-CompBio.dc.html", section: "academics", parent: { label: "Academics", href: "Academics.dc.html" },
    eyebrow: "Academics · Carnegie Mellon", title: "Computational Biology", lede: "Carnegie Mellon University.",
    desc: "Computational biology coursework at Carnegie Mellon. The training behind the CellAtlas GBM project.",
    intro: "I did the Pre-College Program in Computational Biology at Carnegie Mellon in summer 2026. The CellAtlas GBM project comes out of it.",
    media: [
      {
        "title": "Four weeks, five people",
        "body": [
          "The program was intensive and selective. It had sessions in coding, laboratory work, research and algorithm development. Professors and teaching assistants helped our five-person team with what we could not work out alone."
        ],
        "slots": [
          "cmu-lab",
          "gbm-2"
        ]
      },
      {
        "title": "The final project",
        "body": [
          "Does cell-type composition, estimated by deconvolving bulk RNA-seq across 153 TCGA-GBM samples, say anything about a patient's prognosis on its own terms, not just as a stand-in for tumor grade? My part was validation. I checked whether the numbers the rest of the pipeline produced could be trusted.",
          "We were finalists in the final project presentation."
        ],
        "slots": [
          "cmu-present",
          "cmu-lecture"
        ]
      },
      {
        "title": "Why it matters to me",
        "body": [
          "I want to be able to write the analysis myself instead of waiting for someone else to run it. This is my certificate for the Pre-College Program in Computational Biology, summer 2026."
        ],
        "slots": [
          "gbm-4",
          "gbm-3"
        ]
      },
      {
        "title": "Off the clock",
        "slots": [
          "cmu-friends",
          "cmu-fireworks",
          "cmu-pole",
          "cmu-night",
          "cmu-lobby"
        ],
        "gallery": true
      }
    ],
    facts: [["Institution", "Carnegie Mellon University"], ["Field", "Computational biology"], ["Team", "Five-person team"], ["Result", "Finalist, final project presentation"]],
    awards: {
      title: "Recognition",
      lede: "",
      groups: [
        { title: "Final project", items: [
          { label: "Finalist", detail: "Selected to present the final project." }
        ]}
      ]
    },
    hero: "cmu-lab",
    slots: [
      { key: "gbm-3", ratio: "3 / 2", label: "The full Carnegie Mellon cohort, summer 2026" },
      { key: "gbm-2", ratio: "4 / 3", label: "The team, mid-project" },
      { key: "cmu-lab", ratio: "4 / 3", label: "In the lab with teammates" },
      { key: "cmu-night", ratio: "4 / 3", label: "Out on S. Craig Street, Pittsburgh, after a long day" },
      { key: "cmu-friends", ratio: "3 / 2", label: "With three friends from the program, a medal around one neck" },
      { key: "cmu-present", ratio: "3 / 4", label: "Presenting with the team" },
      { key: "cmu-lecture", ratio: "3 / 2", label: "Final project presentation in the lecture hall" },
      { key: "cmu-lobby", ratio: "3 / 2", label: "With a teammate and two of the instructors" },
      { key: "cmu-fireworks", ratio: "4 / 3", label: "Fireworks over campus with friends from the program" },
      { key: "cmu-pole", ratio: "3 / 4", label: "Looking up at the Walking to the Sky sculpture" },
      { key: "gbm-4", ratio: "4 / 3", label: "Pre-College Program in Computational Biology, certificate, summer 2026" }
    ],
    next: { title: "The research it feeds", lede: "CellAtlas GBM, in detail.", href: "Research-CellAtlas.dc.html", label: "See CellAtlas GBM" }
  },

  /* ---------------------------------------------------------- research ---- */
  {
    file: "Research-CellAtlas.dc.html", section: "research", parent: { label: "Research & projects", href: "Research.dc.html" },
    eyebrow: "Research · Computational biology", title: "CellAtlas GBM", lede: "Estimating a brain tumor's cellular makeup from cheap data, and rigorously testing whether to believe it.",
    desc: "A five-person team's glioblastoma deconvolution pipeline. My part was proving whether the numbers could be trusted.",
    intro: "A tumor sample is never pure cancer. It is cancer cells, immune cells, blood-vessel cells and normal brain tissue, blended into one signal by bulk RNA sequencing, like a smoothie: you can taste the blend, but not see the fruit that went into it. Single-cell sequencing can see the fruit, but it is expensive and unavailable for most patients.",
    link: { href: "https://cellatlasgbm.vercel.app/", label: "Open CellAtlas GBM" },
    stepsEyebrow: "What I built", stepsTitle: "Five checks on whether to believe the numbers",
    steps: [
      ["Donor-split integrity", "A leakage test by mutation: deliberately corrupt every held-out donor's data, rebuild the reference, and confirm nothing changes, rather than trusting a comment that says the test set was never touched. I also built the accuracy scorer itself, MAE, RMSE, signed bias, Spearman and Pearson correlation, validated against synthetic fixtures before trusting it on real predictions."],
      ["Sample and barcode audit", "TCGA identifiers encode real biology: tissue site, patient, sample type. I audited the whole cohort against those rules, no duplicate patients, no mismatched sample types, which closed a gate several downstream analyses depended on."],
      ["A frozen data contract", "Exactly seven cell types, non-negative, summing to 100 per patient, enforced in code. An unexpected column gets rejected, not silently dropped, which is what let five people work in parallel without quietly drifting out of sync with each other's assumptions."],
      ["Orthogonal validation", "The most important check in the project: does the RNA-based estimate agree with a measurement that never touched RNA at all? I compared inferred tumor fraction against DNA-derived tumor purity, and inferred immune fraction against methylation-derived leukocyte fraction, with bootstrap confidence intervals and correction for multiple comparisons."],
      ["Reference-free TME scoring", "The current phase: running MCP-counter and ESTIMATE, marker-based methods entirely independent of the deconvolution math, to see which composition columns deserve less trust. The T-cell, NK-cell and B-cell columns failed held-out validation and are reported as diagnostic only, not confident biological claims."]
    ],
    media: [
      {
        "title": "From a broad question to one we could test",
        "body": [
          "The five of us began with the tumor microenvironment, the neighborhood of stromal and immune cells that helps a glioblastoma resist chemotherapy. Over several checkpoints we narrowed it to something we could execute and defend."
        ],
        "points": [
          [
            "The question",
            "Can the cell-type makeup of a tumor, estimated from cheap bulk RNA-seq, say anything about survival?"
          ],
          [
            "The data",
            "153 TCGA-GBM tumors from public bulk RNA-seq."
          ],
          [
            "Seven cell types",
            "Tumor, macrophage/microglia, T cell, NK cell, B cell, endothelial, oligodendrocyte."
          ],
          [
            "My part",
            "Validation: proving whether the numbers the rest of the pipeline produced could be trusted, not just that they looked plausible."
          ]
        ],
        "slots": [
          "gbm-2"
        ]
      },
      {
        "title": "The first results were plausible, and wrong",
        "points": [
          [
            "Log scale",
            "Solving on log values pushed immune cells near zero, because the mixing model is linear and additive. Linear counts-per-million fixed it."
          ],
          [
            "Housekeeping genes",
            "A handful of high-expression genes dominated the fit, so each gene was weighted by how well it told cell types apart."
          ],
          [
            "One donor, 38% of a cell type",
            "A single donor supplied 38% of the astrocyte cells in the reference. We rarefied: one cell per donor per trial, repeated and averaged."
          ]
        ],
        "slots": [
          "gbm-1"
        ]
      },
      {
        "title": "What we found",
        "points": [
          [
            "Best method",
            "ν-SVR, the algorithm CIBERSORT uses, was the most reliable of the three. NNLS drove many lymphocyte estimates to exactly zero."
          ],
          [
            "An independent check",
            "The RNA-based tumor purity correlated with a DNA-based measurement at ρ = 0.76. That check never touched RNA at all."
          ],
          [
            "A null result",
            "Composition features moved the survival model's concordance index by +0.001, essentially nothing. We reported it as it was."
          ],
          [
            "Order of choices",
            "We chose the method from pre-registered accuracy benchmarks, before checking which choice made the survival numbers look best."
          ]
        ],
        "slots": [
          "gbm-3"
        ]
      },
      {
        "title": "What I took from it",
        "body": [
          "A metric that is easy to optimize, like reconstruction error, is not evidence of correctness. Validation has to come from a measurement that could have proven us wrong.",
          "Freezing a schema before looking at results, and reporting a well-supported null, is the kind of thinking I want to carry into medicine, where logistics hold weight in people's lives."
        ]
      }
    ],
    facts: [["Team", "Five people, Carnegie Mellon, summer 2026"], ["My role", "Validation, benchmarking, quality control"], ["Cohort", "153 TCGA-GBM tumors"], ["Validation", "ρ = 0.76 vs. an independent, DNA-based measurement"], ["Prognosis", "ΔC-index = +0.001, a reported null result"]],
    hero: "gbm-2",
    slots: [
      { key: "gbm-1", ratio: "3 / 4", label: "Presenting the null result to the cohort" },
      { key: "gbm-2", ratio: "4 / 3", label: "The team, mid-project" },
      { key: "gbm-3", ratio: "3 / 2", label: "The full Carnegie Mellon cohort, summer 2026" }
    ],
    next: { title: "Next: SanaSanita", lede: "The hospital technology project.", href: "Research-MedicalApp.dc.html", label: "Go to SanaSanita" }
  },
  {
    file: "Research-MedicalApp.dc.html", section: "research", parent: { label: "Research & projects", href: "Research.dc.html" },
    eyebrow: "Research · Technology", title: "SanaSanita", lede: "Free, offline instructions for the families of children leaving a public hospital.",
    desc: "SanaSanita, a free offline tool that tells caregivers at IMSS-Bienestar pediatric services what the doctor did not have time to say.",
    intro: "I did not start with an app. I started by asking what actually goes wrong inside a government-funded public pediatric hospital, and then spent two weeks on the ward at the Torre Pediátrica in Veracruz writing down what I saw. Ninety-four pages of notes later, the same problem kept coming up.",
    link: { href: "https://sanasanita.vercel.app/", label: "Open SanaSanita" },
    quote: {
      text: "This really shows the medical potential of intelligence and creativity, based on the resources available.",
      by: "A physician at the Torre Pediátrica, from the field notes"
    },
    stepsEyebrow: "How it works", stepsTitle: "Four layers",
    awards: {
      eyebrow: "Constraints",
      title: "The lines that do not move",
      lede: "Written down before the code, and not moved since.",
      groups: [
        { title: "What it never does", items: [
          { label: "No patient data", detail: "No name, no CURP, no expediente, no date of birth. Nothing is saved to any server." },
          { label: "No diagnosis or triage", detail: "It does not decide what is wrong with a child, and it does not infer a referral." },
          { label: "No dose calculation", detail: "It builds a schedule from what the physician entered. It does not work out the dose." },
          { label: "No medication substitution", detail: "If a drug is out of stock the app says so. Proposing a different one would be prescribing." },
          { label: "No paywall circumvention", detail: "Open-access sources only, always. Never Sci-Hub." }
        ]},
        { title: "What is guaranteed", items: [
          { label: "Nothing unreviewed reaches a family", detail: "A physician reviews and signs every line before it is printed." },
          { label: "Free, permanently", detail: "No procurement, no contract, no commercial relationship." },
          { label: "It works offline", detail: "The consultation may have internet. The family's home usually does not." }
        ]}
      ]
    },
    media: [
      {
        "title": "The notebook",
        "body": [
          "The notes behind the app were handwritten, one page per observation, over two weeks on the ward. This spread is shown for the handwriting, not the content; no patient names appear in it.",
          "A consultation lasts a few minutes, the prescription form has three medicine slots, and rounds happen in the morning because there is no time in the afternoon. So I wrote the failures down one at a time."
        ],
        "points": [
          [
            "Medicines the pharmacy did not stock",
            "Nobody in the room knew until the family reached the window."
          ],
          [
            "Surgeries lost to a date three months out",
            "A missed slot can push a child back by months again."
          ],
          [
            "Families arriving unprepared",
            "Without their studies, without their documents, or having given the child breakfast."
          ],
          [
            "Reading nobody could open",
            "Residents were assigned journals that sit behind paywalls the hospital does not pay for."
          ]
        ],
        "slots": [
          "field-notes"
        ]
      },
      {
        "title": "Two years on, the same gap",
        "body": [
          "A return trip to the same ward in the summer of 2026 found the same shape of problem."
        ],
        "points": [
          [
            "Typewriters",
            "Some patient documentation is still typed, because there are not enough computers."
          ],
          [
            "No interpreter",
            "Families arrive from mountain communities where neighboring villages speak mutually unintelligible languages."
          ],
          [
            "A prescription that stays behind",
            "By policy the pharmacy keeps the paper once it fills it, so a family leaves with no record of what the child is taking, for how long, or why."
          ]
        ]
      },
      {
        "title": "Families do not get the information",
        "body": [
          "The doctor already knows what the family should do. The national medicine catalog is public. The research exists. In every case the information is real and does not reach the person who needs it at the moment they need it. That gap is what SanaSanita is built into."
        ]
      },
      {
        "title": "The mission, written before any code",
        "body": [
          "To tell parents what the doctor left out, forgot, or had no time to say, and to make sure they understand all of it, and forget none of it.",
          "Every feature is measured against that sentence. Anything that does not help a parent understand or remember does not ship."
        ]
      },
      {
        "title": "The screen a doctor opens",
        "body": [
          "The first line on it is the promise: no name, no CURP, no expediente, and nothing saved to any server. There is no patient record, so there is none to leak.",
          "The doctor types the diagnosis in Spanish, the child's age and weight, and what happened in the consultation. A yellow band stays on screen as a standing warning that nothing goes home with a family until a physician has read, corrected and signed it."
        ],
        "slots": [
          "app-plan"
        ]
      },
      {
        "title": "Where the evidence comes from, and who signs it",
        "body": [
          "The app searches only what is legally free: Europe PMC, PubMed, Semantic Scholar, SciELO México, Medigraphic and BVS/PAHO. Never Sci-Hub. It pulls the passages that bear on care at home, each with its exact citation, study population and link.",
          "Then the gate. The doctor writes the family's version in plain words. Aprobar keeps it. Rechazar throws it away. The system never writes the family-facing line itself, and where there is no evidence the section stays empty."
        ],
        "slots": [
          "app-evidence-search",
          "app-evidence-engine",
          "app-evidence-approve"
        ]
      },
      {
        "title": "Made to use at home",
        "body": [
          "What the family leaves with is pictures first. Foods and household triggers are tapped to mark, and anything left unmarked is understood to be allowed.",
          "Medicines are chosen against the national catalog by clave, using the same fields as the paper prescription. The app builds the schedule from what the doctor entered. It does not calculate the dose, and when something is out of stock it says so rather than proposing a different drug."
        ],
        "slots": [
          "app-pictograms",
          "app-medication"
        ]
      },
      {
        "title": "Where it goes from here",
        "body": [
          "The aim is for SanaSanita to run inside IMSS-Bienestar hospitals like the one it was written in, used by the doctors already working there.",
          "For a physician: the evidence they cannot otherwise reach, in their language, with the citation attached, as support for their own reasoning. For a family: a summary they can read and follow at home.",
          "The app never diagnoses and never proposes a treatment. It makes the doctor's own answer easier to give, and much harder to lose."
        ]
      }
    ],
    facts: [["Built for", "IMSS-Bienestar pediatric services"], ["Where", "Torre Pediátrica, HAEV, Veracruz"], ["Field research", "Two weeks on the ward (94 pages of notes), plus 60+ hours back in summer 2026"], ["Version", "v0.1, beta"]],
    /* The screenshots are the app's own column, so they are portrait. 4/5 is close to
       all six, which keeps the grid even without cropping anything meaningful. */
    /* The mark sits beside the intro; the screenshots are the gallery. They are the
       app's own column, so they are portrait, and the tiles are widened because UI
       text at 220px is unreadable. */
    slots: [
      { key: "app-icon", ratio: "1 / 1", label: "The SanaSanita mark" },
      { key: "field-notes", ratio: "2016 / 1512", label: "Field notes from the ward, handwritten" },
      { key: "app-plan", ratio: "4 / 5", label: "Nuevo plan, the doctor's screen" },
      { key: "app-evidence-search", ratio: "4 / 5", label: "Searching the open-access literature" },
      { key: "app-evidence-engine", ratio: "4 / 5", label: "Motor de evidencia, where a draft is written" },
      { key: "app-evidence-approve", ratio: "4 / 5", label: "Approving a passage with its citation" },
      { key: "app-pictograms", ratio: "4 / 5", label: "Food and home pictograms, tapped to mark" },
      { key: "app-medication", ratio: "4 / 5", label: "The medication row" }
    ],
    next: { title: "Next: the publication", lede: "Venezuelan immigration research.", href: "Research-Venezuela.dc.html", label: "Go to the publication" }
  },
  {
    file: "Research-Venezuela.dc.html", section: "research", parent: { label: "Research & projects", href: "Research.dc.html" },
    eyebrow: "Research · Publication", title: "Venezuelan Immigration", lede: "Venezuelan Immigration and Integration to Trinidad and Tobago in Recent Years, a 42-page paper published on SSRN.",
    desc: "A published, 62-source paper on Venezuelan migration to Trinidad and Tobago, built from five interviews conducted in Spanish. My IB MYP Personal Project.",
    intro: "Trinidad is seven miles off Venezuela's coast, close enough that thousands have crossed it by open boat. Having also grown up in Colombia and Panama, two of the countries that absorbed the largest share of that same migration, this was never an abstract topic to me. It was my housekeeper's children, my brother's refugee classmates in Bogotá, and now the community down the road from where I live.",
    link: { href: "https://ssrn.com/abstract=5169766", label: "Read the paper on SSRN" },
    quote: {
      text: "If there was something I would choose, it would be legislation for asylum.",
      by: "Amanda Solano, UNHCR protection officer for Trinidad and Tobago, interviewed for the paper"
    },
    steps: [
      ["Question", "What does Venezuelan migration and integration into Trinidad and Tobago look like, for the people living it and the country receiving them?"],
      ["Method", "62 sources cross-checked against five interviews conducted in Spanish, cited and tracked through NoodleTools."],
      ["Findings", "Deadly sea crossings, mass deportations, sex trafficking, wages under the legal minimum, and a five-year wait to enrol Venezuelan children in public school."],
      ["Published in", "SSRN, the Social Science Research Network. Ranked against other SSRN publications, and also on ResearchGate and Academia."]
    ],
    media: [
      {
        "title": "It started with a school unit",
        "body": [
          "Grade 9 Individuals & Societies spent weeks on migration itself: drivers, routes, sending and receiving countries. I turned in that unit's research paper on June 8th, 2024. Ten days later I was already listing Venezuelan migration as a Personal Project topic."
        ]
      },
      {
        "title": "From a book drive to a research paper",
        "body": [
          "By May 2024 there was a La Casita club at school, and its first move that fall was a book drive for the Venezuelan children's library the center runs in Arima. Once the books were collected it was clear the drive was advertising the crisis, not teaching me about it.",
          "So my father and I talked it through and the product changed: a full research paper on why Venezuelans were leaving and what happened to them once they arrived. My supervisor's one condition was that every interview question had to be open-ended."
        ],
        "slots": [
          "vz-1"
        ]
      },
      {
        "title": "Five interviews, all in Spanish",
        "body": [
          "Every quotation is timestamped to a recording and cross-checked against IOM displacement-tracking data, Trinidadian reporting from the Guardian and Newsday, and filings from Amnesty International, Human Rights Watch and the U.S. State Department."
        ],
        "points": [
          [
            "A housekeeper",
            "who crossed by open boat."
          ],
          [
            "A Venezuelan doctor",
            "now cleaning houses because Trinidad will not recognize her degree."
          ],
          [
            "Andreina Briceño Ventura-Brown",
            "of La Casita."
          ],
          [
            "A UNHCR protection officer",
            "for Trinidad and Tobago."
          ]
        ]
      },
      {
        "title": "What did not go well",
        "body": [
          "I meant to publish by January; it went up in March, after other classes pushed it down my list for a month I did not have. And most of the people I interviewed already agreed with the paper's argument. The version I would write next puts more of the Trinidadian side in the room too."
        ]
      },
      {
        "title": "Grading it myself first",
      "slots": ["vz-3"],
        "body": [
          "I graded the paper against my own criteria before anyone else did, and I wrote down where it fell short."
        ],
        "points": [
          [
            "Research",
            "7 out of 8"
          ],
          [
            "Analysis",
            "7"
          ],
          [
            "Interviews",
            "6"
          ],
          [
            "Communication",
            "4, because I published late and rushed the final read-through"
          ]
        ]
      },
      {
        "title": "From La Casita's book box to a personal project exhibition",
        "body": [
          "Built and defended as my IB Middle Years Programme Personal Project, with a full report on the planning, the criteria I graded my own work against, and what I would do differently.",
          "Presented on this board at the school's Personal Project Exhibition: the interviews, the drivers behind the migration, the routes across the Bocas del Dragón, and the case built line by line back to the two goals it started from."
        ],
        "slots": [
          "vz-2",
          "vz-4"
        ]
      }
    ],
    readers: [
      {
        "kicker": "Read it here",
        "heading": "The paper and the report, top to bottom",
        "intro": "Scroll through either document without leaving the page. The PDFs open in a new tab as well.",
        "items": [
          {
            "kicker": "Published paper",
            "title": "Venezuelan Immigration and Integration to Trinidad and Tobago in Recent Years",
            "pages": 42,
            "blurb": "The full 42-page paper as published on SSRN.",
            "pdf": "/assets/docs/venezuela-paper.pdf",
            "dir": "/assets/docs/venezuela-paper"
          },
          {
            "kicker": "Final report",
            "title": "MYP Personal Project Final Report",
            "pages": 15,
            "blurb": "The planning, the learning goal, the process and my reflection, written for the IB Middle Years Programme.",
            "pdf": "/assets/docs/personal-project-report.pdf",
            "dir": "/assets/docs/personal-project-report"
          }
        ]
      }
    ],
    facts: [["Type", "Publication"], ["Topic", "Venezuelan migration to Trinidad & Tobago"], ["Length", "42 pages · 62 sources"], ["Venue", "SSRN"], ["When", "November 2024 – May 2025"]],
    hero: "vz-2",
    slots: [
      { key: "vz-1", ratio: "3 / 4", label: "The paper's title page, published on SSRN" },
      { key: "vz-2", ratio: "2200 / 1841", label: "Presenting the work at the Personal Project Exhibition" },
      { key: "vz-3", ratio: "995 / 1202", label: "The first page of the final report, with the planning and the learning goal" },
      { key: "vz-4", ratio: "888 / 1600", label: "Explaining the project at the Personal Project Exhibition" }
    ],
    next: { title: "Next: CSR-x", lede: "Environmental epigenetics, summer 2026.", href: "Research-CSRx.dc.html", label: "Go to CSR-x" }
  },
  {
    file: "Research-CSRx.dc.html", section: "research", parent: { label: "Research & projects", href: "Research.dc.html" },
    eyebrow: "Research · Epigenetics", title: "CSR-x", lede: "A systematic review of 33 studies on PAH exposure, epigenetic aging and lung cancer risk.",
    desc: "CSR-x, a selective remote research program. Our systematic review of 33 studies on polycyclic aromatic hydrocarbon exposure, epigenetic age acceleration and lung cancer risk, with the full paper and poster.",
    intro: "PAHs, polycyclic aromatic hydrocarbons, are wherever something has been burned: exhaust, cigarette smoke, charred food. At CSR-x, with a small remote cohort, I spent five weeks reviewing the evidence on what chronic exposure to them does at the level of the genome, not just the lungs, and we wrote it up as a paper and a poster.",
    link: { href: "https://www.csr-x.org/", label: "See it on csr-x.org" },
    media: [
      {
        "title": "Five weeks, remote, student-led",
        "body": [
          "CSR-x, the Collaborative Summer Research eXperience, is a selective remote program with no professor running the room. I was in the Biomedical and Health Sciences track, Cohort #2: five mentees and two mentors building one piece of research together."
        ],
        "points": [
          [
            "Tracks",
            "AI and data science, biomedical and health sciences, environmental science, cognitive science, and economics. Mine was biomedical."
          ],
          [
            "When",
            "July to August 2026. The last database searches were run between July 28 and August 3."
          ]
        ]
      },
      {
        "title": "The question",
        "body": [
          "PAHs, polycyclic aromatic hydrocarbons, are organic compounds made of two or more fused aromatic rings, formed when organic material burns incompletely. People meet them at work in coke-oven work, coal mining and chimney sweeping, at home through smoky coal, and every day through vehicle emissions, tobacco smoke and charred meat.",
          "Our research question: how is PAH exposure associated with epigenetic age acceleration and lung cancer risk?"
        ],
        "points": [
          [
            "Epigenetic age",
            "An estimate of biological aging from DNA methylation patterns, compared with how old someone actually is."
          ],
          [
            "The gap",
            "Few studies had looked at the full pathway from exposure to epigenetic aging to lung cancer, and none had measured all of it in one population."
          ]
        ],
        "slots": [
          "csrx-3"
        ]
      },
      {
        "title": "The paper",
        "body": [
          "Our work became a 23-page systematic review, “Evaluating the Association Between Polycyclic Aromatic Hydrocarbon Exposure, Epigenetic Age Acceleration, and Lung Cancer Risk”, with seven authors from seven institutions. The screenshot is its page on csr-x.org, and the whole paper can be read at the bottom of this page."
        ],
        "points": [
          [
            "Type",
            "A systematic review and evidence map."
          ],
          [
            "Cohort",
            "CSR-x Biomedical and Health Sciences Cohort #2."
          ],
          [
            "Authors",
            "Seven: two mentors and five mentees."
          ]
        ],
        "links": [
          {
            "href": "/assets/docs/csrx-paper.pdf",
            "label": "Open the paper (PDF)"
          }
        ]
      },
      {
        "title": "The team",
        "body": [
          "The five mentees were the reviewers. The two mentors checked every record in the screening tracker and confirmed each final decision to include or exclude a study."
        ],
        "points": [
          [
            "Mentors",
            "Sahil Gogna (Santa Teresa High School) and Vivian Monteiro (Awty International School)."
          ],
          [
            "Mentees",
            "Santiago Aguilera (Perkiomen School), Noemí Alvarado (ITMO University), Emily Koyfman (Clear Creek High School), Gurkriti Kochhar (Adlai E. Stevenson High School) and Snigdha Malhotra (Eagan High School)."
          ]
        ]
      },
      {
        "title": "How the review was done",
        "body": [
          "The review follows the PRISMA 2020 guidelines for systematic reviews, from a record-level screening tracker through to an evidence matrix, an evidence map and a heterogeneity analysis."
        ],
        "points": [
          [
            "Search",
            "PubMed, ScienceDirect and Google Scholar, with 22 search terms combined with AND and OR, including “PAH exposure”, “DNA methylation”, “epigenetic age acceleration” and “benzo[a]pyrene”."
          ],
          [
            "Screen",
            "One of five reviewers screened each record: duplicates, title and abstract, full text, then an evidence pathway and an evidence category (primary, mechanistic or background)."
          ],
          [
            "Extract",
            "Each included study went into a standardized evidence matrix: design, population, sample size, exposure biomarker, methylation method, epigenetic clock, effect estimate, confidence interval, confounders, strengths and limitations."
          ],
          [
            "Synthesise",
            "Five evidence pathways, each rated strong, moderate, limited, inconsistent, mechanistically plausible or not adequately studied, followed by an analysis of heterogeneity."
          ]
        ],
        "slots": [
          "csrx-prisma"
        ]
      },
      {
        "title": "From 53 records to 33 studies",
        "body": [
          "The PRISMA flow chart in the paper tracks every record."
        ],
        "points": [
          [
            "Identified",
            "53 records: PubMed 16, Google Scholar 29, ScienceDirect 8."
          ],
          [
            "Screened",
            "3 duplicates removed, leaving 50; 9 excluded."
          ],
          [
            "Retrieved",
            "41 sought, 6 not retrieved, 35 assessed for eligibility."
          ],
          [
            "Included",
            "2 excluded (one did not meet the inclusion criteria, one had an ineligible design), leaving 33 studies."
          ]
        ]
      },
      {
        "title": "The 33 studies",
        "body": [
          "The evidence base is varied, which is both its strength and the reason the studies are hard to compare."
        ],
        "points": [
          [
            "Human or mechanistic",
            "Nearly 73% of the studies were in humans; the rest were cell and animal studies of mechanism."
          ],
          [
            "Designs",
            "Cross-sectional 14, case-control 8, longitudinal 2, plus repeated-measures, in vitro and Mendelian randomization designs."
          ],
          [
            "Where",
            "14 of the 33 studies were done in China, and occupational cohorts were overrepresented overall."
          ],
          [
            "Samples",
            "Urine for internal PAH exposure, blood for DNA methylation, and buccal and lung cells."
          ],
          [
            "Clocks",
            "First-generation (Horvath, Hannum, Zhang) and second-generation (PhenoAge, GrimAge)."
          ]
        ]
      },
      {
        "title": "What we found: exposure and DNA methylation",
        "body": [
          "PAH exposure was consistently associated with altered nuclear and mitochondrial DNA methylation, most often as reduced methylation. The same loci kept appearing: AHRR, F2RL3, ACBD6, CYP1A1, GSTP1 and GSTM1 in the nucleus, and MT-ATP6 and MT-ATP8 in the mitochondria.",
          "Smoking complicates it: tobacco smoke is a major source of PAHs and also changes methylation at AHRR and F2RL3 on its own."
        ]
      },
      {
        "title": "What we found: exposure and epigenetic aging",
        "body": [
          "The link to faster epigenetic aging was moderate to strong, and clearest with second-generation clocks such as GrimAge and PhenoAge."
        ],
        "points": [
          [
            "Coke-oven workers",
            "In Poland, 40.8% of exposed workers had a DNA methylation age above their real age, against 15.6% of controls (p = 0.007)."
          ],
          [
            "Household coal",
            "In never-smoking women in Xuanwei, China, each standard-deviation rise in household PAH exposure went with 0.77 more years of GrimAge acceleration (95% CI 0.36 to 1.19)."
          ],
          [
            "Timing matters",
            "In young children, current exposure went with older epigenetic age, while prenatal estimates pointed the other way but were not significant."
          ],
          [
            "The clock matters",
            "In 73 healthy adults, only PhenoAge acceleration was significantly linked to the chemical mixture."
          ]
        ]
      },
      {
        "title": "What we found: epigenetic aging and lung cancer",
        "body": [
          "Faster epigenetic aging predicted later lung cancer in observational studies, but a Mendelian randomization study did not support a causal effect."
        ],
        "points": [
          [
            "Never-smokers",
            "Each extra year of GrimAge acceleration went with 19% higher odds of lung cancer (95% CI 1.06 to 1.34), in 80 cases and 83 controls in Shanghai."
          ],
          [
            "Over 17 years",
            "146 incident lung cancers, with a dose-response across PhenoAge, GrimAge and a mortality risk score."
          ],
          [
            "The caution",
            "Epigenetic aging looks like a marker of risk, not a proven cause."
          ]
        ]
      },
      {
        "title": "What we found: exposure and lung cancer",
        "body": [
          "This was the best-supported link in the whole pathway."
        ],
        "points": [
          [
            "Occupational",
            "The pooled SYNERGY study: 16,901 cases and 20,965 controls across 14 case-control studies in Europe and Canada. Cumulative benzo[a]pyrene exposure was linked to lung cancer after adjusting for smoking, with odds ratios of 1.11 in men and 1.21 in women."
          ],
          [
            "Household",
            "In 1,015 never-smoking women in Xuanwei and Fuyuan, each standard-deviation rise in a cluster of 25 PAHs went with an odds ratio of 2.21."
          ],
          [
            "Internal dose",
            "Each standard-deviation rise in blood BPDE-albumin adducts, a marker of activated benzo[a]pyrene, went with an odds ratio of 1.46 (p = 0.005)."
          ],
          [
            "Methylation",
            "Five CpG sites statistically accounted for about 58% of the link between benzo[a]pyrene and lung cancer, which fits a methylation pathway but is not proof of one."
          ]
        ]
      },
      {
        "title": "What we found: the mechanism",
        "body": [
          "The mechanistic studies fit together: the body turns benzo[a]pyrene into a reactive metabolite, BPDE, which can bind DNA and trigger oxidative stress and DNA damage."
        ],
        "points": [
          [
            "Oxidative stress",
            "A 50% rise in urinary 1-hydroxypyrene went with an 11 to 13% rise in oxidative stress biomarkers."
          ],
          [
            "DNA damage",
            "Firefighters exposed to wildfire smoke showed 22% more DNA damage on a comet assay, although smoke is a mixture."
          ],
          [
            "In cells",
            "Human lung cells exposed to benzo[a]pyrene formed DNA adducts and micronuclei, and their cell cycle was disrupted."
          ]
        ]
      },
      {
        "title": "How certain is it?",
        "body": [
          "Certainty decreases as the pathway goes downstream. The whole pathway is biologically plausible but still inferred, because no study measured every step in one group of people."
        ],
        "points": [
          [
            "Strong",
            "PAH exposure and lung cancer, in occupational, household and internal-dose studies."
          ],
          [
            "Highly supportive, but varied",
            "PAH exposure with DNA methylation and with epigenetic age acceleration."
          ],
          [
            "Least established",
            "Epigenetic aging as the thing that actually carries PAH exposure to lung cancer."
          ]
        ]
      },
      {
        "title": "The limits, and what comes next",
        "body": [
          "The paper is explicit about what it cannot say."
        ],
        "points": [
          [
            "Designs",
            "Most studies were cross-sectional or case-control, so they cannot show cause and effect over time."
          ],
          [
            "Exposure",
            "Many relied on urinary metabolites, which reflect recent exposure, not the chronic exposure that lung cancer takes years to follow."
          ],
          [
            "Mixtures",
            "PAHs came mixed with tobacco smoke, coal dust and particulates, so single compounds were hard to isolate."
          ],
          [
            "Generalizability",
            "Occupational cohorts and studies from China were overrepresented, and blood stood in for lung tissue."
          ],
          [
            "Next",
            "A prospective cohort that measures exposure, several epigenetic clocks and lung cancer outcomes in the same people, with repeated exposure measures, paired blood and lung samples and more varied populations."
          ]
        ]
      },
      {
        "title": "My part",
        "body": [
          "I was one of the five reviewers. Reviewers screened records against the inclusion criteria, put studies into the shared evidence matrix, and each wrote up one of the five evidence pathways. For my part I built a large table tracking the studies and did a close read of seven of them.",
          "The same instinct runs through SanaSanita and the Venezuela paper: a health outcome nobody disputes, traced back to a mechanism most people never see."
        ]
      },
      {
        "title": "The poster",
        "body": [
          "We also presented the review as a 36 by 42 inch poster, “A Systematic Review and Evidence Map”, built around three diagrams of how PAH exposure connects to epigenetic change and lung cancer. Each is explained below."
        ],
        "points": [
          [
            "Format",
            "Background, research question, methods, results, discussion, limitations and conclusion, with three evidence maps."
          ]
        ],
        "slots": [
          "csrx-poster"
        ],
        "links": [
          {
            "href": "/assets/docs/csrx-poster.pdf",
            "label": "Open the poster (PDF)"
          }
        ]
      },
      {
        "title": "Evidence map 1: exposure, methylation and the lung",
        "body": [
          "Where PAHs come from, how the body activates them, and the nuclear and mitochondrial methylation changes that follow. Each 1-SD increase in plasma BPDE-albumin adducts was associated with greater lung cancer odds (OR = 1.46; p = 0.005)."
        ]
      },
      {
        "title": "Evidence map 1",
        "slots": [
          "csrx-fig1"
        ],
        "gallery": true,
        "wide": true
      },
      {
        "title": "Evidence map 2: epigenetic aging and lung cancer risk",
        "body": [
          "From exposure to epigenetic age acceleration, and on to lung cancer. Among never-smokers there were 19% higher odds of future lung cancer for each additional year of GrimAge acceleration. A “causal uncertainty panel” shows why that is only an association: Mendelian randomization found little evidence that genetically predicted epigenetic age acceleration directly causes lung cancer."
        ]
      },
      {
        "title": "Evidence map 2",
        "slots": [
          "csrx-fig2"
        ],
        "gallery": true,
        "wide": true
      },
      {
        "title": "Evidence map 3: oxidative stress, DNA damage and carcinogenesis",
        "body": [
          "The mechanisms inside lung cells, and the human evidence on the right. The SYNERGY analysis of 16,901 cases linked occupational PAH exposure to lung cancer, and never-smoking women exposed to smoky-coal combustion also showed elevated risk. The poster's own caution: biomarker evidence is indirect, not equivalent to diagnosed cancer."
        ]
      },
      {
        "title": "Evidence map 3",
        "slots": [
          "csrx-fig3"
        ],
        "gallery": true,
        "wide": true
      }
    ],
    readers: [
      {
        "kicker": "Read it here",
        "heading": "The paper, top to bottom",
        "intro": "The full review, page by page. Scroll through it without leaving the page; the PDF opens in a new tab as well.",
        "items": [
          {
            "kicker": "Review paper",
            "title": "Evaluating the Association Between Polycyclic Aromatic Hydrocarbon Exposure, Epigenetic Age Acceleration, and Lung Cancer Risk",
            "pages": 23,
            "blurb": "The full 23-page systematic review: abstract, introduction, methods, five results sections, discussion, research gaps, future directions and conclusion, with references.",
            "pdf": "/assets/docs/csrx-paper.pdf",
            "dir": "/assets/docs/csrx-paper"
          }
        ]
      }
    ],
    facts: [["Type", "Systematic review and evidence map"], ["Program", "CSR-x, Collaborative Summer Research eXperience"], ["Cohort", "Biomedical and Health Sciences Cohort #2"], ["Focus", "PAH exposure · epigenetic aging · lung cancer"], ["Evidence", "53 records screened, 33 studies included"], ["Team", "5 mentees and 2 mentors, 7 institutions"], ["When", "July to August 2026"]],
    hero: "csrx-4",
    slots: [
      { key: "csrx-4", ratio: "1133 / 724", label: "The paper on csr-x.org" },
      { key: "csrx-3", ratio: "7 / 5", label: "CSR-x 2026 Program, certificate of completion" },
      { key: "csrx-prisma", ratio: "704 / 752", label: "The PRISMA flow chart from the paper: 53 records screened down to 33 studies" },
      { key: "csrx-poster", ratio: "2000 / 2333", label: "Our 36 by 42 inch poster, “A Systematic Review and Evidence Map”" },
      { key: "csrx-fig1", ratio: "1474 / 746", label: "Evidence map 1: PAH exposure, DNA-methylation alterations and lung-related outcomes" },
      { key: "csrx-fig2", ratio: "1474 / 772", label: "Evidence map 2: PAH exposure, epigenetic age acceleration and lung cancer risk" },
      { key: "csrx-fig3", ratio: "1474 / 726", label: "Evidence map 3: PAH exposure, oxidative stress, DNA damage and carcinogenic processes" }
    ],
    next: { title: "Leadership & service", lede: "The work that is not assigned.", href: "Leadership.dc.html", label: "See leadership" }
  },
  /* -------------------------------------------------------- leadership ---- */
  {
    file: "Leadership-HOSA.dc.html", section: "leadership", parent: { label: "Leadership & service", href: "Leadership.dc.html" },
    eyebrow: "Leadership · Founder & President", title: "HOSA", lede: "Future Health Professionals. Perkiomen chapter.",
    desc: "Founded and leads Perkiomen's HOSA chapter, Future Health Professionals.",
    intro: "I started Perkiomen's HOSA chapter because the school did not have one. HOSA, Future Health Professionals, is the national organization for students going into healthcare.",
    media: [
      {
        "title": "Starting it",
        "body": [
          "Starting it meant a charter, an advisor, a room and enough people to fill it. I founded the chapter in February 2026 and I have been its president ever since."
        ]
      },
      {
        "title": "The clothing and food drive",
        "body": [
          "From October 13 to 23, HOSA and the Community Service Club ran a clothing and food drive, collecting donations at tables in the dining hall and student center during lunch.",
          "Donations were worth points: heavier items counted for more, and a raffle rewarded the students who gave. We raised over 1,000 points, the equivalent of more than 300 pieces of clothing and food for the community."
        ],
        "points": [
          [
            "1 point",
            "Socks or canned food."
          ],
          [
            "2 points",
            "A shirt or top, shorts, or a family-size food item."
          ],
          [
            "4 points",
            "Pants, or a large multi-box of food."
          ],
          [
            "5 to 7 points",
            "Sweaters and hoodies, light jackets, and heavy winter jackets."
          ]
        ],
        "slots": [
          "hosa-5"
        ]
      },
      {
        "title": "Where it goes",
        "body": [
          "What we collected goes to nonprofits in Pennsylvania. We are working with organizations such as Cutloose Cares to donate what the school raised, and with local stores that support our school."
        ]
      },
      {
        "title": "Volleyball and bracelets",
        "body": [
          "The chapter also ran a volleyball tournament with La Casa Latina for Childhood Cancer Awareness Month. It was on a Friday night at the Hollenbach Athletic Center, and the money went to Alex's Lemonade Stand Foundation. We sold cancer bracelets as well. More tournaments are planned."
        ],
        "slots": [
          "hosa-4"
        ]
      },
      {
        "title": "Guest speakers",
        "body": [
          "HOSA invites professionals to speak to students who are not familiar with the health professions. This talk was about athletic training."
        ],
        "slots": [
          "hosa-8",
          "hosa-9"
        ]
      },
      {
        "title": "At the table",
        "body": [
          "HOSA's table in the dining hall, with a sign, surgical tools in their sterile packs and a model of the human torso to open up and explain.",
          "The volleyball tournament, with a basket of cancer-awareness bracelets by the court, was held in the gym a few weeks later."
        ],
        "slots": [
          "hosa-6",
          "hosa-7"
        ]
      },
      {
        "title": "Around the chapter",
        "slots": [
          "hosa-1",
          "hosa-2"
        ],
        "gallery": true
      }
    ],
    facts: [["Role", "Founder & President"], ["Since", "February 2026, as founder and president"], ["Drive", "1,000+ points, about 300+ items"], ["Organization", "HOSA"], ["School", "Perkiomen"]],
    hero: "hosa-1",
    slots: [
      { key: "hosa-1", ratio: "3 / 4", label: "Addressing the room at a school event" },
      { key: "hosa-2", ratio: "4 / 3", label: "With fellow students in the gym" },
      { key: "hosa-8", ratio: "1230 / 922", label: "Guest speakers explaining what athletic trainers do" },
      { key: "hosa-9", ratio: "1040 / 650", label: "Students listening to the talk" },
      { key: "hosa-6", ratio: "1125 / 1500", label: "Holding an anatomy model at the HOSA table" },
      { key: "hosa-7", ratio: "1125 / 1500", label: "The HOSA volleyball tournament, with the cancer-awareness bracelets" },
      { key: "hosa-5", ratio: "990 / 1320", label: "Poster for the HOSA and Community Service Club clothing and food drive" },
      { key: "hosa-4", ratio: "848 / 1090", label: "Poster for the Perk HOSA and La Casa Latina volleyball tournament for Childhood Cancer Awareness" }
    ],
    next: { title: "Next: Model UN", lede: "Delegate at Princeton and Eagle MUNC.", href: "Leadership-MUN.dc.html", label: "Go to Model UN" }
  },
  {
    file: "Leadership-MUN.dc.html", section: "leadership", parent: { label: "Leadership & service", href: "Leadership.dc.html" },
    eyebrow: "Leadership · Delegate", title: "Model UN", lede: "Representing a country that is not mine.",
    desc: "Model UN delegate at Perkiomen School. Verbal Commendation at the 2025 Princeton Model United Nations Conference, and Eagle MUNC.",
    intro: "In Model UN you are given a country, a committee and a problem. You argue the case as that country would, whatever you think yourself.",
    body: ["At the 2025 Princeton Model United Nations Conference I represented Nigeria in SPECPOL, the Special Political and Decolonization Committee, for Perkiomen School. The secretaries-general gave me a Verbal Commendation. I also went to Eagle MUNC. At GVMUN I direct the journalism team, which is the other side of Model UN."],
    awards: {
      title: "Recognition",
      lede: "",
      groups: [
        { title: "Princeton Model United Nations Conference 2025", items: [
          { label: "Verbal Commendation", detail: "Awarded for representing Nigeria in SPECPOL. Parsippany, New Jersey, November 20th to 23rd, 2025." }
        ]}
      ]
    },
    tbd: "Committee topics, how many conferences, and what you argued at Eagle MUNC. Send these and this page fills in.",
    facts: [["Role", "Delegate"], ["Princeton (PMUNC 2025)", "Nigeria, SPECPOL"], ["Recognition", "Verbal Commendation"], ["Also", "Eagle MUNC"]],
    slots: [
      { key: "mun-1", ratio: "5 / 6", label: "At Eagle MUNC" },
      { key: "mun-2", ratio: "4 / 3", label: "Verbal Commendation, PMUNC 2025" }
    ],
    next: { title: "Next: GVMUN", lede: "Directing the press corps.", href: "Leadership-GVMUN.dc.html", label: "Go to GVMUN" }
  },
  {
    file: "Leadership-GVMUN.dc.html", section: "leadership", parent: { label: "Leadership & service", href: "Leadership.dc.html" },
    eyebrow: "Leadership · Director of Journalism", title: "GVMUN", lede: "Global Virtual Model United Nations. Six articles on world issues, published to its newsletter.",
    desc: "Director of Journalism at GVMUN, running the press corps for the conference.",
    intro: "I am Director of Journalism for the Global Virtual Model United Nations. Most delegates argue one country's position. The press corps describes all of them.",
    media: [
      {
        "title": "The newsroom",
        "body": [
          "Model UN taught me to argue a case that is not my own. The newsroom is the other side. I describe every case in the room accurately, including the ones I disagree with.",
          "From March to August 2026 I was GVMUN's journalism intern. I wrote to deadlines for readers who were not in the room. Since September 2026 I have been the Journalism Director, and I manage the newsroom's articles."
        ]
      },
      {
        "title": "Published to the organization's newsletter",
        "body": [
          "Each article was published to the organization's newsletter. Each takes one live world issue, explains what is happening, who is affected and what could come next, and cites its sources at the end."
        ],
        "points": [
          [
            "Global health",
            "AI in clinical trials, and who gets access to new medicines."
          ],
          [
            "Climate",
            "Record ocean heat and the Super El Niño, and Europe's wildfire summer."
          ],
          [
            "Conflict",
            "The humanitarian crisis across Iran, Lebanon and Gaza."
          ],
          [
            "Economy",
            "How an energy shock turns into inflation."
          ],
          [
            "Diplomacy",
            "A state visit and the tension behind it."
          ]
        ]
      },
      {
        "title": "The one closest to my own work",
        "body": [
          "The article on AI-based clinical trials is the one closest to my own work. It asks whether a faster, cheaper way to test drugs reaches the regions that need it most, or only the ones that already have the infrastructure. SanaSanita and my time at a public hospital in Veracruz ask the same question."
        ]
      },
      {
        "title": "What it gave me",
        "body": [
          "Publishing under a deadline taught me to write clearly and manage my time. Covering current events week after week taught me a lot about international relations. I now bring one habit into my research: I only claim what the evidence shows."
        ]
      }
    ],
    readers: [
      {
        "kicker": "The articles",
        "heading": "The six articles",
        "intro": "Pick an article on the left and scroll. Each opens as the original pages, and you can open the PDF in a new tab.",
        "items": [
          {
            "kicker": "Global health",
            "title": "Advancements in AI-based clinical trial designs are unveiled at the 2026 Clinical Trial Accelerator Initiative to speed up drug delivery to resource-limited regions",
            "pages": 4,
            "blurb": "PAHO's AI-based Clinical Trial Accelerator, launched in April 2026. What AI could do for trial timelines and costs in lower-resource regions, and the governance and ethics worries that come with it.",
            "pdf": "/assets/docs/ctai.pdf",
            "dir": "/assets/docs/ctai"
          },
          {
            "kicker": "Climate",
            "title": "Record-breaking ocean temperatures are reported for June, highlighting the continuing effects of climate change and El Niño",
            "pages": 5,
            "blurb": "The 2026 \"Super El Niño\": how warm water off Peru changes weather worldwide, and why analysts warn of food-price shocks lasting into 2028.",
            "pdf": "/assets/docs/el-nino.pdf",
            "dir": "/assets/docs/el-nino"
          },
          {
            "kicker": "Conflict and displacement",
            "title": "Humanitarian crisis worsens across Iran, Lebanon, and Gaza as civilian casualties and displacement rise",
            "pages": 8,
            "blurb": "Millions displaced across the region, shelters overcrowded, and water and electricity running short, and what that means for the countries receiving refugees.",
            "pdf": "/assets/docs/middle-east.pdf",
            "dir": "/assets/docs/middle-east"
          },
          {
            "kicker": "Economy",
            "title": "Global inflation risks rise as sustained energy disruption feeds through to transportation and production costs",
            "pages": 4,
            "blurb": "How disruption around the Strait of Hormuz, which carries about a fifth of the world's oil, pushes up transport and production costs everywhere.",
            "pdf": "/assets/docs/inflation.pdf",
            "dir": "/assets/docs/inflation"
          },
          {
            "kicker": "Diplomacy",
            "title": "King Charles III begins a four-day state visit to the United States, meeting President Trump and addressing Congress amid renewed focus on UK–US relations",
            "pages": 4,
            "blurb": "The April 27 to 30, 2026 visit, the monarch's first in nearly two decades, during the 250th year of the United States, and the tensions behind the ceremony.",
            "pdf": "/assets/docs/king-charles.pdf",
            "dir": "/assets/docs/king-charles"
          },
          {
            "kicker": "Climate and economy",
            "title": "Europe faces another wave of extreme heat and wildfires as the European Union calls for greater investment in fire prevention, with the economic damage from this summer's fires already reaching billions of euros",
            "pages": 5,
            "blurb": "The 2026 summer fires across Spain, France, Greece, Belgium, Portugal, Croatia and Germany, and the EU's push for investment in prevention.",
            "pdf": "/assets/docs/wildfires.pdf",
            "dir": "/assets/docs/wildfires"
          }
        ]
      }
    ],
    facts: [["Role", "Director of Journalism"], ["Conference", "GVMUN"], ["Term", "Intern March – August 2026, Director since September 2026"], ["Also", "Model UN delegate"]],
    hero: "gvmun-1",
    slots: [
      { key: "gvmun-1", ratio: "1173 / 470", label: "The top of one of my articles in GVMUN's newsletter" },
      { key: "gvmun-2", ratio: "4 / 3", label: "The press corps" }
    ],
    next: { title: "Next: Student Council / Senate", lede: "Elected at ISPS and at Perkiomen.", href: "Leadership-StudentCouncil.dc.html", label: "Go to student government" }
  },
  {
    file: "Leadership-StudentCouncil.dc.html", section: "leadership", parent: { label: "Leadership & service", href: "Leadership.dc.html" },
    eyebrow: "Leadership · Student government", title: "Student Council / Senate", lede: "Elected to represent classmates at ISPS, and at Perkiomen.",
    desc: "Student Council at the International School of Port of Spain, and student government at Perkiomen School.",
    intro: "I have been in student government at two schools. Most of the job is listening to what people want fixed and working out what we can fix.",
    media: [
      {
        "title": "At ISPS",
        "body": [
          "I was Middle School Student Council Secretary, and in tenth grade I was my homeroom's representative. Stronger Together grew out of the council, when we saw that people needed help returning to in-person school."
        ],
        "points": [
          [
            "Middle School Student Council",
            "Secretary."
          ],
          [
            "Homeroom representative",
            "Tenth grade."
          ],
          [
            "Stronger Together",
            "A student-led community service club that grew out of the council."
          ]
        ]
      },
      {
        "title": "Chicago, January 2025",
        "body": [
          "Through ISPS's Student Council I went to the National Honor Society and National Student Council Conference in Chicago, run by the National Association of Secondary School Principals (NASSP). The theme was “Next Stop: Leadership”, and the certificate records 14 content hours from the conference schedule. I also got to meet a student council from Honduras, which was the part I remember best."
        ],
        "points": [
          ["Event", "National Honor Society and National Student Council Conference."],
          ["Dates", "January 31 to February 2, 2025."],
          ["Content hours", "14."],
          ["Role", "Student attendee."],
          ["Who I met", "A student council from Honduras."]
        ],
        "slots": ["stuco-room", "stuco-nassp"]
      },
      {
        "title": "At Perkiomen",
        "body": [
          "At Perkiomen I am President of the Class of 2027, I sit on Student Senate and I am a dorm proctor."
        ],
        "points": [
          [
            "Class of '27 President",
            "Student Senate."
          ],
          [
            "Dorm proctor",
            "Looking after the dorm."
          ],
          [
            "Alongside it",
            "HOSA, Model UN, the Perkiomenite and the Investment & Philanthropy Club, where I am secretary."
          ]
        ],
        "slots": ["stuco-bell", "stuco-chalk"]
      },
      {
        "title": "Why I take these on",
        "body": [
          "I started HOSA and I direct the GVMUN newsroom for the same reason. I saw something missing and took it on instead of waiting."
        ]
      }
    ],
    facts: [["Roles", "ISPS Student Council Secretary · Class of '27 President"], ["Schools", "ISPS · Perkiomen"], ["Started", "2021"]],
    hero: "stuco-chalk",
    slots: [
      { key: "stuco-1", ratio: "4 / 3", label: "Student Council at ISPS" },
      { key: "stuco-2", ratio: "4 / 3", label: "Senate at Perkiomen" },
      { key: "stuco-3", ratio: "1 / 1", label: "A council event" },
      { key: "stuco-bell", ratio: "1600 / 1067", label: "Ringing the bell as a procession climbs the steps, 2027 chalked underfoot" },
      { key: "stuco-chalk", ratio: "1600 / 1067", label: "Chalking the steps with two classmates" },
      { key: "stuco-room", ratio: "1600 / 1200", label: "Between sessions at the NASSP conference in Chicago, January 2025" },
      { key: "stuco-nassp", ratio: "1100 / 1524", label: "Certificate of participation, NHS and National Student Council Conference, Chicago, January 2025" }
    ],
    next: { title: "Next: Hospital Shadowing", lede: "Time on the floor.", href: "Leadership-Shadowing.dc.html", label: "Go to shadowing" }
  },
  {
    file: "Leadership-Shadowing.dc.html", section: "leadership", parent: { label: "Leadership & service", href: "Leadership.dc.html" },
    eyebrow: "Leadership · Clinical", title: "Hospital Shadowing", lede: "Eleven days at a public pediatric hospital in Veracruz.",
    desc: "Hospital shadowing. Observing clinical care first-hand.",
    intro: "I spent eleven days shadowing at a public pediatric hospital in Veracruz, Mexico, in the summer of 2026.",
    body: [
      "I shadowed at the Torre Pediátrica of the Hospital de Alta Especialidad de Veracruz (HAEV), a public hospital under Mexico's IMSS-Bienestar system. That was more than sixty hours over eleven days. I split my time between pediatric surgery consultations and operating rooms, an allergy and immunology consultory, and morning rounds with the surgical team."
    ],
    facts: [["Type", "Clinical observation"], ["Where", "Torre Pediátrica, HAEV, Veracruz"], ["Hours", "60+, over eleven days"], ["System", "IMSS-Bienestar, public"]],
    media: [
      {
        slots: ["sana-field-surgery"],
        title: "Nine days in the operating room",
        body: [
          "That monitor shows a laparoscope's view mid-procedure. Over nine days I watched an appendectomy on a four-year-old, a laparoscopic gallbladder removal on a six-year-old, a circumcision on a nine-year-old who had lived with untreated pain for years because no one had told his family it could be fixed, and the staged reduction of a newborn's omphalocele. The team improvised that one with colloid dressings and elastic bands because the equipment the procedure usually calls for was not in the building."
        ]
      },
      {
        slots: ["sana-field-rounds"],
        title: "Morning rounds",
        body: [
          "Every morning started with a physician presenting the overnight admissions and the day's planned cases to the residents and students on the team."
        ]
      },
      {
        title: "In the room",
        body: [
          "Most of the eleven days were spent a step behind the surgical team, watching, handing over what was asked for and keeping out of the way."
        ]
      },
      {
        slots: ["hosp-mri", "sana-field-teaching"],
        title: "Reading the images",
        body: [
          "Imaging was part of almost every case. I saw an MRI cholangiogram of the biliary tree on the radiology workstation, and an ultrasound talked through slowly on the classroom screen."
        ]
      },
      {
        slots: ["hosp-talk"],
        title: "Teaching sessions",
        body: [
          "Attending physicians gave short lectures to the residents and students between cases. One of them showed a published series in which about half of the children with appendicitis did not present with the classic signs."
        ]
      },
      {
        slots: ["hosp-mural", "hosp-facade"],
        title: "The hospital itself",
        body: [
          "The mural at the Hospital Regional de Veracruz was painted in 2004. It shows a physician holding a family in open hands. The building outside carries the city's coat of arms. The hospital has served the community since 1952."
        ]
      }
    ],
    slots: [
      { key: "shadow-1", ratio: "1796 / 2400", label: "In the operating room at HAEV" },
      { key: "sana-field-surgery", ratio: "1798 / 2400", label: "Laparoscopic view, mid-procedure" },
      { key: "sana-field-rounds", ratio: "2400 / 1790", label: "Morning case presentation" },
      { key: "sana-field-teaching", ratio: "3 / 4", label: "Reading an ultrasound with the team" },
      { key: "hosp-mri", ratio: "3 / 2", label: "MRI cholangiogram on the radiology workstation" },
      { key: "hosp-talk", ratio: "4 / 3", label: "A teaching session on appendicitis presentation" },
      { key: "hosp-mural", ratio: "3 / 4", label: "The Hospital Regional de Veracruz mural" },
      { key: "hosp-facade", ratio: "3 / 4", label: "The hospital facade" }
    ],
    next: { title: "Next: Volunteering", lede: "Community work, in and out of school.", href: "Leadership-Volunteering.dc.html", label: "Go to volunteering" }
  },
  {
    file: "Leadership-Volunteering.dc.html", section: "leadership", parent: { label: "Leadership & service", href: "Leadership.dc.html" },
    eyebrow: "Leadership · Service", title: "Volunteering", lede: "Community work, in and out of school.",
    desc: "Volunteering and community service work.",
    intro: "Service work that is not part of a club.",
    media: [
      {
        "title": "Be a Friend Project",
        "body": [
          "Since September 2026 I have been an ambassador for the Be a Friend Project, engaging our school community to write kind, vibrant letters to people who are bullied."
        ]
      },
      {
        "title": "Giving back with HOSA",
        "body": [
          "Through HOSA and the Community Service Club I helped run a clothing and food drive, more than 1,000 points of donations for local nonprofits, and a volleyball tournament with a bracelet sale for cancer awareness. The details are on the HOSA page."
        ]
      },
      {
        "title": "Out in the community",
        "body": [
          "The rest: a river clean-up, a water station at a race, and bingo with residents at a care home."
        ],
        "slots": [
          "vol-1",
          "vol-2",
          "vol-3"
        ],
        "gallery": true
      }
    ],
    facts: [["Type", "Community service"], ["Ambassador", "Be a Friend Project, since September 2026"], ["Also", "HOSA food and clothing drive"]],
    hero: "vol-1",
    slots: [
      { key: "vol-1", ratio: "1464 / 1600", label: "Pulling a tire out of the river on a clean-up day" },
      { key: "vol-2", ratio: "9 / 16", label: "Running a water station at a race" },
      { key: "vol-3", ratio: "3 / 4", label: "Bingo with residents at a care home" }
    ],
    next: { title: "Next: The Perkiomenite", lede: "Writing and editing the school paper.", href: "Leadership-Perkiomenite.dc.html", label: "Go to the Perkiomenite" }
  },
  {
    file: "Leadership-Perkiomenite.dc.html", section: "leadership", parent: { label: "Leadership & service", href: "Leadership.dc.html" },
    eyebrow: "Leadership · Co-Editor-in-Chief", title: "The Perkiomenite", lede: "Perkiomen's student newspaper, est. 1892.",
    desc: "Co-Editor-in-Chief of The Perkiomenite, Perkiomen School's student newspaper, and the author of its guide to campus clubs.",
    intro: "I am Co-Editor-in-Chief of The Perkiomenite. The September 2026 issue, Vol. VII, No. 1, was the first of the year and the first one I led.",
    body: ["The paper and GVMUN are alike. Both mean describing something accurately under a deadline for readers who were not there."],
    media: [
      {
        "title": "The paper",
        "body": [
          "The Perkiomenite is Perkiomen School's student newspaper. It was founded in 1892, has been published for over 130 years, and is organized and run entirely by students: every piece is written, photographed and edited by student journalists."
        ],
        "points": [
          [
            "What it covers",
            "Academic news, student activities, profiles of classmates and school events."
          ],
          [
            "This issue",
            "Vol. VII, No. 1, September 2026: the first of the year, and the first I led as co-editor-in-chief."
          ]
        ]
      },
      {
        "title": "My article: “A Brief Summary of Clubs on Campus”",
        "body": [
          "I write for the paper as well as lead it. A couple of weeks after the Perkiomen Club Fair, I wrote a guide for anyone who missed it. It covers what each club does and what it has done, so a new student can find a club to join."
        ],
        "points": [
          [
            "By",
            "Santiago Aguilera."
          ],
          [
            "Prompt",
            "The Club Fair at the student center."
          ],
          [
            "Beside it",
            "A photo of students presenting at a smartboard."
          ]
        ],
        "slots": [
          "perkmt-clubs"
        ]
      },
      {
        "title": "Twelve clubs, in short",
        "body": [
          "Three of the twelve are mine: HOSA, Model UN, and the Investment & Philanthropy Club, where I am secretary. The figures below are the ones printed in the article."
        ],
        "points": [
          [
            "Baking Club",
            "Bake sales that raise money for causes and organizations."
          ],
          [
            "Black Student Union",
            "Black history, culture, identity and representation, with a space to learn, discuss and celebrate."
          ],
          [
            "Community Service Club",
            "Fundraisers, service projects and volunteering, from soda pop tabs for the Ronald McDonald House to pediatric cancer fundraising."
          ],
          [
            "Investment & Philanthropy Club",
            "Students manage more than $50,000 in investments: they research companies, pitch them and vote."
          ],
          [
            "La Casa Latina",
            "Latin American culture and community."
          ],
          [
            "Model UN",
            "Representing countries and debating global issues, building research, diplomacy and public speaking."
          ],
          [
            "Morgan's Message",
            "Mental health awareness and student-athlete well-being."
          ],
          [
            "NAMI Club",
            "A student-led mental health organization: awareness, less stigma, fundraising, art trips."
          ],
          [
            "Paws for Panthers",
            "Animal-shelter volunteering and drives. It raised $200 for a local shelter."
          ],
          [
            "Perkiomen HOSA",
            "Future health professionals. It raised $700 for the American Cancer Society."
          ],
          [
            "Science Olympiad + Research",
            "A STEM competition club that works in teams across three competitions."
          ],
          [
            "STEM Club",
            "Hands-on science and engineering, including RC submarines and drones."
          ]
        ]
      },
      {
        "title": "From the issue",
        "body": [
          "The photo that ran with the paper's own “About The Perkiomenite” feature."
        ],
        "slots": [
          "perkmt-staff"
        ],
        "gallery": true
      }
    ],
    facts: [["Role", "Co-Editor-in-Chief"], ["Paper", "The Perkiomenite, est. 1892"], ["Latest issue", "Vol. VII, No. 1, September 2026"]],
    slots: [
      { key: "perkmt-masthead", ratio: "1445 / 406", label: "The Perkiomenite masthead, Vol. VII, No. 1, September 2026" },
      { key: "perkmt-clubs", ratio: "1434 / 965", label: "My article in The Perkiomenite" },
      { key: "perkmt-staff", ratio: "1600 / 1344", label: "From the “About The Perkiomenite” feature, September 2026" }
    ],
    next: { title: "Activities", lede: "Swimming, lifting, running and music.", href: "Activities.dc.html", label: "See the activities" }
  },
  /* ------------------------------------------------------------ drums ---- */
  {
    file: "Drums.dc.html", section: "drums", kind: "landing",
    eyebrow: "Music & Drums", title: "A kit, a pan, a piano and a voice", lede: "I have played drums since I was eleven, and a few other instruments since.",
    desc: "Music & Drums: drumming from SonoArte in Panama through the ISPS process journals, school musicals and the MYP e-Portfolio to the Perkiomen rock band, plus glockenspiel, piano, steel pan and voice.",
    intro: "I started drums in Panama at eleven and kept playing through three countries. I have also played the glockenspiel, the piano and the Trinidadian steel pan, and at Perkiomen I sing with the rock band. Most of these pages come from the process journals I kept in music class at ISPS between Grade 8 and Grade 10.",
    cards: [
      { eyebrow: "Panama · Trinidad", title: "SonoArte", href: "Drums-SonoArte.dc.html", body: "Where it started, in pandemic Panama, and carried on online from Trinidad." },
      { eyebrow: "Instruments", title: "Beyond the kit", href: "Drums-Instruments.dc.html", body: "Glockenspiel, piano, the Trinidadian steel pan, the mixing desk, and voice." },
      { eyebrow: "ISPS", title: "AP Vybz", href: "Drums-APVybz.dc.html", body: "Vice-president and drummer of the school's music organization." },
      { eyebrow: "ISPS · Grades 8 to 10", title: "School Musicals", href: "Drums-Musicals.dc.html", body: "Beauty and the Beast, Legally Blonde and Mamma Mia!: three pits, three years." },
      { eyebrow: "Grade 10", title: "MYP e-Portfolio", href: "Drums-MYPPortfolio.dc.html", body: "An EDM genre study and “Take on Me” on drums, with both tasks to read in full." },
      { eyebrow: "Perkiomen", title: "Rock band", href: "Drums-Rockband.dc.html", body: "Drums and vocals at Perkiomen." }
    ],
    stepsEyebrow: "Growth",
    stepsTitle: "How it grew",
    steps: [
      ["Grade 8 · Learning the kit", "My Instrument and Me: “Sunday Bloody Sunday” by U2, four and a half pages of sheet music, a retake on the summative and my first lessons in tuning an acoustic kit. Then Instrumental Communities: teaching two classmates the beat of “As It Was” and drumming in the Beauty and the Beast pit."],
      ["Grade 9 · Beyond the kit", "Glockenspiel for the school song, drums on “Waka Waka” at International Day, a unit at the mixing desk, my first time on a tenor steel pan for visitors from Alaska, and five drum pieces plus piano in Legally Blonde."],
      ["Grade 10 · Exams and shows", "The school song on piano, an 8 out of 8 on “Upside Down”, 29 out of 30 on the theory test, the “Take on Me” e-Portfolio pushed toward 186 BPM, and Mamma Mia!: eleven pieces prepared, two on stage. Then the ISPS Staff Band, playing “School's Out” to close the year."],
      ["Perkiomen · Now", "The rock band, on drums and now on vocals too: “De música ligera” by Soda Stereo."]
    ],
    quote: { text: "I believe that this quarter is the start of my full dedication to drumming.", by: "Process journal, Grade 8" },
    facts: [["Instruments", "Drums, glockenspiel, piano, steel pan, voice"], ["Stages", "Six, across three countries"], ["Music II class", "Two students, down from eighteen"]],
    slots: [
      { key: "drums-hero", ratio: "1170 / 1556", label: "Behind the kit" }
    ],
    next: {"title": "The rest of what I do", "lede": "Swimming, lifting and running.", "href": "Activities.dc.html", "label": "See the activities"}
  },
  {
    file: "Drums-SonoArte.dc.html", section: "drums", parent: { label: "Music & Drums", href: "Drums.dc.html" },
    eyebrow: "Music & Drums · Stage one", title: "SonoArte", lede: "Where it started, in pandemic Panama, and kept going from Trinidad.",
    desc: "SonoArte, the music school in Panama where I started drumming at eleven, and the online lessons that carried on from Trinidad.",
    intro: "SonoArte is a music school in Panama, and it is where I started playing drums. I began in the middle of the pandemic, and when we moved to Trinidad in 2021 I kept taking lessons with SonoArte online.",
    media: [
      {
        "title": "Before the kit",
        "body": [
          "I did not start with drums. I played the violin at four or five and the piano at six or seven, and stayed a beginner at both. When I stopped I did not expect to go back to music. Drums, at eleven, were the thing that stuck."
        ],
        "points": [
          [
            "Violin",
            "Around age four or five."
          ],
          [
            "Piano",
            "Around age six or seven."
          ],
          [
            "Drums",
            "Back to music at eleven, and it stayed."
          ]
        ]
      },
      {
        "title": "Starting in Panama",
        "body": [
          "I arrived in Panama in July 2019, at age ten. Drums began at SonoArte, and then the pandemic arrived and the world went online. Lessons did too."
        ]
      },
      {
        "title": "Then Trinidad",
        "body": [
          "When we moved to Port of Spain in August 2021 I kept taking SonoArte lessons online from Trinidad. By Grade 8 I was drumming about four hours a week, between class, an after-school lesson on Mondays and Thursdays, and practice at home."
        ],
        "points": [
          [
            "Panama",
            "Where it started, in person and then online."
          ],
          [
            "Trinidad",
            "Lessons online, from a different country."
          ],
          [
            "Grade 8",
            "About four hours of drumming a week."
          ]
        ]
      },
      {
        "title": "Two kits",
        "body": [
          "I own an electric kit at home, so volume has never been a problem there. I can turn it down and practice at any hour. The school's acoustic kit is a different instrument. In Grade 8 I had to learn to hit more softly so my classmates could hear their own parts, and to tune the drums with a key without breaking anything. In a Grade 8 group evaluation I was marked down for playing too loud, which I put down to years on a kit with a volume knob."
        ],
        "slots": ["music-15"]
      },
      {
        "title": "Why it stuck",
        "body": [
          "Drums are the one activity I have kept in every country since Panama."
        ]
      }
    ],
    facts: [["School", "SonoArte, Panama"], ["Started", "Panama, at eleven"], ["Kept going", "Online from Trinidad"]],
    slots: [
      { key: "music-15", ratio: "1500 / 1396", label: "The electric kit at home" },
      { key: "music-4", ratio: "960 / 1280", label: "On the electric kit at home, headphones on" }
    ],
    next: {"title": "Next: Beyond the kit", "lede": "Glockenspiel, piano, steel pan and voice.", "href": "Drums-Instruments.dc.html", "label": "See the other instruments"}
  },
  {
    file: "Drums-Instruments.dc.html", section: "drums", parent: { label: "Music & Drums", href: "Drums.dc.html" },
    eyebrow: "Music & Drums · Stage two", title: "Beyond the kit", lede: "Glockenspiel, piano, the steel pan, a mixing desk, and now my voice.",
    desc: "The other instruments I play besides drums (glockenspiel, piano, the Trinidadian steel pan and voice), and the audio engineering unit that put me behind the mixing desk.",
    intro: "Besides the kit, I played the glockenspiel, the piano and the steel pan in music class at ISPS. At Perkiomen I sing with the rock band.",
    media: [
      {
        "title": "Glockenspiel",
        "body": [
          "The glockenspiel is a percussion instrument that carries a melody, which my journal describes as “basically drums combined with piano”. In Grade 9 I chose it for the school song because nobody else in the class was playing it, and it let me keep a drummer's hands while I learned to carry a tune."
        ],
        "points": [
          [
            "The school song",
            "Learned on glockenspiel, then played at International Day 2023 in the gym with the 10th graders, glockenspiel at the front and the drums at the back."
          ],
          [
            "Legally Blonde",
            "First assigned the brass riffs of “Chip on My Shoulder” on it."
          ]
        ]
      },
      {
        "title": "Piano",
        "body": [
          "In Music II I moved the same school song from the glockenspiel to the piano: two hands doing different jobs, keys that all look alike, and about two weeks to switch. I worked out how to play it without moving my hands, by fixing my fingers in set positions. The school-song summative came back an 8 out of 8."
        ],
        "points": [
          [
            "Before",
            "Piano lessons at six or seven, at beginner level."
          ],
          [
            "Grade 10",
            "The school song, assessed first as a formative, then as the summative: an 8."
          ],
          [
            "Legally Blonde",
            "Piano with a backing track on “Chip on My Shoulder”."
          ]
        ]
      },
      {
        "title": "Steel pan",
        "body": [
          "The steel pan is Trinidad's instrument, and the one I had never played. In January 2024 the school hosted visiting students from Alaska, and our class learned “Engine Room”, a Trinidad and Tobago piece, to play with them. I took the tenor pan, which carries the lead melody."
        ],
        "points": [
          [
            "The first class",
            "I got past my first goal, the opening line of the sheet, in a single lesson."
          ],
          [
            "The pressure",
            "Several classmates left for a volleyball trip, which left me holding the lead melody on an instrument I had been playing for two weeks."
          ],
          [
            "The visitors",
            "They had no drummer, so I played drums on some of their songs, and we all played “Waka Waka” together."
          ],
          [
            "The habit to unlearn",
            "As a drummer I hit the pan too hard. Playing it taught me to play with less force."
          ]
        ]
      },
      {
        "title": "Behind the mixing desk",
        "body": [
          "Not every music class was about playing. In Grade 9 the Sound Off! unit asked how communication can reach an audience in different ways, and the answer was audio engineering. For a few weeks I worked the board instead of the kit."
        ],
        "points": [
          [
            "The theory",
            "Input, signal processing and output; the signal chain; dynamic, condenser and ribbon microphones; and the order you switch a mixing desk on and off."
          ],
          [
            "The workshops",
            "Four, swapping between playing in the band and engineering the school theatre's analog board. The first one was a mess: we never got a piece played."
          ],
          [
            "The assessments",
            "A written exam in December, then a group practical that I called the hardest summative of my music career at ISPS."
          ],
          [
            "What I took from it",
            "I had planned the whole practical in my head and told my group too late. Share the plan before the clock starts, and let people do their roles."
          ],
          [
            "The field trip",
            "Queen's Hall in Port of Spain, to see a fully digital sound setup next to our own."
          ]
        ]
      },
      {
        "title": "Voice",
        "body": [
          "I never sang at ISPS. At Perkiomen I sing with the rock band: “De música ligera” by Soda Stereo, in Spanish. The kit is no longer the only thing I do on stage, and singing uses different muscles. In Grade 9, while we prepared Legally Blonde, our class covered what vocalists need from a band: speak-singing, clear enunciation, steady intonation and listening to the players around them. For years I was the one keeping time for the singers."
        ],
        "points": [
          [
            "Rock band",
            "Drums, and vocals. Singing began at Perkiomen."
          ],
          [
            "The song",
            "“De música ligera” by Soda Stereo, sung in Spanish."
          ],
          [
            "From Grade 9",
            "What a singer needs from the band, learned in the Legally Blonde unit."
          ]
        ],
        "slots": ["music-14"]
      }
    ],
    facts: [["Instruments", "Glockenspiel, piano, steel pan, voice"], ["Started on", "Drums, at eleven"], ["As a child", "Violin and piano"]],
    slots: [
      { key: "music-14", ratio: "960 / 540", label: "Mid-jump, the band behind me" },
      { key: "instruments-hero", ratio: "1280 / 800", label: "Glockenspiel, piano, steel pan and voice" }
    ],
    next: {"title": "Next: AP Vybz", "lede": "The school music organization at ISPS.", "href": "Drums-APVybz.dc.html", "label": "Go to AP Vybz"}
  },
  {
    file: "Drums-APVybz.dc.html", section: "drums", parent: { label: "Music & Drums", href: "Drums.dc.html" },
    eyebrow: "Music & Drums · Stage three", title: "AP Vybz", lede: "The ISPS music organization, where I was vice-president and drummer.",
    desc: "AP Vybz, the music organization at the International School of Port of Spain. Vice-president and drummer.",
    intro: "AP Vybz is ISPS's student music organization. It exists to give students, and staff, a chance to explore genres and instruments they are curious about, and to push members out of their comfort zone so they grow as people and as artists.",
    media: [
      {
        "title": "The club",
        "body": [
          "The idea is to try genres and instruments you would not otherwise touch, and to do it alongside other people. I was going to the school's Monday lunchtime music club, MS Vibez, as early as Grade 8."
        ]
      },
      {
        "title": "The year the club changed direction",
        "body": [
          "I was the vice-president and a drummer. When the previous president stepped down, a new executive team took over, and the club leaned heavily into performing. Between January and April we played as an ensemble three times, far more than in earlier years, when the band played only a few times a year."
        ],
        "points": [
          [
            "Valentine's Day event",
            "The first of the year's performances."
          ],
          [
            "St. Patrick's Day event",
            "The second."
          ],
          [
            "The Talent Show",
            "The third."
          ]
        ]
      },
      {
        "title": "What I brought to it",
        "body": [
          "Music class had already given me practice at leading a group. In Grade 8 I spent two full classes teaching two classmates the beat of “As It Was”, and as the main percussionist I set the tempo for the whole group. In Grade 9 I slowed my own playing so the steel pan players could keep up on “Waka Waka”, and I split the Legally Blonde drum parts with my fellow drummer so we both got to play."
        ],
        "points": [
          [
            "Grade 8",
            "Taught the beat of “As It Was” to two classmates."
          ],
          [
            "Grade 9",
            "Slowed down for the steel pan players, and shared the drum parts."
          ]
        ]
      },
      {
        "title": "What came next",
        "body": [
          "The plan was more performances of better quality, and auditions, so the people on stage were talented and wanted to be there."
        ],
        "slots": [
          "isps-10"
        ]
      },
      {
        "title": "Under the tent",
        "body": [
          "A set outdoors on the ISPS lawn, with the kit set up under a tent and the singers out front."
        ],
        "slots": ["isps-23", "isps-24"]
      },
      {
        "title": "“School's Out” with the ISPS Staff Band",
        "body": [
          "The year ended on a stage too. At the All-School End-of-Year Assembly on June 27, 2025, the ISPS Staff Band played Alice Cooper's “School's Out” to start the summer break. The school's own post describes the band as “featuring Grade 10 student Santiago”. I was on the drums, in a school polo covered in handwritten last-day messages. The song closed the 2024 to 2025 school year."
        ],
        "points": [
          ["The band", "The ISPS Staff Band, featuring me on drums."],
          ["The song", "“School's Out”, Alice Cooper."],
          ["The day", "The All-School End-of-Year Assembly, June 27, 2025."]
        ],
        "slots": ["isps-20"]
      }
    ],
    facts: [["Role", "Vice-president and drummer"], ["School", "ISPS"], ["Performances", "Three, January to April, plus the end-of-year assembly"]],
    slots: [
      { key: "isps-9", ratio: "382 / 270", label: "AP Vybz, the school music organization" },
      { key: "isps-10", ratio: "772 / 447", label: "AP Vybz members performing and rehearsing" },
      { key: "isps-23", ratio: "1500 / 1498", label: "On the drums, concentrating, at a set under a tent on the ISPS lawn" },
      { key: "isps-24", ratio: "510 / 700", label: "The kit under the tent, seen from the stage" },
      { key: "isps-25", ratio: "418 / 500", label: "From behind the kit, mid-song" },
      { key: "isps-20", ratio: "1600 / 1481", label: "On the drums with the ISPS Staff Band at the end-of-year assembly, June 2025" }
    ],
    next: {"title": "Next: ISPS School Musicals", "lede": "Three productions in three years.", "href": "Drums-Musicals.dc.html", "label": "Go to the musicals"}
  },
  {
    file: "Drums-Musicals.dc.html", section: "drums", parent: { label: "Music & Drums", href: "Drums.dc.html" },
    eyebrow: "Music & Drums · Stage four", title: "ISPS School Musicals", lede: "Beauty and the Beast, Legally Blonde and Mamma Mia!: three pits, three years.",
    desc: "Playing drums, piano and glockenspiel in the pit for three ISPS school musicals: Beauty and the Beast (2023), Legally Blonde (2024) and Mamma Mia! (2025).",
    intro: "Every year the ISPS music class plays the pit for the school musical. I played in three of them. This page comes from the journals I kept for each unit.",
    media: [
      {
        "title": "Beauty and the Beast · Grade 8 · May 2023",
        "body": [
          "The earliest show in my journals. We had about a month to learn the drum parts, which I practiced alongside the class song “As It Was”. It taught me to split my time between a group piece and a show with an audience."
        ],
        "points": [
          [
            "The pieces",
            "Drum parts including “Gaston” and “Maurice's Entrance”."
          ],
          [
            "The lesson",
            "Two communities at once: the music class, and the production's music crew."
          ]
        ]
      },
      {
        "title": "Legally Blonde · Grade 9 · June 2024",
        "body": [
          "The official song list gave me five drum pieces and one piano part with a backing track. The 10th graders asked me to drum their number, “Whipped into Shape”, which I took as an honor. My fellow drummer and I split the other drum parts so we both got to play, and shared one kit through the rehearsals."
        ],
        "points": [
          [
            "Drums",
            "“What You Want” (reggae), “Positive”, “Harvard Party Music”, “Whipped into Shape”, “Legally Blonde Remix”."
          ],
          [
            "Piano with track",
            "“Chip on My Shoulder”."
          ],
          [
            "Shows",
            "June 6 and 7, after weeks of rehearsals and a dress rehearsal the day before."
          ],
          [
            "What held",
            "Transitions between pieces got smoother from Thursday to Friday, and the pit ran without technical problems."
          ],
          [
            "What did not",
            "“What You Want” under pressure in the verses: I kept the beat but not every note."
          ]
        ]
      },
      {
        "title": "Mamma Mia! · Grade 10 · June 2025",
        "body": [
          "This one was a different level. The score was played strictly from the sheet, with professional musicians in the band, so there was no room to invent my own versions of the songs as in earlier shows. I prepared eleven pieces over six weeks, and I was asked to play two of them on stage."
        ],
        "points": [
          [
            "Prepared",
            "“Money, Money, Money” (learned in a single double period), “Dancing Queen”, “Waterloo”, “The Winner Takes It All”, “Thank You for the Music”, “Mamma Mia”, a scene change, and more. Eleven in all."
          ],
          [
            "On stage",
            "“Lay All Your Love on Me” and “Voulez-Vous”, June 11 and 12."
          ],
          [
            "What I learned",
            "That show-day pressure is its own skill. After the first night I wrote down exactly what slipped (tempo, balance, the rests) so I could correct it for the second."
          ]
        ]
      },
      {
        "title": "From the pit",
        "body": [
          "A drummer's-eye view: the kit, the sheet music on the stand and the rest of the pit around me, under purple light."
        ],
        "slots": [
          "music-16"
        ]
      },
      {
        "title": "What the three have in common",
        "body": [
          "In a band the drummer sets the groove. In a musical the groove belongs to the score and the singers, and the drummer keeps time for all of them. Over three years I went from playing by ear to playing from a sheet, and from many parts to the two I was trusted with."
        ]
      }
    ],
    facts: [["Shows", "Beauty and the Beast, Legally Blonde, Mamma Mia!"], ["Years", "2023, 2024, 2025"], ["Instruments", "Drums, piano"]],
    slots: [
      { key: "music-16", ratio: "848 / 478", label: "In the pit, seen from above" },
      { key: "musicals-hero", ratio: "1280 / 800", label: "Three school musicals: Beauty and the Beast, Legally Blonde, Mamma Mia!" }
    ],
    next: {"title": "Next: MYP e-Portfolio", "lede": "Grade 10.", "href": "Drums-MYPPortfolio.dc.html", "label": "Go to the e-Portfolio"}
  },
  {
    file: "Drums-MYPPortfolio.dc.html", section: "drums", parent: { label: "Music & Drums", href: "Drums.dc.html" },
    eyebrow: "Music & Drums · Stage five", title: "MYP e-Portfolio", lede: "Grade 10: an EDM genre study, and “Take on Me” on drums at 186 BPM.",
    desc: "My Grade 10 Music II e-Portfolio for the IB Middle Years Programme: a Spanish-language study of EDM, and the preparation of A-ha's “Take on Me” on drums. Both tasks can be read in full here.",
    intro: "The e-Portfolio is the music project that closes the IB Middle Years Programme, running from November 2024 to March 2025. Mine has two tasks, both written in Spanish: a study of electronic dance music, and the weeks I spent learning “Take on Me” on drums. Both are here to read, page by page.",
    media: [
      {
        "title": "The brief",
        "body": [
          "The unit's statement of inquiry was “art imagines possible futures”. Task 1 chose a genre and two songs, and justified the one I would perform. Task 2 followed the weeks of preparing it. The portfolio is assessed on the four MYP arts criteria: knowing and understanding, developing skills, thinking creatively, and responding."
        ]
      },
      {
        "title": "Task 1 · The genre study",
        "body": [
          "I studied electronic dance music because it is where technology rewrote what music could be. I compared two songs from the 1980s that used new machines to imagine a future."
        ],
        "points": [
          [
            "“Your Love”, Frankie Knuckles",
            "House, 4/4 at 118 BPM in E minor, built on the Roland TR-909 drum machine."
          ],
          [
            "“Take on Me”, a-ha",
            "Synth-pop at 169 BPM in G minor, built on the Juno-60, DX7 and Linn Drum."
          ],
          [
            "How I compared them",
            "Tempo, key, structure, texture, dynamics, the lyrics and the machines behind the sound, plus MIDI and where EDM went afterwards."
          ],
          [
            "The verdict",
            "“Take on Me”: more innovations, more impact, and a tempo that, as a drummer, opened my eyes."
          ]
        ]
      },
      {
        "title": "Task 2 · Learning it",
        "body": [
          "My artistic intention was to play the piece in an agile, powerful way that gives the audience a rush toward the future. I split the learning into the beginning, the middle and the end, and wrote a strengths, weaknesses and next-steps entry for each."
        ],
        "points": [
          [
            "Week 1",
            "Learned the opening by ear and used the Moeller technique on the hi-hat. Added an open hi-hat at the end of four bars so the intro would not sound flat."
          ],
          [
            "Weeks 2 and 3",
            "Found a drum-cover video at my level, played it at ×0.7 to ×0.8, then used a metronome to climb back to the original tempo. Added the fills, the tom and the ride."
          ],
          [
            "Weeks 4 and 5",
            "Raised the speed by 0.05 to 0.1 each lesson up to ×1.1, which is nearly 186 BPM. I practiced on the school acoustic kit and an electric kit at home."
          ],
          [
            "Week 6",
            "A rehearsal performance in front of physics and drama students."
          ]
        ]
      },
      {
        "title": "What went wrong, on the record",
        "body": [
          "The backing video failed at the start of the rehearsal performance, so I played the whole piece from memory. The ending was strong. The middle was not: my fills ran slow at 3:10, 3:20 and 3:30, and I had worn out before the bridge. I wrote all of that down, along with the plan: a clearer structure for where each fill goes, and an outfit chosen to say something about the future."
        ],
        "slots": [
          "eport-perform"
        ]
      },
      {
        "title": "A class of two",
        "body": [
          "Between Music I in Grade 9 and Music II in Grade 10 the class went from eighteen people to two. The other was a good friend and a fellow drummer. We shared one kit, traded notes when one of us missed a lesson, and played the school song and the Trinidad and Tobago national anthem together."
        ]
      }
    ],
    readers: [
      {
        "kicker": "Read it here",
        "heading": "The e-Portfolio",
        "intro": "Both tasks and the bibliography exactly as I submitted them. Pick one and scroll. The PDFs open in a new tab as well.",
        "items": [
          {
            "kicker": "Task 1",
            "title": "El Futuro Imagina Artes Posibles: the genre study of EDM",
            "pages": 7,
            "blurb": "The EDM study in Spanish: origins in Jamaican dub and Chicago house, “Your Love” against “Take on Me”, the machines behind each, and the reasoning for the piece I chose to play.",
            "pdf": "/assets/docs/eportfolio-task1.pdf",
            "dir": "/assets/docs/eportfolio-task1"
          },
          {
            "kicker": "Task 2",
            "title": "Preparación para la actuación: preparing “Take on Me”",
            "pages": 4,
            "blurb": "The artistic intention and the six weeks of practice, with strengths, weaknesses and next steps for each stage.",
            "pdf": "/assets/docs/eportfolio-task2.pdf",
            "dir": "/assets/docs/eportfolio-task2"
          },
          {
            "kicker": "Sources",
            "title": "Bibliografía",
            "pages": 1,
            "blurb": "The sources behind both tasks.",
            "pdf": "/assets/docs/eportfolio-bibliography.pdf",
            "dir": "/assets/docs/eportfolio-bibliography"
          }
        ]
      }
    ],
    facts: [["Course", "Music II, Grade 10"], ["Tasks", "A genre study and a performance process"], ["Language", "Spanish"]],
    slots: [
      { key: "eport-kits", ratio: "1200 / 744", label: "Two kits: the school's acoustic kit and the electric kit at home" },
      { key: "eport-perform", ratio: "1018 / 984", label: "The rehearsal performance in week 6, a still from the e-Portfolio video" }
    ],
    next: {"title": "Next: Rock band at Perkiomen", "lede": "The newest room.", "href": "Drums-Rockband.dc.html", "label": "Go to the rock band"}
  },
  {
    file: "Drums-Rockband.dc.html", section: "drums", parent: { label: "Music & Drums", href: "Drums.dc.html" },
    eyebrow: "Music & Drums · Stage six", title: "Rock band at Perkiomen", lede: "The newest room: drums, and now vocals.",
    desc: "Drumming and singing in the Perkiomen rock band, the most recent stage.",
    intro: "At Perkiomen I play drums in the school rock band, and I have sung with it too. It is the most recent of the six rooms.",
    media: [
      {
        "title": "The band",
        "body": [
          "The band rehearses on the school's own stage, under the 1875 Perkiomen seal. Set-up, sound check, then the songs, over and over until they hold."
        ],
        "slots": [
          "music-5",
          "music-2"
        ]
      },
      {
        "title": "At the kit",
        "body": [
          "It is the same instrument I started on in Panama. I still learn a song by ear first, then clean it up from the sheet."
        ],
        "slots": [
          "music-8",
          "music-6"
        ]
      },
      {
        "title": "Under the lights",
        "body": [
          "A different kit: a white shirt, orange drums and purple light."
        ],
        "slots": ["music-9"]
      },
      {
        "title": "The Halloween concert",
        "body": [
          "The Perk Rock Band Concert was a Halloween show on Friday, October 30, at KEHS Hall. Doors opened at 7:30 pm and Thriller began at 8. The poster promised performance, snacks and rock."
        ],
        "points": [
          ["When", "Friday, October 30."],
          ["Where", "KEHS Hall, Perkiomen."],
          ["Doors", "7:30 pm. Thriller begins at 8."]
        ],
        "slots": ["music-10"]
      },
      {
        "title": "On the stage",
        "slots": ["music-11", "music-12"],
        "gallery": true
      },
      {
        "title": "And the mic",
        "body": [
          "Singing is new. At a Perkiomen show I came out from behind the kit and sang “De música ligera” by Soda Stereo, in Spanish, my first language. Years of keeping time for singers taught me what they need from the band. I went from playing for singers to becoming a vocalist."
        ],
        "points": [
          ["The song", "“De música ligera”, Soda Stereo."],
          ["The language", "Spanish."]
        ],
        "slots": ["music-13"]
      },
      {
        "title": "Six stages",
        "body": [
          "From SonoArte to the rock band, it has been six stages in three countries."
        ]
      }
    ],
    facts: [["Band", "Perkiomen rock band"], ["Role", "Drums and vocals"], ["School", "Perkiomen"]],
    slots: [
      { key: "music-7", ratio: "1800 / 1204", label: "Drumming under the tent in a PRock shirt" },
      { key: "music-10", ratio: "1082 / 1400", label: "The Perk Rock Band Concert poster: Friday, October 30, at KEHS Hall" },
      { key: "music-11", ratio: "1050 / 1400", label: "Fists up on stage, the lights behind" },
      { key: "music-12", ratio: "1600 / 1200", label: "Selfie from behind the kit, the band in front" },
      { key: "music-13", ratio: "960 / 540", label: "Singing “De música ligera” by Soda Stereo, the band behind me" },
      { key: "music-8", ratio: "800 / 1200", label: "Locked in on the hi-hat" },
      { key: "music-9", ratio: "800 / 1200", label: "Another night at the kit, under purple light" },
      { key: "music-2", ratio: "1600 / 1200", label: "The band before the set" },
      { key: "music-6", ratio: "1500 / 1335", label: "The view from the throne" },
      { key: "music-5", ratio: "1400 / 933", label: "Rehearsal on the Perkiomen stage" }
    ],
    next: {"title": "The rest of what I do", "lede": "Swimming, lifting and running.", "href": "Activities.dc.html", "label": "See the activities"}
  },
  /* -------------------------------------------------------- activities ---- */
  {
    file: "Activities-Swimming.dc.html", section: "activities", parent: { label: "Activities", href: "Activities.dc.html" },
    eyebrow: "Activities · Varsity", title: "Swimming", lede: "Perkiomen School varsity, and a Most Improved award.",
    desc: "Varsity swimming at Perkiomen School, including the 2025–2026 Boys Swimming Team MIP award.",
    intro: "I swim varsity at Perkiomen.",
    media: [
      {
        "title": "Most Improved",
        "body": [
          "I won the Most Improved award on the Varsity Boys Swimming team for the 2025 to 2026 season."
        ],
        "points": [
          [
            "Plaque",
            "2025–2026 Boys Swimming Team MIP."
          ],
          [
            "Level",
            "Varsity, at Perkiomen."
          ]
        ]
      },
      {
        "title": "At the blocks",
        "slots": [
          "swim-2"
        ],
        "gallery": true
      }
    ],
    facts: [["Level", "Varsity"], ["School", "Perkiomen"], ["Award", "Boys Swimming Team MIP, 2025–2026"]],
    slots: [
      { key: "swim-1", ratio: "4 / 3", label: "Swim meet" },
      { key: "swim-2", ratio: "3 / 4", label: "On the starting block" },
      { key: "swim-3", ratio: "1 / 1", label: "The team" },
      { key: "swim-4", ratio: "847 / 1127", label: "The 2025–2026 Boys Swimming Team MIP plaque" }
    ],
    next: { title: "Next: Weightlifting", lede: "Snatch, clean & jerk, year-round.", href: "Activities-Weightlifting.dc.html", label: "Go to weightlifting" }
  },
  {
    file: "Activities-Weightlifting.dc.html", section: "activities", parent: { label: "Activities", href: "Activities.dc.html" },
    eyebrow: "Activities · Olympic lifting", title: "Weightlifting", lede: "Snatch and clean & jerk, programmed year-round.",
    desc: "Olympic weightlifting. Snatch and clean & jerk, trained year-round.",
    intro: "I started lifting in August 2024. It taught me patience. Nothing here can be rushed, and a program only works if you run it for months.",
    media: [
      {
        "title": "Technique before weight",
        "body": [
          "Olympic lifting depends on technique. You cannot muscle a bad snatch, and the lift fails."
        ],
        "slots": [
          "lift-1"
        ]
      },
      {
        "title": "The numbers",
        "body": [
          "I started training in August 2024."
        ],
        "points": [
          [
            "Bench press",
            "265 lb"
          ],
          [
            "Squat",
            "335 lb"
          ],
          [
            "Deadlift",
            "455 lb"
          ]
        ]
      },
      {
        "title": "Tracked in Liftoff",
        "body": [
          "I log every session in Liftoff, a lifting app with around four million active users. The leaderboard screenshots were taken on October 28, 2026: #186 (Top 0.1%) on one board and #48 on another. The calendar is the app's memory view of August 2024, the first month."
        ],
        "slots": [
          "lift-3",
          "lift-4"
        ]
      },
      {
        "title": "Progress",
        "body": [
          "Three photos from different years: a hiking trail, a 15K in Trinidad, and a curl in the gym."
        ],
        "slots": [
          "lift-5"
        ]
      },
      {
        "title": "In the gym",
        "slots": [
          "lift-7",
          "lift-8",
          "lift-6",
          "lift-9",
          "lift-2"
        ],
        "gallery": true
      }
    ],
    facts: [["Discipline", "Olympic weightlifting"], ["Lifts", "Snatch · clean & jerk"], ["Training", "Year-round, since August 2024"], ["Bench press", "265 lb"], ["Squat", "335 lb"], ["Deadlift", "455 lb"], ["Liftoff ranking", "#186 global (Top 0.1%), Oct 28, 2026"]],
    hero: "lift-1",
    slots: [
{ key: "lift-5", ratio: "1300 / 1097", label: "Progress, from the hiking trail to the 15K to the gym" },
      { key: "lift-1", ratio: "3 / 4", label: "Back squats" },
      { key: "lift-8", ratio: "1050 / 1400", label: "Belt and wrist straps on in the Perkiomen weight room" },
      { key: "lift-9", ratio: "844 / 1500", label: "Grinding out a rep on the shoulder press" },
      { key: "lift-7", ratio: "1050 / 1400", label: "In the Perkiomen weight room, paw print on the wall" },
      { key: "lift-6", ratio: "1050 / 1400", label: "A pump in the school gym" },
      { key: "lift-2", ratio: "3 / 4", label: "Between sets in the gym" },
      { key: "lift-3", ratio: "1170 / 391", label: "Liftoff global leaderboards, screenshots taken October 28, 2026" },
      { key: "lift-4", ratio: "1170 / 1516", label: "Liftoff memories, August 2024, the first month of training" }
    ],
    next: { title: "Next: Running", lede: "The RBC Race for the Kids, three years running.", href: "Activities-Running.dc.html", label: "Go to running" }
  },
  {
    file: "Activities-Running.dc.html", section: "activities", parent: { label: "Activities", href: "Activities.dc.html" },
    eyebrow: "Activities · Road racing", title: "Running", lede: "The RBC Race for the Kids 15K, three years running, and years of 5Ks across Trinidad.",
    desc: "Road racing in Trinidad. The RBC Race for the Kids 15K three years running, G2G and Scotiabank 5Ks, and running as a way to see a place.",
    intro: "Running started as training for other sports and became its own thing. I like it because it is a cheap way to see a place on foot.",
    media: [
      {
        "title": "The RBC Race for the Kids",
        "body": [
          "Trinidad and Tobago's biggest charity run: a 15K that starts at 5:45 in the morning and funds the RBC Caribbean Children's Cancer Fund, which has treated more than 280 children under sixteen since it began.",
          "I ran the 15K three years running, the only member of Peak Performers, my school's running club, to run the 15K rather than the 5K in any of those years."
        ],
        "slots": [
          "run-1",
          "run-3"
        ]
      },
      {
        "title": "The Scotiabank 5K, October 2024",
        "body": [
          "I ran the Scotiabank Women Against Breast Cancer 5K around the Queen's Park Savannah in Port of Spain as a sophomore. One of my friends, a senior, was an incredibly good runner. I was the last one who kept up with him, until near the end, when he went ahead of me.",
          "He continued ahead and I became more and more exhausted. That feeling of losing him inspired my poem “Savannah Grass”. It also inspired me to become a conditioned runner for the rest of my sophomore year."
        ],
        "links": [
          { "href": "Curiosities-Literature.dc.html", "label": "Read “Savannah Grass”" }
        ]
      },
      {
        "title": "Everything else was 5Ks",
        "body": [
          "Whichever one was on that month."
        ],
        "points": [
          [
            "G2G's Grind to Give",
            "Raises money with the Mary Care Centre to rebuild a home for young women and their babies."
          ]
        ]
      },
      {
        "title": "Tracking it on Strava",
        "body": [
          "I log runs on Strava. Two of them show how the running has gone, one at each school."
        ],
        "points": [
          [
            "ISPS track, March 2025",
            "A night run of 2.77 km at 4:31 per km in 12 minutes 34 seconds. My third fastest mile, with personal records on the ISPS track lap, clockwise and counter."
          ],
          [
            "Perkiomen, East Greenville",
            "5.17 km in 24 minutes 4 seconds, 4:39 per km. My second fastest 5K, 1 minute 8 seconds faster than the one before it."
          ]
        ],
        "slots": [
          "run-4",
          "run-5"
        ]
      },
      {
        "title": "On the road",
        "slots": [
          "run-6",
          "run-7"
        ],
        "gallery": true
      },
      {
        "title": "Why I still run",
        "body": [
          "Running is training for other things, and it is still how I see a place. I ran in Trinidad, and I run in Pennsylvania now."
        ]
      }
    ],
    facts: [["Signature race", "RBC Race for the Kids, 15K, 3 years running"], ["Also", "G2G 5Ks · Scotiabank 5K"], ["Cause", "RBC Caribbean Children's Cancer Fund"], ["Club", "Peak Performers"], ["Strava", "5.17 km in 24:04 at Perkiomen"]],
    slots: [
      { key: "run-hero", ratio: "4 / 5", label: "Finishing a long one in Trinidad, worn out and happy" },
      { key: "run-1", ratio: "3 / 2", label: "RBC Race for the Kids, 15K bibs" },
      { key: "run-3", ratio: "3 / 4", label: "Mid-race, 15K, bib 437" },
      { key: "run-4", ratio: "1000 / 1272", label: "Strava, a night run on the ISPS track" },
      { key: "run-5", ratio: "1100 / 1180", label: "Strava, a 5K around East Greenville" },
      { key: "run-2", ratio: "4 / 3", label: "A 5K somewhere in Trinidad" },
      { key: "run-6", ratio: "848 / 480", label: "Out in front on a group run in Port of Spain" },
      { key: "run-7", ratio: "1125 / 1500", label: "Sweat, sky and earbuds, after a run" }
    ],
    next: { title: "Curiosities", lede: "The things I do for fun.", href: "Curiosities.dc.html", label: "See the curiosities" }
  },

  /* ------------------------------------------------------- curiosities ---- */
  {
    file: "Curiosities-Literature.dc.html", section: "curiosities", parent: { label: "Curiosities", href: "Curiosities.dc.html" },
    eyebrow: "Curiosities · Reading and writing", title: "Literature", lede: "Long series, read in order, usually late.",
    desc: "Reading and writing. Manga, and two pieces published in the Palantir, Perkiomen School's literary magazine: the short story Sense and the sestina Savannah Grass.",
    intro: "I read mostly manga, mostly long series, usually in order and usually late at night.",
    media: [
      {
        "title": "How I started writing",
        "body": [
          "I started in 3rd grade, making comics. I had the freedom to create my own stories and share them with people, and I could take them anywhere I wanted.",
          "As I got older I started doing the same thing with words. I loved taking practice tests for the ERB writing test in 7th and 8th grade, and I kept improving my technique and the emotional weight of what I wrote."
        ]
      },
      {
        "title": "The ERB writing tests",
        "body": [
          "ERB is the Educational Records Bureau, a nonprofit founded in 1927 that makes tests for schools. In its Writing Assessment Program (WrAP) you get a topic and write one piece on it. Readers score it from 1 to 6 on six things: overall development, organization, support, sentence structure, word choice and mechanics.",
          "I took it twice at ISPS. Each time I wrote a story over two days. Both scored in the 97th percentile for my grade among independent schools, which is stanine 9, the top band."
        ],
        "points": [
          ["Grade 7, spring 2022", "“Setting up the Plot”. 32 out of 36, with a 6 in sentence structure and word choice. The independent school average was 25.1."],
          ["Grade 8, spring 2023", "“A Funny Thing Happened on the Way to School”. 34 out of 36, with a 6 in overall development, organization, support and word choice. The independent school average was 26.1."]
        ],
        "slots": ["lit-2"]
      },
      {
        "title": "The Palantir",
        "body": [
          "The Palantir is the student literary magazine at Perkiomen School. In 2023 the National Council of Teachers of English rated it Superior in its REALM awards for school literary magazines. It was the first time the Palantir had entered.",
          "To me it is a place where I can explore the artistic minds of my peers and friends at Perkiomen, and share my own art through poetry and storytelling with weight. Two of my pieces were published in the 2026 Palantir, a poem and a short story."
        ],
        "points": [
          ["“Savannah Grass”", "A sestina about a race around the Savannah. The same six words end the lines of every stanza, in a different order each time: champion, comrades, strides, flames, sweat and grass."],
          ["Where it comes from", "The Scotiabank 5K I ran around the Queen's Park Savannah in Port of Spain in October 2024. The champion is the friend I kept up with until near the end, when he went ahead of me. The poem is about how it felt to lose him as I became more and more exhausted."],
          ["“Sense”", "A short story in three parts, about a mother, a soldier and an old man. Each one is about what a person sees, hears and feels, and what that does to them."]
        ],
        "links": [
          { "href": "Activities-Running.dc.html", "label": "The race behind the poem" }
        ]
      }
    ],
    readers: [
      {
        "kicker": "Read them here",
        "heading": "Two pieces from the 2026 Palantir",
        "intro": "Both are here in full. The PDFs open in a new tab as well.",
        "items": [
          {
            "kicker": "Poem",
            "title": "Savannah Grass",
            "pages": 2,
            "blurb": "A sestina.",
            "pdf": "/assets/docs/savannah-grass.pdf",
            "dir": "/assets/docs/savannah-grass"
          },
          {
            "kicker": "Short story",
            "title": "Sense",
            "pages": 6,
            "blurb": "Content note: domestic violence, the death of a child, war, self-harm and terminal illness.",
            "pdf": "/assets/docs/sense.pdf",
            "dir": "/assets/docs/sense"
          }
        ]
      }
    ],
    facts: [["Reads", "Manga · long series"], ["Writes", "Short stories · poems"], ["Languages", "Spanish · English · French"]],
    slots: [
      { key: "lit-1", ratio: "1600 / 1200", label: "Inside the Phillips Exeter Academy library" },
      { key: "lit-2", ratio: "1600 / 700", label: "My ERB writing scores from Grade 7 and Grade 8 (student ID and teachers' names removed)" }
    ],
    next: { title: "Next: Music", lede: "Songs I know well.", href: "Curiosities-Music.dc.html", label: "Go to music" }
  },
  {
    file: "Curiosities-Music.dc.html", section: "curiosities", parent: { label: "Curiosities", href: "Curiosities.dc.html" },
    eyebrow: "Curiosities · Songs", title: "Music", lede: "The songs I know best, from playing them.",
    desc: "Songs from my music class, the ISPS Staff Band and the Perkiomen rock band.",
    intro: "This page is about songs. The playing itself is in Music & Drums. These are the songs I know best, because I played or studied them.",
    media: [
      {
        "title": "From music class",
        "body": [
          "These come from my music journals and my e-Portfolio at ISPS."
        ],
        "points": [
          ["“Sunday Bloody Sunday”, U2", "My Grade 8 instrument piece, with four and a half pages of sheet music."],
          ["“As It Was”", "I taught the beat to two classmates in Grade 8."],
          ["“Waka Waka”", "Played at International Day, and again with the visitors from Alaska."],
          ["“Your Love”, Frankie Knuckles", "House at 118 BPM. It is one of the two songs in my EDM study."],
          ["“Take on Me”, a-ha", "My e-Portfolio piece, pushed toward 186 BPM."]
        ],
        "slots": ["music-listen-1"]
      },
      {
        "title": "On stage",
        "points": [
          ["“School's Out”, Alice Cooper", "With the ISPS Staff Band at the end-of-year assembly, June 27, 2025."],
          ["“De música ligera”, Soda Stereo", "With the Perkiomen rock band, in Spanish. I sing it."]
        ]
      }
    ],
    facts: [["Songs", "U2 · a-ha · Soda Stereo · Alice Cooper"], ["Also plays", "Drums and more, see Music & Drums"]],
    slots: [
      { key: "music-listen-1", ratio: "1125 / 1500", label: "Earbuds in, after a run" }
    ],
    next: { title: "Next: Video games", lede: "Platinum trophies, Yakuza and Dark Souls.", href: "Curiosities-Videogames.dc.html", label: "Go to video games" }
  },
  {
    file: "Curiosities-Videogames.dc.html", section: "curiosities", parent: { label: "Curiosities", href: "Curiosities.dc.html" },
    eyebrow: "Curiosities · Games", title: "Video games", lede: "I finish games. Every trophy, to the last one.",
    desc: "Video games, played to completion: three platinum trophies, and a love of the Yakuza games, hack and slash, and Dark Souls.",
    intro: "I like to finish a game completely, down to the last trophy. Yakuza, hack and slash and Dark Souls are where that shows.",
    media: [
      {
        "title": "Finishing games",
        "body": [
          "The credits are not the end of a game for me. I go back for everything that is left, until the list is done."
        ],
        "points": [
          ["Finish, then keep going", "The end of the story is the start of my journey for completion."],
          ["Every trophy", "A platinum means the whole list is done, with nothing skipped."],
          ["Why it suits me", "It rewards patience and repetition."]
        ]
      },
      {
        "title": "Three platinum trophies",
        "body": [
          "A platinum is the proof: every other trophy in the game is done. These are screenshots from my PlayStation trophy pages, and between them they cover 140 trophies."
        ],
        "points": [
          [
            "Dark Souls: Remastered",
            "PS4. 41 of 41 trophies, platinum earned June 19, 2025."
          ],
          [
            "Like a Dragon Gaiden: The Man Who Erased His Name",
            "PS5. 62 of 62, platinum earned May 20, 2025."
          ],
          [
            "God of War",
            "PS4. 37 of 37, platinum earned February 19, 2023."
          ]
        ]
      },
      {
        "title": "The trophy pages",
        "slots": [
          "plat-1",
          "plat-2",
          "plat-5"
        ],
        "gallery": true
      },
      {
        "title": "What I keep coming back to",
        "body": [
          "Three things: the Yakuza and Like a Dragon games, hack and slash games, and the Dark Souls games."
        ],
        "points": [
          [
            "Yakuza",
            "Long, character-driven stories I want to see through to the end, and then past it: Like a Dragon Gaiden ended at 62 of 62."
          ],
          [
            "Hack and slash",
            "God of War, finished to 100%."
          ],
          [
            "Dark Souls",
            "Remastered, completed to the last trophy. It teaches by letting you fail and try again."
          ]
        ]
      },
      {
        "title": "The same habit",
        "body": [
          "Wanting the whole list is the same way I train and study. I keep going until it is done: a lift program run for months, a result checked until it holds, a Duolingo streak kept for a year."
        ]
      },
      {
        "title": "The light in the grass",
        "body": [
          "Not every screenshot I keep is about a trophy. Some are just the light: a low sun over a field of tall grass, a full moon behind clouds, a straw-hat avatar standing in the middle of it."
        ],
        "slots": ["games-rb-1", "games-rb-2", "games-rb-3", "games-rb-4", "games-rb-5"],
        "gallery": true
      },

      {
        "title": "Screens",
        "slots": [
          "games-4",
          "games-2",
          "games-3"
        ],
        "gallery": true
      }
    ],
    facts: [["Style", "Finishing games to 100%"], ["Favorites", "Yakuza · hack and slash · Dark Souls"], ["Platinums", "3"], ["Trophies earned", "140 across the three"]],
    slots: [
      { key: "games-1", ratio: "4 / 3", label: "Dark Souls" },
      { key: "games-2", ratio: "3 / 4", label: "Dark Souls, with Solaire" },
      { key: "games-3", ratio: "4 / 3", label: "The Wind Waker HD on the Wii U" },
      { key: "games-rb-1", ratio: "1600 / 1021", label: "Sunset over the hills, in-game" },
      { key: "games-rb-2", ratio: "1600 / 1039", label: "A full moon through the grass, in-game" },
      { key: "games-rb-3", ratio: "1600 / 1093", label: "Facing the sun, in-game" },
      { key: "games-rb-4", ratio: "1600 / 1026", label: "Golden hour over the grass, in-game" },
      { key: "games-rb-5", ratio: "1600 / 1021", label: "Watching the sun go down, in-game" },
      { key: "games-4", ratio: "1400 / 787", label: "The Demon Dragon, the final boss of Zelda: Tears of the Kingdom" },
      { key: "plat-1", ratio: "1400 / 400", label: "Dark Souls: Remastered trophy page" },
      { key: "plat-2", ratio: "1400 / 400", label: "Like a Dragon Gaiden trophy page" },
      { key: "plat-5", ratio: "1400 / 399", label: "God of War trophy page" }
    ],
    next: { title: "Media", lede: "Photos and video from six countries.", href: "Media.dc.html", label: "See the media" }
  }
];

/* ------------------------------------------------------------ template ---- */

function renderFacts(facts) {
  if (!facts || !facts.length) return "";
  return `
  <div class="sa-facts" data-stagger="1" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:var(--sa-space-5);margin-top:var(--sa-space-10)">
${facts.map(([k, v]) => `    <div style="border-top:1px solid var(--sa-border-hairline);padding-top:var(--sa-space-3)">
      <div style="font:var(--sa-type-eyebrow);letter-spacing:var(--sa-tracking-eyebrow);text-transform:uppercase;color:var(--sa-text-muted)">${esc(k)}</div>
      <div style="font:var(--sa-type-body);color:var(--sa-text-primary);margin-top:4px">${esc(v)}</div>
    </div>`).join("\n")}
  </div>`;
}

function renderAwards(a) {
  if (!a) return "";
  const group = (g) => `      <div>
        <div style="font:var(--sa-type-eyebrow);letter-spacing:var(--sa-tracking-eyebrow);text-transform:uppercase;color:var(--sa-text-accent);padding-bottom:var(--sa-space-3);border-bottom:1px solid var(--sa-border-default)">${esc(g.title)}</div>
        <ul style="list-style:none;margin:var(--sa-space-5) 0 0;padding:0;display:flex;flex-direction:column;gap:var(--sa-space-5)">
${g.items.map((it) => {
    const item = typeof it === "string" ? { label: it } : it;
    return `          <li style="display:flex;gap:10px;align-items:flex-start">
            <span style="width:6px;height:6px;border-radius:50%;background:var(--sa-accent);margin-top:9px;flex:none"></span>
            <span>
              <span style="display:block;font:var(--sa-type-ui);font-size:var(--sa-text-base);color:var(--sa-text-primary)">${esc(item.label)}</span>${item.detail ? `
              <span style="display:block;font:var(--sa-type-body);font-size:var(--sa-text-sm);color:var(--sa-text-secondary);margin-top:2px;text-wrap:pretty">${esc(item.detail)}</span>` : ""}${item.note ? `
              <span style="display:block;font:var(--sa-type-body);font-size:var(--sa-text-sm);color:var(--sa-text-muted);margin-top:6px;text-wrap:pretty">${esc(item.note)}</span>` : ""}
            </span>
          </li>`;
  }).join("\n")}
        </ul>
      </div>`;
  return `
<section data-reveal="1" style="background:var(--sa-surface-sunken);border-top:var(--sa-hairline);border-bottom:var(--sa-hairline)">
  <div style="width:100%;max-width:1440px;margin:0 auto;padding:var(--sa-band-y) clamp(24px,5vw,64px) var(--sa-band-y) clamp(24px,11vw,168px);box-sizing:border-box">
    <div data-rail-target="1">
      <x-import component-from-global-scope="${NS}.SectionHeading" eyebrow="${attr(a.eyebrow || "Recognition")}" title="${attr(a.title || "Awards")}" lede="${attr(a.lede || "")}" hint-size="100%,150px"></x-import>
    </div>
    <div data-stagger="1" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:clamp(28px,4vw,56px);margin-top:var(--sa-space-12)">
${a.groups.map(group).join("\n")}
    </div>
  </div>
</section>`;
}

function renderSteps(allSteps, eyebrow, title) {
  const steps = (allSteps || []).filter((st) => !st[2]);
  if (!steps.length) return "";
  return `
<section data-reveal="1" style="background:var(--sa-surface-sunken);border-top:var(--sa-hairline);border-bottom:var(--sa-hairline)">
  <div style="width:100%;max-width:1440px;margin:0 auto;padding:var(--sa-band-y) clamp(24px,5vw,64px) var(--sa-band-y) clamp(24px,11vw,168px);box-sizing:border-box">
    <div data-rail-target="1">
      <x-import component-from-global-scope="${NS}.SectionHeading" eyebrow="${attr(eyebrow || "The work")}" title="${attr(title || "How it breaks down")}" hint-size="100%,110px"></x-import>
    </div>
    <div data-stagger="1" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:var(--sa-space-5);margin-top:var(--sa-space-10)">
${steps.map(([k, v, pending]) => `      <x-import component-from-global-scope="${NS}.Card" eyebrow="${attr(k)}" title="${attr(pending ? "To be added" : "")}"${pending ? ' meta="{{ soon }}"' : ""} hint-size="100%,170px">${esc(v)}</x-import>`).join("\n")}
    </div>
  </div>
</section>`;
}


/* Scrollable document reader: a list of documents on the left, the selected one shown page by
   page in a scroll frame on the right. Pure CSS (radio inputs), so no script is needed. */
function renderReader(rd, pageKey) {
  if (!rd || !rd.items || !rd.items.length) return "";
  const id = (i) => `rd-${pageKey}-${i}`;
  const css = rd.items.map((_, i) => `#${id(i)}:checked ~ .sa-reader-list label[for="${id(i)}"]{background:var(--sa-surface-card);box-shadow:inset 3px 0 0 var(--sa-text-accent);color:var(--sa-text-primary)}#${id(i)}:checked ~ .sa-reader-stage #${id(i)}-panel{display:block}`).join("");
  const pages = (it) => Array.from({ length: it.pages }, (_, k) => {
    const n = String(k + 1).padStart(it.pages >= 10 ? 2 : 1, "0");
    const [w, h] = (it.sizes && it.sizes[k]) || [850, 1100];
    return `<img src="${attr(it.dir)}/p-${n}.jpg" alt="${attr(it.title)}, page ${k + 1} of ${it.pages}" loading="lazy" decoding="async" width="${w}" height="${h}">`;
  }).join("");
  return `
<section data-reveal="1" class="sa-reader-wrap">
  <div class="sa-gallery-head"><span class="sa-gallery-kicker">${esc(rd.kicker || "Read it here")}</span></div>
  <h3 class="sa-reader-title">${esc(rd.heading)}</h3>
  ${rd.intro ? `<p class="sa-reader-intro">${esc(rd.intro)}</p>` : ""}
  <style>${css}</style>
  <div class="sa-reader">
${rd.items.map((it, i) => `    <input type="radio" name="rd-${pageKey}" id="${id(i)}" class="sa-reader-radio"${i === 0 ? " checked" : ""}>`).join("\n")}
    <div class="sa-reader-list" role="list">
${rd.items.map((it, i) => `      <label for="${id(i)}" role="listitem"><em>${esc(it.kicker || "")}</em><strong>${esc(it.title)}</strong><small>${it.pages} ${it.pages === 1 ? "page" : "pages"}</small></label>`).join("\n")}
    </div>
    <div class="sa-reader-stage">
${rd.items.map((it, i) => `      <div class="sa-reader-panel" id="${id(i)}-panel">
        <div class="sa-reader-bar"><span>${esc(it.title)}</span><a href="${attr(it.pdf)}" target="_blank" rel="noopener">Open PDF</a></div>
        ${it.blurb ? `<p class="sa-reader-blurb">${esc(it.blurb)}</p>` : ""}
        <div class="sa-reader-scroll" tabindex="0" aria-label="${attr(it.title)}, scroll to read">${pages(it)}</div>
      </div>`).join("\n")}
    </div>
  </div>
</section>`;
}

function renderPage(p) {
  const group = GROUPS[p.section];
  const siblings = group ? group.items.filter((i) => i.href !== p.file) : [];
  /* Kept under ~60 characters, which is where search results truncate. The full
     "Santiago Aguilera Library" stays as og:site_name. */
  const title = `${p.title} · Santiago Aguilera`;
  const slots = p.slots || [];

  /* Only photos that exist are shown. An unfilled slot renders as an empty camera frame,
     which on a public page reads as unfinished. Add the file and its manifest entry and
     the slot appears. The lead photo is the first one that exists; a page with none keeps
     a single placeholder so it is clear where the first photo goes. */
  const filledSlots = slots.filter((sl) => PHOTO_MANIFEST[sl.key]);
  const inRows = new Set((p.media || []).flatMap((r) => r.slots || []));
  /* p.hero names the lead photo. It is lifted out of any row that also uses it. */
  const heroSlot = (p.hero && filledSlots.find((sl) => sl.key === p.hero)) || filledSlots.find((sl) => !inRows.has(sl.key)) || (p.media ? undefined : filledSlots[0]);
  const restSlots = filledSlots.filter((sl) => sl !== heroSlot);

  const crumb = p.parent
    ? `      <a href="${p.parent.href}" style="font:var(--sa-type-ui);font-size:var(--sa-text-sm);color:var(--sa-text-muted);text-decoration:none;display:inline-block;padding-block:4px">← ${esc(p.parent.label)}</a>\n`
    : "";

  const bodyParas = (p.body || [])
    .map((t) => `      <p style="font:var(--sa-type-body);color:var(--sa-text-secondary);max-width:60ch;margin-top:var(--sa-space-4);text-wrap:pretty">${esc(t)}</p>`)
    .join("\n");

  /* Two versions of the same block. Visitors get one honest sentence; the detailed
     list of what is missing is author-only, because it is written as instructions to
     Santiago ("Your Perkiomen Senate role and year, what you ran on") and was being
     published on a page a university might be reading. ?edit=1 reveals it. */
  const noteBox = (cls, eyebrow, text) =>
    `      <div class="${cls}" style="margin-top:var(--sa-space-8);padding:var(--sa-space-5);border-left:3px solid var(--sa-highlight);background:var(--sa-highlight-soft);border-radius:var(--sa-radius-sm)">
        <div style="font:var(--sa-type-eyebrow);letter-spacing:var(--sa-tracking-eyebrow);text-transform:uppercase;color:var(--sa-sienna-500)">${esc(eyebrow)}</div>
        <p style="font:var(--sa-type-body);font-size:var(--sa-text-sm);color:var(--sa-ink-800);margin:6px 0 0;text-wrap:pretty">${esc(text)}</p>
      </div>`;

  /* Public pages no longer carry a "still being written" box: it read as unfinished. The
     author note stays, visible only with ?edit=1. */
  const tbdNote = p.tbd
    ? noteBox("sa-tbd-author", "Still to add (only visible with ?edit=1)", p.tbd)
    : "";

  /* A live project link, rendered as a button under the intro. Pages that ship
     something people can actually open should say so above the fold. */
  const liveLink = p.link
    ? `      <div style="margin-top:var(--sa-space-8)">
        <x-import component-from-global-scope="${NS}.Button" href="${attr(p.link.href)}" target="_blank" rel="noopener" hint-size="220px,44px">${esc(p.link.label)}</x-import>
      </div>`
    : "";

  const quote = p.quote
    ? `
<section data-reveal="1" style="width:100%;max-width:1440px;margin:0 auto;padding:var(--sa-space-16) clamp(24px,5vw,64px) var(--sa-space-8) clamp(24px,11vw,168px);box-sizing:border-box">
  <x-import component-from-global-scope="${NS}.Quote" attribution="${attr(p.quote.by)}" hint-size="100%,120px">${esc(p.quote.text)}</x-import>
</section>`
    : "";

  const video = p.video && p.video.src
    ? `
<section data-reveal="1" class="sa-gallery-wrap" style="padding-top:var(--sa-space-4)">
  <figure class="sa-fig" style="max-width:${attr(p.video.width || 360)}px">
    <video src="${attr(p.video.src)}" poster="${attr(p.video.poster)}" controls playsinline preload="metadata" style="display:block;width:100%;height:auto;aspect-ratio:${attr(p.video.ratio)};border-radius:var(--sa-radius-media,4px);background:#000"></video>
    <figcaption style="display:block">${esc(p.video.label)}</figcaption>
  </figure>
</section>`
    : p.video
    ? `
<section data-reveal="1" style="width:100%;max-width:1440px;margin:0 auto;padding:var(--sa-space-8) clamp(24px,5vw,64px) var(--sa-space-16) clamp(24px,11vw,168px);box-sizing:border-box">
  <x-import component-from-global-scope="${NS}.MediaFrame" ratio="${attr(p.video.ratio)}" kind="video" placeholder="${attr(p.video.label)}" caption="${attr(p.video.label)}" hint-size="100%,240px"></x-import>
</section>`
    : "";

  // landing pages lead with a card grid of their children instead of a prose block
  const awards = renderAwards(p.awards);

  const cards = p.cards
    ? `
<section data-reveal="1" style="width:100%;max-width:1440px;margin:0 auto;padding:var(--sa-space-8) clamp(24px,5vw,64px) var(--sa-space-20) clamp(24px,11vw,168px);box-sizing:border-box">
  <h2 class="sa-vh">${attr(p.eyebrow)}</h2>
  <div data-stagger="1" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:var(--sa-space-5)">
${p.cards.map((c) => `    <x-import component-from-global-scope="${NS}.Card" interactive="{{ true }}" href="${attr(c.href)}" eyebrow="${attr(c.eyebrow)}" title="${attr(c.title)}" hint-size="100%,180px">${esc(c.body)}</x-import>`).join("\n")}
  </div>
</section>`
    : "";

  /* Photographs are spread through the page instead of collected into one grid at
     the end. The grid was the same on every page and read as an afterthought.

     Group sizes and the treatment of each group come from a hash of the file name,
     so a page always lays out the same way but neighboring pages do not match. */
  const seedOf = (str) => { let h = 0; for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const seed = seedOf(p.file);

  const PATTERNS = [[1, 2, 2, 1], [2, 1, 2, 1], [1, 1, 2, 2], [2, 2, 1, 2], [1, 2, 1, 2], [3, 1, 2]];
  const groupSlots = (list) => {
    const pat = PATTERNS[seed % PATTERNS.length];
    const out = [];
    for (let i = 0, k = 0; i < list.length; k++) {
      const n = Math.min(pat[k % pat.length], list.length - i);
      out.push(list.slice(i, i + n));
      i += n;
    }
    return out;
  };

  /* A lone figure is sized from its aspect, not given one width for everything. A
     square at the full text measure becomes a 1000px block, which is overbearing when
     filled and an enormous empty rectangle while it is not. */
  const aspectOf = (r) => {
    const m = String(r).split("/").map((n) => parseFloat(n));
    return m.length === 2 && m[1] ? m[0] / m[1] : 1;
  };
  // a square hero beside the intro was rendering 480px and swamping the text
  const heroWidth = (r) => { const a = aspectOf(r); return a >= 1.3 ? 460 : a >= 1 ? 340 : 300; };
  const singleWidth = (r, band) => {
    const a = aspectOf(r);
    if (a >= 1.3) return band ? 1020 : 860;   // landscape
    if (a >= 1) return band ? 780 : 660;      // square-ish
    return band ? 560 : 470;                  // portrait
  };

  const figure = (sl, maxW) => `      <figure class="sa-fig"${maxW ? ` style="max-width:${maxW}px"` : ""}>
        <sa-image-slot slot-key="${attr(sl.key)}" ratio="${attr(sl.ratio)}" placeholder="${attr(sl.label)}"></sa-image-slot>
        <figcaption>${esc(sl.label)}</figcaption>
      </figure>`;

  /* A page can pair its images with prose instead of leaving them to sit between two
     text blocks. Each row is a cluster of images on one side and a paragraph on the
     other, alternating sides down the page. Used where the pictures need explaining;
     photo pages fall through to the plain figure groups below. */
  let textRowNo = 0;
  const pointsHtml = (row) => row.points && row.points.length ? `
    <ul class="sa-points">
${row.points.map((pt) => Array.isArray(pt)
    ? `      <li><strong>${esc(pt[0])}</strong>${pt[1] ? `<span>${esc(pt[1])}</span>` : ""}</li>`
    : `      <li><span>${esc(pt)}</span></li>`).join("\n")}
    </ul>` : "";
  const linksHtml = (row) => row.links && row.links.length ? `
    <p class="sa-rowlinks">${row.links.map((l) => `<a class="sa-rowlink" href="${attr(l.href)}"${/\.dc\.html/.test(l.href) ? "" : ` target="_blank" rel="noopener"`}>${esc(l.label)}</a>`).join("")}</p>` : "";
  const textHtml = (row) => `    <h3>${esc(row.title)}</h3>
${(row.body || []).map((t) => `    <p>${esc(t)}</p>`).join("\n")}${pointsHtml(row)}${linksHtml(row)}`;
  const mediaRow = (row, idx) => {
    const sl = (row.slots || []).map((k) => slots.find((x) => x.key === k)).filter((x) => x && PHOTO_MANIFEST[x.key] && x !== heroSlot);
    if (row.gallery) {
      if (!sl.length) return "";
      return `
<section data-reveal="1" class="sa-gallery-wrap" style="padding-top:var(--sa-space-8);padding-bottom:var(--sa-space-8)">
  <div class="sa-gallery-head"><span class="sa-gallery-kicker">${esc(row.title)}</span></div>
  <div class="sa-gallery n${Math.min(sl.length, 3)}${row.wide ? " wide" : ""}">
${sl.map((x) => figure(x)).join("\n")}
  </div>
</section>`;
    }
    if (!sl.length) {
      textRowNo += 1;
      return `
<section data-reveal="1" class="sa-text-row">
  <div class="sa-text-head"><span class="sa-text-kicker">${String(textRowNo).padStart(2, "0")}</span></div>
  <div class="sa-media-text">
${textHtml(row)}
  </div>
</section>`;
    }
    const flip = idx % 2 === 1;
    return `
<section data-reveal="1" class="sa-media-row${flip ? " flip" : ""}">
  <div class="sa-media-figs n${sl.length}">
${sl.map((x) => figure(x)).join("\n")}
  </div>
  <div class="sa-media-text">
${textHtml(row)}
  </div>
</section>`;
  };

  const SINGLES = ["band", "one", "one-right"];
  const renderGroup = (group, idx) => {
    if (group.length === 1) {
      const kind = SINGLES[(seed + idx) % SINGLES.length];
      const inner = `
<section data-reveal="1" class="sa-figs sa-figs-${kind === "band" ? "one" : kind}">
${figure(group[0], singleWidth(group[0].ratio, kind === "band"))}
</section>`;
      return kind === "band" ? `\n<div class="sa-band-figs">${inner}\n</div>` : inner;
    }
    const kind = group.length >= 3 ? "trio" : "pair";
    return `
<section data-reveal="1" class="sa-figs sa-figs-${kind}">
${group.map((sl) => figure(sl)).join("\n")}
</section>`;
  };

  const more = siblings.length
    ? `
<section data-reveal="1" style="width:100%;max-width:1440px;margin:0 auto;padding:var(--sa-space-8) clamp(24px,5vw,64px) var(--sa-space-20) clamp(24px,11vw,168px);box-sizing:border-box">
  <div data-rail-target="1">
    <x-import component-from-global-scope="${NS}.SectionHeading" eyebrow="More in ${attr(group.title)}" title="Keep going" hint-size="100%,110px"></x-import>
  </div>
  <div data-stagger="1" style="display:flex;flex-wrap:wrap;gap:var(--sa-space-3);margin-top:var(--sa-space-8)">
${siblings.map((s) => `    <a href="${attr(s.href)}" style="display:inline-flex;align-items:center;height:44px;padding:0 20px;border:1px solid var(--sa-border-default);border-radius:var(--sa-radius-pill);font:var(--sa-type-ui);text-decoration:none;color:var(--sa-text-primary);transition:var(--sa-transition-control)">${esc(s.label)}</a>`).join("\n")}
  </div>
</section>`
    : "";

  /* Lay the figure groups into the gaps between content sections, spread from the
     first gap to the last so images punctuate the page rather than trailing it. */
  const readerHtml = (p.readers || []).map((rd, ri) => renderReader(rd, p.file.replace(/\W+/g, "") + ri)).join("");
  /* A page that lists its awards shows the list first and the scans of them after it. */
  const contentSections = (p.awards ? [cards, awards, readerHtml, renderSteps(p.steps, p.stepsEyebrow, p.stepsTitle), quote, video] : [readerHtml, cards, awards, renderSteps(p.steps, p.stepsEyebrow, p.stepsTitle), quote, video])
    .filter((x) => x && x.trim());
  /* Photo pages get one tidy gallery after the text instead of single figures scattered
     through the gaps, which left large empty stretches and a different size every time. */
  const gallery = (list) => list.length ? `
<section data-reveal="1" class="sa-gallery-wrap">
  <div class="sa-gallery-head"><span class="sa-gallery-kicker">Photographs</span></div>
  <div class="sa-gallery n${Math.min(list.length, 3)}">
${list.map((sl) => figure(sl)).join("\n")}
  </div>
</section>` : "";
  const blocks = p.media
    ? p.media.map((row, i) => mediaRow(row, i))
    : [];
  const galleryHtml = p.media ? "" : gallery(restSlots);
  const gapCount = contentSections.length + 1;
  const buckets = Array.from({ length: gapCount }, () => []);
  blocks.forEach((html, i) => {
    const gap = blocks.length === 1
      ? Math.min(1, gapCount - 1)
      : Math.round((i * (gapCount - 1)) / (blocks.length - 1));
    buckets[gap].push(html);
  });
  const bodySections = p.media
    ? blocks.join("") + contentSections.join("")
    : buckets.map((b, i) => b.join("") + (contentSections[i] || "")).join("") + galleryHtml;

  const footerCols = [
    { title: "Sections", links: SECTION_LINKS },
    group ? { title: group.title, links: group.items } : null
  ].filter(Boolean);

  // Absolute URLs only once SITE_ORIGIN is known. See the constant's comment.
  const canonical = SITE_ORIGIN
    ? `<link rel="canonical" href="${attr("/pages/" + p.file)}">
<meta property="og:url" content="${attr(SITE_ORIGIN + "/pages/" + p.file)}">
`
    : "";
  const ogImage = SITE_ORIGIN ? SITE_ORIGIN + "/assets/og-image.png" : "../assets/og-image.png";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${attr(p.desc)}">${isThin(p) ? '\n<meta name="robots" content="noindex,follow">' : ""}
<link rel="icon" type="image/svg+xml" href="../assets/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="../assets/icons/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="../assets/icons/favicon-16.png">
<link rel="apple-touch-icon" href="../assets/apple-touch-icon.png">
<link rel="manifest" href="../assets/site.webmanifest">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="SA Library">
<meta name="theme-color" content="#0F3D3E">
${canonical}<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(p.desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Santiago Aguilera Library">
<meta property="og:image" content="${attr(ogImage)}">
<meta name="twitter:card" content="summary_large_image">
<script>(function(){try{
var M={library:"light",perkiomen:"light",isps:"light",sana:"light",sky:"light",ps:"light",exeter:"light",noir:"dark",gilt:"dark",atlas:"dark",ferrari:"dark",lambo:"dark",arcade:"dark",cmu:"dark",csrx:"dark"};
var d=document.documentElement,def="${paletteFor(p)}",p=null;
try{p=localStorage.getItem("sa:palette")}catch(e){}
var k=(p&&M[p])?p:def;
d.setAttribute("data-palette-default",def);d.setAttribute("data-palette",k);d.setAttribute("data-theme",M[k]);${PAGE_COUNTRY[p.file] ? `d.setAttribute("data-country","${PAGE_COUNTRY[p.file]}");` : ""}
}catch(e){}})();</script>
<!-- React is vendored, not pulled from a CDN: support.js skips its unpkg fetch when
     window.React/ReactDOM already exist. Without this the whole site is a blank page
     whenever unpkg is unreachable, since every page renders client-side. -->
<script src="../assets/vendor/react.production.min.js"></script>
<script src="../assets/vendor/react-dom.production.min.js"></script>
<script src="../assets/site-config.js"></script>
<script>window.__SA_COMPONENT_DIR="/pages";</script>
<script src="../support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="${DS}/styles.css">
<link rel="stylesheet" href="../assets/palettes.css">
<link rel="stylesheet" href="../assets/site.css">
<script src="${DS}/_ds_bundle.js"></script>
<script src="../assets/photo-slots.js" defer></script>
<style>
body{margin:0;background:var(--sa-surface-page);transition:background-color .15s ease}
a{color:var(--sa-link)}a:hover{color:var(--sa-link-hover)}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
.sa-glow{position:absolute;border-radius:50%;filter:blur(70px);pointer-events:none;z-index:0;opacity:.5}
/* Every page opens with the same ~60 nav links; a keyboard or screen-reader user
   needs one jump past them rather than 60 tabs on every single page. */
.sa-skip{position:absolute;left:-9999px;top:0;z-index:100}
.sa-skip:focus{left:16px;top:16px;padding:12px 18px;background:var(--sa-ink-800);color:var(--sa-paper-000);
  border-radius:var(--sa-radius-control);font:var(--sa-type-ui);text-decoration:none}
</style>
</helmet>
<div style="background:var(--sa-surface-page);color:var(--sa-text-primary);font:var(--sa-type-body);min-height:100vh;overflow-x:clip">
<a class="sa-skip" href="#main">Skip to content</a>
<dc-import name="SymbolRail" mode="${p.section === "research" ? "helix" : "unwind"}" hint-size="100%,100%"></dc-import>
<dc-import name="SiteNav" active="${attr(p.section)}" hint-size="100%,72px"></dc-import>
<main id="main">

<section class="sa-pagehead sa-pagehead--leaf" style="width:100%;max-width:1440px;margin:0 auto;padding:clamp(40px,6vh,72px) clamp(24px,5vw,64px) var(--sa-space-12) clamp(24px,11vw,168px);box-sizing:border-box">
${crumb}  <span class="sa-kicker" style="margin-top:var(--sa-space-4);font:var(--sa-type-eyebrow);letter-spacing:var(--sa-tracking-eyebrow);text-transform:uppercase;color:var(--sa-text-accent)">${esc(p.eyebrow)}</span>
  <h1 style="font:var(--sa-type-display);font-size:clamp(2.5rem,5vw,4rem);letter-spacing:var(--sa-tracking-display);margin:var(--sa-space-5) 0 0;max-width:20ch">${esc(p.title)}</h1>
  <p style="font:var(--sa-type-lede);font-size:var(--sa-text-lg);color:var(--sa-text-secondary);max-width:56ch;margin-top:var(--sa-space-6);text-wrap:pretty">${esc(p.lede)}</p>
</section>

<section data-reveal="1" class="sa-pagebody" style="width:100%;max-width:1440px;margin:0 auto;padding:0 clamp(24px,5vw,64px) var(--sa-space-16) clamp(24px,11vw,168px);box-sizing:border-box;display:grid;grid-template-columns:minmax(300px,1.05fr) minmax(260px,0.95fr);gap:clamp(32px,5vw,72px);align-items:start">
    <div>
      <p style="font:var(--sa-type-lede);color:var(--sa-text-primary);max-width:60ch;text-wrap:pretty">${esc(p.intro)}</p>
${bodyParas}
${liveLink}
${tbdNote}
${renderFacts(p.facts)}
    </div>
${heroSlot ? `    <div style="max-width:${heroWidth(heroSlot.ratio)}px;width:100%"><sa-image-slot slot-key="${attr(heroSlot.key)}" ratio="${attr(heroSlot.ratio)}" placeholder="${attr(heroSlot.label)}"></sa-image-slot></div>` : `    <div style="max-width:${heroWidth("4 / 3")}px;width:100%"><div class="sa-banner" aria-hidden="true">${spiralSvg()}</div></div>`}
</section>
${bodySections}${more}

<section class="sa-on-ink" style="position:relative;z-index:10;background:var(--sa-surface-ink);overflow:hidden">
  <div class="sa-glow" style="width:420px;height:420px;left:-90px;top:-150px;background:var(--sa-coral-500)"></div>
  <div class="sa-glow" style="width:380px;height:380px;right:-80px;bottom:-140px;background:var(--sa-verdigris-500)"></div>
  <div style="position:relative;z-index:1;width:100%;max-width:1440px;margin:0 auto;padding:var(--sa-band-y) clamp(24px,5vw,64px) var(--sa-band-y) clamp(24px,11vw,168px);box-sizing:border-box;display:flex;flex-wrap:wrap;gap:var(--sa-space-10);align-items:flex-end;justify-content:space-between">
    <div data-rail-target="1">
      <x-import component-from-global-scope="${NS}.SectionHeading" eyebrow="Next" title="${attr(p.next.title)}" lede="${attr(p.next.lede)}" hint-size="100%,150px"></x-import>
    </div>
    <x-import component-from-global-scope="${NS}.Button" size="lg" href="${attr(p.next.href)}" hint-size="200px,52px">${esc(p.next.label)}</x-import>
  </div>
</section>
</main>

<dc-import name="SiteFooter" hint-size="100%,620px"></dc-import>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props="{}">
class Component extends DCLogic {
  renderVals() {
    return {
      true: true,
      soon: React.createElement(window.${NS}.Badge, { tone: "highlight" }, "To be added"),
    };
  }

  componentDidMount() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.style.transition = "opacity 560ms cubic-bezier(.22,.61,.36,1), transform 560ms cubic-bezier(.22,.61,.36,1)";
      e.target.style.opacity = "1"; e.target.style.transform = "none";
      io.unobserve(e.target);
    }), { threshold: 0.1 });
    document.querySelectorAll("[data-reveal]").forEach(el => {
      el.style.opacity = "0"; el.style.transform = "translateY(12px)"; io.observe(el);
    });
    this._io = io;

    const sio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      [...e.target.children].forEach((child, i) => {
        child.style.transition = \`opacity 480ms cubic-bezier(.22,.61,.36,1) \${i * 70}ms, transform 480ms cubic-bezier(.22,.61,.36,1) \${i * 70}ms\`;
        child.style.opacity = "1"; child.style.transform = "none";
      });
      sio.unobserve(e.target);
    }), { threshold: 0.1 });
    document.querySelectorAll("[data-stagger]").forEach(el => {
      [...el.children].forEach(child => { child.style.opacity = "0"; child.style.transform = "translateY(14px)"; });
      sio.observe(el);
    });
    this._sio = sio;
  }

  componentWillUnmount() { if (this._io) this._io.disconnect(); if (this._sio) this._sio.disconnect(); }
}
</script>
</body>
</html>
`;
}

/* --------------------------------------------------------- token check ---- */
/* A custom property that does not exist invalidates the whole declaration it sits in,
   silently. `padding: var(--sa-space-14) ...` cost a media row its entire left inset
   with nothing in the console to show for it, because the scale jumps 12 to 16.
   Anything with a fallback, var(--x, 80px), is fine and skipped. */
function checkTokens() {
  const cssPath = path.join(ROOT, "assets/site.css");
  if (!fs.existsSync(cssPath)) return;
  const css = fs.readFileSync(cssPath, "utf8");
  const defined = new Set([...css.matchAll(/(--sa-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  for (const f of fs.readdirSync(path.join(ROOT, DS_DIR, "tokens"))) {
    const t = fs.readFileSync(path.join(ROOT, DS_DIR, "tokens", f), "utf8");
    for (const m of t.matchAll(/(--sa-[a-z0-9-]+)\s*:/g)) defined.add(m[1]);
  }
  const missing = new Set();
  for (const m of css.matchAll(/var\(\s*(--sa-[a-z0-9-]+)\s*([,)])/g)) {
    if (m[2] === ")" && !defined.has(m[1])) missing.add(m[1]);
  }
  if (missing.size) {
    console.warn("WARNING: assets/site.css uses design tokens that do not exist: " +
      [...missing].join(", ") + "\n         Each one silently voids the declaration it is in.");
  }
}
checkTokens();

/* ---------------------------------------------------------------- run ---- */

let written = 0;
for (const p of PAGES) {
  fs.writeFileSync(path.join(PAGES_DIR, p.file), renderPage(p), "utf8");
  written++;
}

/* The homepage has to exist at the site root: a static host serves index.html for "/",
   and without one the root URL 404s (or worse, shows a directory listing) on Vercel,
   GitHub Pages and local preview alike. Home.dc.html stays the authored file (the DC
   tooling only opens .dc.html), so index.html is generated from it verbatim. Both carry
   <link rel="canonical" href="/">, so the duplicate defers to the root URL. */
const home = fs.readFileSync(path.join(PAGES_DIR, "Home.dc.html"), "utf8");
if (!home.includes('rel="canonical"')) {
  console.warn('WARNING: Home.dc.html has no <link rel="canonical" href="/">; index.html ' +
    "will compete with it as a duplicate. Add it back before deploying.");
}
/* Home.dc.html is written for /pages, so every relative path in it has to be walked
   back one level, and every link to a sibling page has to gain the folder. The
   component directory is absolute already, so it needs nothing. */
const index = home
  .replace(/((?:href|src|content)=")\.\.\/(assets\/|_ds\/)/g, "$1$2")
  .replace(/src="\.\.\/support\.js"/g, 'src="support.js"')
  .replace(/((?:href|action)=")([A-Za-z][\w .%-]*\.dc\.html)"/g, '$1pages/$2"');
fs.writeFileSync(path.join(ROOT, "index.html"), withFirstPaint(index), "utf8");
written++;

/* The runtime draws the page only after React and the bundle have loaded, which left the
   homepage blank for a second or more. This puts the bar, the title, the intro and the two
   buttons into index.html as plain HTML with their own few styles, so they show with the
   first bytes. The runtime scripts move below that block, because a script in the head
   would hold back the first paint. The words come from Home.dc.html, so there is still one
   place to edit them. The sizes and colours are the Library palette's, resolved by hand: if
   the hero's styling changes in Home.dc.html, change it here too.
   The block lies on top of the real page and is removed once the real title sits in exactly
   the same spot, so nothing moves. A visitor who picked another palette does not get it. */
function withFirstPaint(html) {
  const pick = (re, what) => {
    const m = html.match(re);
    if (!m) throw new Error("first paint: could not find " + what + " in Home.dc.html");
    return m;
  };
  const copy = pick(/<div class="sa-hero-copy"[\s\S]*?<\/section>/, "the hero copy")[0];
  const part = (re, what) => {
    const m = copy.match(re);
    if (!m) throw new Error("first paint: could not find " + what + " in the hero copy");
    return m;
  };
  const h1 = part(/<h1[^>]*>([\s\S]*?)<br><span[^>]*>([\s\S]*?)<\/span><\/h1>/, "the title");
  const lede = part(/<p[^>]*>([\s\S]*?)<\/p>/, "the intro")[1];
  const b1 = part(/<x-import[^>]*\.Button"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/x-import>/, "the first button");
  const b2 = part(/<a href="([^"]*)" class="sa-hero-ghost"[^>]*>([\s\S]*?)<\/a>/, "the second button");
  const scripts = pick(/<script src="assets\/vendor\/react\.production[\s\S]*?<script src="[^"]*support\.js[^"]*"><\/script>\n/, "the runtime scripts")[0];

  const face = (family, weight, file) => `@font-face{font-family:'${family}';font-style:normal;font-weight:${weight};font-display:swap;src:url(assets/fonts/${file}) format('woff2')}`;
  const css = `<style>
${face("First Fraunces", "300 700", "Fraunces-latin.woff2")}
${face("First Plex", "300 600", "IBMPlexSans-latin.woff2")}
body{margin:0}
#sa-first{position:absolute;top:0;left:0;right:0;z-index:50;color:#FDFBF7;font-family:"First Plex",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased;transition:opacity .2s ease-out}
#sa-first *{box-sizing:border-box}
html:not([data-palette="library"]) #sa-first{display:none}
html[data-palette="library"] #sa-first:not(.out)~#dc-root{visibility:hidden}
#sa-first a{color:inherit;text-decoration:none;white-space:nowrap}
#sa-first .bar{position:absolute;top:0;left:0;right:0;z-index:2;height:81px;max-width:1440px;margin:0 auto;padding:0 clamp(16px,5vw,64px) 1px clamp(16px,11vw,168px);display:flex;align-items:center;gap:16px}
#sa-first .mark{font:400 19px/31.35px "First Fraunces","Iowan Old Style",Georgia,serif;letter-spacing:-.01em}
#sa-first .mark span{color:#8A6410}
#sa-first .pal{width:40px;height:40px;margin-left:auto;border:1px solid;border-radius:999px;opacity:.75;display:flex;align-items:center;justify-content:center;flex:none}
#sa-first .menu{width:48px;height:48px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font:600 10px/12px "First Plex",ui-sans-serif,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase}
#sa-first .menu i{width:22px;height:2px;border-radius:2px;background:currentColor}
#sa-first .menu b{font-weight:600;margin-top:3px}
#sa-first .hero{position:relative;min-height:92vh;display:flex;align-items:center;justify-content:center;padding:calc(81px + clamp(48px,8vh,110px)) clamp(24px,5vw,64px) clamp(72px,10vh,120px);overflow:hidden;background:radial-gradient(ellipse 120% 90% at 50% 35%,#14454a 0%,#0d3236 38%,#071e21 72%,#041214 100%)}
#sa-first .copy{position:relative;z-index:1;width:100%;max-width:860px;text-align:center}
#sa-first h1{margin:0;font:400 clamp(2.9rem,7.4vw,6rem)/1.04 "First Fraunces","Iowan Old Style",Georgia,serif;letter-spacing:-.032em;text-wrap:pretty}
#sa-first h1 span{color:#D9BE7A}
#sa-first p{margin:24px auto 0;max-width:634px;font-size:22px;line-height:1.65;text-wrap:pretty;color:rgba(253,251,247,.8)}
#sa-first .row{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:40px}
#sa-first .row a{display:inline-flex;align-items:center;height:52px;padding:0 28px;border-radius:999px;font-size:17px;font-weight:500;line-height:1.3;letter-spacing:-.01em;background:#B08428;color:#08282A}
#sa-first .row a+a{padding:0 26px;background:none;color:inherit;border:1px solid rgba(253,251,247,.45)}
</style>
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/Fraunces-latin.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/IBMPlexSans-latin.woff2" crossorigin>
`;
  const block = `<div id="sa-first">
<div class="bar"><a class="mark" href="/">Santiago Aguilera <span>Library</span></a><span class="pal" aria-hidden="true"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1 0 1.6-.7 1.6-1.5 0-.5-.2-.8-.5-1.1-.3-.3-.5-.7-.5-1.1 0-.8.7-1.5 1.6-1.5H16a5 5 0 0 0 5-5c0-4.4-4-8-9-8Z"/><g fill="currentColor" stroke="none"><circle cx="7.5" cy="11.5" r="1.1"/><circle cx="10.5" cy="7.5" r="1.1"/><circle cx="15" cy="8.5" r="1.1"/></g></svg></span><span class="menu" aria-hidden="true"><i></i><i></i><i></i><b>Menu</b></span></div>
<div class="hero"><div class="copy"><h1>${h1[1]}<br><span>${h1[2]}</span></h1>
<p>${lede}</p>
<div class="row"><a href="${b1[1]}">${b1[2]}</a><a href="${b2[1]}">${b2[2]}</a></div></div></div>
</div>
<script>(function(){
var s=document.getElementById("sa-first"),seen=0;
if(document.documentElement.getAttribute("data-palette")!=="library"){s.remove();return}
function box(e){return e.getBoundingClientRect()}
function check(){
  var r=document.getElementById("dc-root"),h=r&&r.querySelector("h1"),n=r&&r.querySelector("header"),b=r&&r.querySelector(".sa-hero-copy a:not(.sa-hero-ghost)");
  if(h&&n&&b){
    seen=seen||performance.now();
    var x=box(h),y=box(s.querySelector("h1")),same=Math.abs(x.top-y.top)<1.5&&Math.abs(x.height-y.height)<1.5&&Math.abs(box(n).height-81)<1.5;
    if((same&&document.fonts.status==="loaded")||performance.now()-seen>2500){
      s.className="out";s.style.pointerEvents="none";s.style.opacity="0";setTimeout(function(){s.remove()},220);return}
  }
  requestAnimationFrame(check);
}
requestAnimationFrame(check);
})();</script>
`;
  return html
    .replace(scripts, "")
    .replace("</head>\n<body>\n", () => css + "</head>\n<body>\n" + block + scripts)
    .replace('property="og:image" content="assets/og-image.png"', `property="og:image" content="${SITE_ORIGIN ? SITE_ORIGIN + "/" : ""}assets/og-image.png"`);
}

/* Hand-written pages are not in PAGES but still belong in the sitemap. Home is listed
   as "/" rather than Home.dc.html, matching the canonical. */
/* Pages with no entry in PAGES. Leadership and Activities are NOT here: they are
   generated, so PAGES already contributes them and listing them twice duplicates
   them in the sitemap. */
const HAND_WRITTEN = ["About.dc.html", "Academics.dc.html", "Research.dc.html",
  "Curiosities.dc.html", "Media.dc.html", "Contact.dc.html"];

if (SITE_ORIGIN) {
  const urls = ["", ...HAND_WRITTEN, ...PAGES.filter((p) => !isThin(p)).map((p) => p.file)]
    .map((u) => (u ? "pages/" + u : u));
  const today = new Date().toISOString().slice(0, 10);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(SITE_ORIGIN + "/" + u)}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), xml, "utf8");

  fs.writeFileSync(path.join(ROOT, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`, "utf8");
  console.log(`wrote sitemap.xml (${urls.length} urls) and robots.txt`);
} else {
  // Still worth shipping: without it, crawlers get a 404 for /robots.txt on every visit.
  fs.writeFileSync(path.join(ROOT, "robots.txt"), "User-agent: *\nAllow: /\n", "utf8");
}

const thin = PAGES.filter(isThin);
if (thin.length) {
  console.log(`\n${thin.length} page(s) are mostly a "still being written" note, so they carry`);
  console.log("noindex,follow and are left out of sitemap.xml. They are still linked and");
  console.log(`still reachable. Each returns on its own once it has ${PROSE_MIN_WORDS}+ words of prose:`);
  for (const p of thin) console.log(`  ${p.file.padEnd(38)} ${proseWords(p)} words`);
  console.log("");
}
console.log(`generated ${written} pages (including index.html from Home.dc.html)`);
if (!SITE_ORIGIN) {
  console.log("note: SITE_ORIGIN is empty, so canonical tags, absolute og:url and sitemap.xml\n" +
    "      are omitted. Set it in this file once the Vercel domain is final.");
}


/* Cache-busting. The stylesheets and scripts are cached by browsers, so a page that ships new
   markup could meet an old stylesheet and render broken. Every reference gets ?v=<hash of the
   file>, so a changed file is always fetched fresh and an unchanged one stays cached. */
{
  const crypto = require("crypto");
  const ROOT = path.join(__dirname, "..");
  const versioned = ["assets/site.css", "assets/palettes.css", "assets/photo-slots.js", "assets/site-config.js", "support.js"];
  const hashes = {};
  for (const f of versioned) {
    try { hashes[f] = crypto.createHash("md5").update(fs.readFileSync(path.join(ROOT, f))).digest("hex").slice(0, 8); } catch (e) {}
  }
  const targets = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith(".html")).map((f) => path.join(PAGES_DIR, f))
    .concat([path.join(ROOT, "index.html"), path.join(ROOT, "404.html")]);
  for (const t of targets) {
    if (!fs.existsSync(t)) continue;
    let html = fs.readFileSync(t, "utf8"), out = html;
    for (const f of Object.keys(hashes)) {
      const re = new RegExp("((?:\\.\\./|/)?" + f.replace(/[.\/]/g, "\\$&") + ")(\\?v=[0-9a-f]+)?(?=[\"'])", "g");
      out = out.replace(re, "$1?v=" + hashes[f]);
    }
    if (out !== html) fs.writeFileSync(t, out);
  }
}


/* The Media page: every photograph on the site. The list is curated in tools/make-media.py,
   which also cuts the thumbnails; this writes it into Media.dc.html between the markers.
   Idempotent. */
{
  const mp = path.join(PAGES_DIR, "Media.dc.html");
  const lp = path.join(__dirname, "media-list.json");
  if (fs.existsSync(mp) && fs.existsSync(lp)) {
    const L = JSON.parse(fs.readFileSync(lp, "utf8"));
    const counts = {};
    L.photos.forEach((p) => { counts[p.cat] = (counts[p.cat] || 0) + 1; });
    const chip = (key, label, n) => `    <button type="button" class="sa-filter-btn" data-filter-btn="${key}" aria-pressed="false">${label} <span>${n}</span></button>`;
    const tile = (p, i) => `    <figure class="sa-mtile" data-media-tile data-cat="${attr(p.cat)}" data-full="/assets/photos/${attr(p.file)}.jpg" data-label="${attr(p.caption)}" data-tag="${attr(p.tag)}" tabindex="0" role="button" aria-label="${attr(p.caption)}">
      <img src="/assets/photos/thumb/${attr(p.file)}.jpg" width="${p.w}" height="${p.h}" alt="${attr(p.caption)}"${i < 8 ? "" : ' loading="lazy"'} decoding="async">
      <figcaption><span>${esc(p.caption)}</span><em>${esc(p.tag)}</em></figcaption>
    </figure>`;
    const v = L.video;
    const vtile = `    <figure class="sa-mtile sa-mtile-video" data-media-tile data-cat="Video" data-full="${attr(v.poster)}" data-video="${attr(v.src)}" data-label="${attr(v.caption)}" data-tag="${attr(v.tag)}" tabindex="0" role="button" aria-label="Play video: ${attr(v.caption)}">
      <img src="${attr(v.poster)}" width="540" height="960" alt="${attr(v.caption)}" loading="lazy" decoding="async">
      <span class="sa-mtile-play" aria-hidden="true">&#9654;</span>
      <figcaption><span>${esc(v.caption)}</span><em>Video</em></figcaption>
    </figure>`;
    const html = `<!--media:start-->
<section data-reveal="1" class="sa-mwrap">
  <div class="sa-mfilters" role="group" aria-label="Filter the gallery">
${chip("all", "Everything", L.photos.length + 1)}
${L.cats.map((c) => chip(c, c, counts[c])).join("\n")}
${chip("Video", "Video", 1)}
  </div>
  <div class="sa-mgrid">
${vtile}
${L.photos.map(tile).join("\n")}
  </div>
</section>
<!--media:end-->`;
    const cur = fs.readFileSync(mp, "utf8");
    const next = cur.replace(/<!--media:start-->[\s\S]*?<!--media:end-->/, () => html);
    if (next !== cur) fs.writeFileSync(mp, next, "utf8");
  }
}

/* Photo cards. The section landings, and the homepage's "ways in" and places grids, use the
   design system's plain text cards. Every interactive card is turned into a photo card with a
   colour accent here, after the pages are written, so the spec stays simple. Idempotent. */
function spiralSvg() {
  let d = "";
  for (let i = 0; i <= 140; i++) { const t = i / 140 * Math.PI * 5.2, r = 3 + t * 2.6; d += (i ? "L" : "M") + (50 + r * Math.cos(t)).toFixed(1) + " " + (50 + r * Math.sin(t)).toFixed(1); }
  return `<svg viewBox="0 0 100 100" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}
{
  const CARD_IMG = {
    "About.dc.html": "about-church", "Academics.dc.html": "exeter-banner", "Research.dc.html": "cmu-lab", "Leadership.dc.html": "hosa-mic",
    "Activities.dc.html": "lift-squat", "Curiosities.dc.html": "games-artorias", "Media.dc.html": "trip-versailles",
    "Leadership-HOSA.dc.html": "hosa-anatomy", "Leadership-GVMUN.dc.html": "gvmun-article", "Leadership-StudentCouncil.dc.html": "stuco-room", "Leadership-MUN.dc.html": "mun-eagle", "Leadership-Shadowing.dc.html": "hosp-or",
    "Leadership-Volunteering.dc.html": "vol-river", "Leadership-Perkiomenite.dc.html": "perkmt", "Activities-Swimming.dc.html": "swim-blocks", "Activities-Weightlifting.dc.html": "lift-squat",
    "Drums.dc.html": "music-drums", "Drums-SonoArte.dc.html": "music-electric", "Drums-Instruments.dc.html": "music-instruments", "Drums-APVybz.dc.html": "isps-apvybz", "Drums-Musicals.dc.html": "music-musicals", "Drums-MYPPortfolio.dc.html": "music-eportfolio", "Drums-Rockband.dc.html": "music-stage", "Activities-Running.dc.html": "run-tired", "Academics-ISPS.dc.html": "isps-me",
    "Academics-Perkiomen.dc.html": "perk-paws", "Academics-ExeterSummer.dc.html": "exeter-banner", "Academics-CompBio.dc.html": "cmu-friends",
    "Research-CellAtlas.dc.html": "gbm-3", "Research-MedicalApp.dc.html": "field-notes", "Research-CSRx.dc.html": "cert-csrx",
    "Research-Venezuela.dc.html": "vz-exhibit", "Curiosities-Videogames.dc.html": "games-artorias", "Curiosities-Music.dc.html": "music-band",
    "Curiosities-Literature.dc.html": "sea-look", "Place-Mexico.dc.html": "kid-pirate", "Place-Colombia.dc.html": "co-mammoth",
    "Place-Panama.dc.html": "pa-ancon", "Place-Trinidad.dc.html": "trip-bench", "Place-UnitedStates.dc.html": "perk-paws"
  };
  const CITY_IMG = { "Madrid": "madrid-hat", "Houston": "houston-slide", "Monterrey": "kid-pirate", "Bogotá": "co-mammoth", "Ciudad de Panamá": "pa-ancon", "Port of Spain": "trip-bench", "Pennsburg": "perk-group" };
  const PLACE_COLOR = { usa: "#3A7CA5", spain: "#D9A441", mexico: "#3F9A5A", colombia: "#E3B93C", panama: "#E0654A", trinidad: "#C2403A", pennsburg: "#7B5EA7" };
  const PAL = ["#E0654A", "#2F8F83", "#D9A441", "#7B5EA7", "#3A7CA5", "#C2527A", "#5E8C3A"];
  const A = (attrs, n) => { const m = attrs.match(new RegExp("(?:^|\\s)" + n + '="([^"]*)"')); return m ? m[1] : ""; };
  const img = (name, alt) => `<span class="sa-pcard-img"><img src="/assets/photos/card/${name}.jpg" alt="" loading="lazy" decoding="async" width="640" height="400"></span>`;
  const noimg = () => `<span class="sa-pcard-img noimg">${spiralSvg()}</span>`;
  const hash = (t) => { let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const cardRe = /<x-import component-from-global-scope="[^"]*\.Card"([^>]*)>([\s\S]*?)<\/x-import>/g;
  const placeRe = /<x-import component-from-global-scope="[^"]*\.PlaceCard"([^>]*)>([\s\S]*?)<\/x-import>/g;
  const targets = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith(".html")).map((f) => path.join(PAGES_DIR, f)).concat([path.join(path.join(__dirname, ".."), "index.html")]);
  for (const t of targets) {
    if (!fs.existsSync(t)) continue;
    const html = fs.readFileSync(t, "utf8");
    let out = html.replace(cardRe, (all, attrs, inner) => {
      const href = A(attrs, "href"); if (!href || !/interactive/.test(attrs)) return all;
      const pic = CARD_IMG[href.split("/").pop()];
      return `<a class="sa-pcard" href="${href}" style="--c:${PAL[hash(href) % PAL.length]}">${pic ? img(pic) : noimg()}<span class="sa-pcard-body"><span class="sa-pcard-eyebrow">${A(attrs, "eyebrow")}</span><span class="sa-pcard-title">${A(attrs, "title")}</span><span class="sa-pcard-text">${inner}</span></span></a>`;
    });
    out = out.replace(placeRe, (all, attrs, inner) => {
      const city = A(attrs, "city"), pic = CITY_IMG[city];
      return `<span class="sa-pcard" style="--c:${PLACE_COLOR[A(attrs, "place")] || PAL[0]}">${pic ? img(pic) : noimg()}<span class="sa-pcard-body"><span class="sa-pcard-years">${A(attrs, "years")}</span><span class="sa-pcard-title">${city}</span><span class="sa-pcard-eyebrow">${A(attrs, "country")}</span><span class="sa-pcard-text">${inner}</span></span></span>`;
    });
    if (out !== html) fs.writeFileSync(t, out);
  }
}
