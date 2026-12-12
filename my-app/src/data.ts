// ── Content ──────────────────────────────────────────────────────────────────
// All portfolio wording lives here; edit text in this file only.

export type Shot = {
  src: string;
  alt: string;
  caption: string;
  /** "contain" letterboxes wide/short shots instead of cropping them. */
  fit?: "cover" | "contain";
};

export type Project = {
  slug: string;
  title: string;
  /** One line under the thumbnail in the project index. */
  blurb: string;
  tech: readonly string[];
  /** Prize or recognition, shown next to the title. */
  award?: string;
  /** One-paragraph overview shown above the bullets. */
  summary: string;
  bullets: readonly string[];
  url: string;
  liveUrl?: string;
  discordUrl?: string;
  year: string;
  tag: string;
  /** Background behind letterboxed screenshots, matched to the app’s own UI. */
  frameBg: string;
  shots: readonly Shot[];
};

export const projects = [
  {
    slug: "future-study",
    title: "Future-Study",
    blurb: "Prerequisite map for 172 computer science courses",
    tech: ["Python", "React", "TypeScript", "Snowflake Cortex AI", "Go"],
    award: "Winner, MLH Best Use of Snowflake at Brooklyn Hackday 2026",
    summary: "Built with two teammates at Brooklyn Hackday 2026, Future-Study maps all 172 Brooklyn College computer science courses to their prerequisites, career paths and free learning resources. It won MLH’s Best Use of Snowflake prize for running its course data and AI recommendations on Snowflake Cortex.",
    bullets: [
      "Wrote Python scrapers (requests, BeautifulSoup, pypdf) that turned brooklyn.edu program pages, 19 bulletin PDFs and 91 syllabi into 13 normalized Snowflake tables: 172 courses and 372 prerequisite edges.",
      "Parsed the and/or logic in prerequisite rules (“MATH 1011 or MATH 1006 and 1201”) so the React Flow degree map shows which courses a student can actually take next, with credit progress saved per student.",
      "Built the Discover chatbot, which recommends courses from a student’s interests. Cortex Search finds matches, and live AI ranking explains each pick in one sentence. A Go API serves it to the React frontend.",
      "Ran Cortex AI over every course with a JSON schema, generating its skills, career paths and free resources as structured data instead of free text.",
      "Pulled ratings for 115 professors from Rate My Professors’ GraphQL endpoint, cached to keep requests to a minimum.",
    ],
    url: "https://github.com/kfranklyn7/Future-Study",
    year: "Nov. 2026",
    tag: "Hackathon project",
    frameBg: "#faf8f3",
    shots: [
      { src: "/projects/futurestudy-course-map.webp",        alt: "Future-Study course map home page with the progress card, legend and the start of the CS degree map", caption: "The degree map, with progress and what to take next" },
      { src: "/projects/futurestudy-course-drawer.webp",     alt: "Course map with Data Structures selected, its prerequisite path highlighted and a drawer showing the course’s prerequisite rule and career paths", caption: "Opening a course highlights everything that leads to it" },
      { src: "/projects/futurestudy-discover-results.webp",  alt: "Discover chat recommending Computer Graphics, Game Programming and Game Design for a student who wants to build games", caption: "Discover recommends courses from a plain English request" },
      { src: "/projects/futurestudy-graph.webp",             alt: "Prerequisite graph for the Computer Science B.S.", caption: "Prerequisite graph for a whole program" },
      { src: "/projects/futurestudy-course-detail.webp",     alt: "CISC 3130 Data Structures course page with description, prerequisite rule, career paths and free resources", caption: "Course page with career paths and free resources" },
      { src: "/projects/futurestudy-map-dark.webp",          alt: "Future-Study course map in dark mode", caption: "Dark mode" },
    ],
  },
  {
    slug: "discord-bot",
    title: "Marnie",
    blurb: "Discord bot for Pokémon lookups and games",
    tech: ["Python", "discord.py", "PokeAPI", "pandas", "Pillow", "Flask", "Docker", "Render"],
    summary: "Marnie is a Discord bot with 21 commands that a 15-member server uses every day for Pokédex lookups, team building searches, chat word clouds, mute alerts and a guessing game. It runs 24/7 in a Docker container on Render.",
    bullets: [
      "Every lookup is checked against local CSVs (pandas) of 1,350 Pokémon, 936 moves, 2,222 items and 373 abilities before the bot calls PokeAPI. Fuzzy matching (thefuzz) catches typos and an alias table catches nicknames, so “sliiimethrower” still returns Flamethrower.",
      "!learn and !ds are Python ports of Pokémon Showdown’s /learn and /dexsearch. !learn works out whether a Pokémon can know a set of moves in Gens 3 to 9. !ds filters Pokémon by 17 kinds of terms, such as type, tier, stats and moves. Both read Showdown’s own data from local JSON, and I compared !ds with the live site on 95 queries.",
      "PokeAPI calls run on worker threads through one shared HTTP session with a 10-second timeout and one retry, so a slow request never freezes the bot. Failed requests show a friendly message instead of crashing it.",
      "!dex builds a full Pokédex embed with artwork, base-stat bars, abilities and the evolution line. Weaknesses and immunities are computed from a type-effectiveness matrix.",
      "“Who’s That Pokémon?” draws silhouettes from official artwork with Pillow. It accepts typos and aliases but rejects guesses that name a different Pokémon.",
      "!wc and !top run over a cache of each channel’s last 10,000 messages, kept correct through edits and deletes. The whole bot is covered by 366 pytest tests.",
    ],
    url: "https://github.com/ShawnEvans77/marnie-bot",
    discordUrl: "https://discord.com/oauth2/authorize?client_id=1455036822014001168&permissions=68608&integration_type=0&scope=bot",
    year: "Dec. 2025 – Present",
    tag: "Solo project",
    frameBg: "#1a1a1e",
    shots: [
      { src: "/projects/marnie-dex.webp",    alt: "Marnie bot’s !dex embed for Morpeko-Full-Belly with flavor text, types, abilities, base-stat bars and type matchups", caption: "!dex gives a full Pokédex entry", fit: "contain" },
      { src: "/projects/marnie-fun.webp",    alt: "Marnie bot’s help embed listing fun and server commands like !wtp, !pick, !wc, !top and !muted", caption: "Part of the !help menu", fit: "contain" },
      { src: "/projects/marnie-raichu.webp", alt: "Marnie bot replying to !shiny raichu alola with a shiny Alolan Raichu sprite", caption: "!shiny looks up sprites", fit: "contain" },
      { src: "/projects/marnie-weak.webp",   alt: "Marnie bot listing Abomasnow’s weaknesses, resistances and immunities", caption: "!weak lists type matchups", fit: "contain" },
      { src: "/projects/marnie-dt.webp",     alt: "Marnie bot showing base stats and ability for Morpeko", caption: "!dt gives quick stats", fit: "contain" },
      { src: "/projects/marnie-typo.webp",   alt: "Marnie bot correcting the typo sliiimethrower to Flamethrower", caption: "A typo still finds the right move", fit: "contain" },
    ],
  },
  {
    slug: "timesheet-generator",
    title: "Socks",
    blurb: "Fills in Brooklyn College timesheet PDFs",
    tech: ["Python", "Flask", "React", "TypeScript", "SQLite", "pypdf", "ReportLab"],
    summary: "Socks fills in the timesheet PDF that Brooklyn College part-time workers hand in every two weeks. It finds the current pay period, asks if anything changed, and handles missed days, split shifts and holidays. It runs as a local web app or from the command line.",
    bullets: [
      "Fills the college’s own PDF form with pypdf, then draws split-shift times with ReportLab, since the form has no room for two shifts in one day. The finished PDF is flattened and ready to sign.",
      "A React and TypeScript frontend talks to a Flask JSON API, and the command-line app uses the same PDF code. You click only the days that were different and type times like 9, 930 or 2:15p, and the total updates as you go.",
      "SQLite holds employees, weekly schedules, pay periods and days off. Shifts that overlap or end before they start are rejected when saved, then checked again before a PDF is made. Older databases are migrated in place.",
      "The API only answers requests from the same computer and refuses changes sent by other websites. It only serves and deletes files in the timesheets folder.",
      "106 unittest tests cover the command-line flow, migrations, validation, PDF output and the API.",
    ],
    url: "https://github.com/ShawnEvans77/Socks",
    year: "Nov. 2025 – Present",
    tag: "Solo project",
    frameBg: "#f1e1e7",
    shots: [
      { src: "/projects/socks-home.webp",    alt: "Socks home page with the current pay period, its due date, three employees and a saved timesheet", caption: "Pick a name to start (sample employees)" },
      { src: "/projects/socks-changes.webp", alt: "Socks asking which days were different, with one day marked missed and an extra Saturday shift added", caption: "Only the days that changed need an answer" },
      { src: "/projects/socks-result.webp",  alt: "Socks result page showing 34 hours, the due date, payday, what changed and a preview of the PDF", caption: "Hours, due date, payday and the PDF" },
      { src: "/projects/socks-pdf.webp",     alt: "Hours table of the finished Brooklyn College timesheet PDF, with two split shifts written diagonally in their cells", caption: "The finished PDF, with split shifts drawn into the cells" },
    ],
  },
  {
    slug: "maple",
    title: "Maple",
    blurb: "Study site for the intro Java course",
    tech: ["React", "TypeScript", "Vite", "React Router", "Vitest", "KaTeX", "Vercel"],
    summary: "Maple is a study site for CISC 1115, Brooklyn College’s intro Java course. It has 58 questions from 5 past finals with worked solutions, 21 topic notes, and tools that show each step of an algorithm or conversion. I built it because I saw a gap between what students know and what the exams expect.",
    bullets: [
      "Re-implemented Java’s printf and String methods in TypeScript so students can try them in the browser. They match Java’s half-up rounding and exact exception messages, and the tests compare them with answers from real Java 25.",
      "The visualizer steps through binary search, linear search, bubble sort and selection sort on any array you type in. It highlights the line of Java that is running and builds the trace chart students have to write on the exam.",
      "155 Vitest tests include a check of all 65,536 pairs of 8-bit numbers for the binary calculator. A test also fails if a worked example in the notes disagrees with the tool next to it.",
      "The number converter shows the work for every binary, decimal and hex conversion up to 65,535. Finished questions are saved in the browser, so there is no account or backend.",
    ],
    url: "https://github.com/ShawnEvans77/cisc-1115",
    liveUrl: "https://cisc-1115.vercel.app/",
    year: "Feb. 2026 – Present",
    tag: "Solo project",
    frameBg: "#faf7f2",
    shots: [
      { src: "/projects/maple-home.webp",       alt: "Maple home page with the title cisc 1115 and buttons for exams, questions, solutions and notes", caption: "Home page" },
      { src: "/projects/maple-visualizer.webp", alt: "Bubble sort visualizer partway through a run, showing 9 and 6 being swapped", caption: "Bubble sort, one step at a time" },
      { src: "/projects/maple-printf.webp",     alt: "printf playground showing 2.675 printed as 2.68 and 0.5 printed as 1, with the reason for each", caption: "printf playground, matching Java’s rounding" },
      { src: "/projects/maple-calculator.webp", alt: "Binary calculator adding 1011 and 110 with the carries written above", caption: "Binary addition with the carries shown" },
      { src: "/projects/maple-converter.webp",  alt: "Number converter turning decimal 246 into hexadecimal F6 in three steps", caption: "Number converter with every step" },
    ],
  },
] as const satisfies readonly Project[];

export type Experience = {
  role: string;
  org: string;
  location: string;
  period: string;
  bullets: readonly string[];
};

export const experience = [
  {
    role: "Computer Science Tutor",
    org: "Brooklyn College",
    location: "Brooklyn, NY",
    period: "Sep 2025 – Present",
    bullets: [
      "Tutor students across a wide range of computer science topics through one-on-one guidance and whiteboard demonstrations. Steer sessions toward conceptual thinking and problem-solving over rote memorization.",
      "Provide technical support to multiple students daily, troubleshooting a variety of development tools such as Git and Eclipse. Resolve environment setup issues that keep students from compiling and running their code.",
    ],
  },
  {
    role: "Computer Science Teaching Assistant",
    org: "Brooklyn College",
    location: "Brooklyn, NY",
    period: "Aug 2024 – May 2025",
    bullets: [
      "Supported 60+ undergraduates across two Java courses by supplementing faculty instruction with hands-on lab assistance, improving student performance and course grades.",
      "Led in-person and virtual study sessions, live coding and guiding students through Java programming problems. Remained available outside class and earned 99% positive end-of-semester evaluations.",
      "Advised students on responsible LLM usage, emphasizing critical evaluation of AI output so it remains a tool rather than a crutch. Encouraged building fundamentals before leaning on AI tools.",
    ],
  },
  {
    role: "Peer Mentor",
    org: "Brooklyn College",
    location: "Brooklyn, NY",
    period: "Aug 2024 – May 2025",
    bullets: [
      "Mentored a cohort of STEM students, focusing on their academic success and personal well-being, as part of a CUNY initiative to raise graduation rates. Offered steady support through nightly online conversations and in-person sessions.",
    ],
  },
  {
    role: "Software Engineering Intern",
    org: "Barclays",
    location: "Whippany, NJ",
    period: "Jan 2023",
    bullets: [
      "Developed a JavaScript static analysis algorithm alongside an agile team of four interns. Integrated it into Barclays’ proprietary code editor, where it used regular expressions to detect erroneous function calls.",
      "Reduced development time by automating the syntax validation step of the debugging process, freeing the team to focus on higher-priority work.",
      "Shipped the enhancement within a one-month deadline despite delayed equipment and onboarding. Learned the required tools independently, assisted teammates, and communicated progress in daily standups.",
      "Presented the project’s purpose, scope, implementation, and potential use cases to an audience of Barclays developers at the internship’s conclusion.",
    ],
  },
] as const satisfies readonly Experience[];

export const skills = [
  { label: "Languages", items: ["Python", "Java", "JavaScript", "TypeScript", "C", "C++", "SQL"] },
  { label: "AI-Assisted Development", items: ["Claude Code", "OpenAI Codex"] },
  { label: "Libraries & Frameworks", items: ["React", "Tailwind CSS", "Vite", "Vitest", "pandas", "NumPy", "Flask", "Jinja", "discord.py", "Pytest", "unittest"] },
  { label: "Tools", items: ["Git", "Docker", "SQLite", "MongoDB", "Render", "Vercel", "REST APIs", "Microsoft Office", "Google Suite"] },
] as const;

export const courses = [
  "Data Structures", "Calculus", "Operating Systems", "Databases",
  "Theoretical Computer Science",
] as const;

export const activities = ["Black & Latino Male Initiative", "Computer Science Club"] as const;

export const email = "shawnevans328@gmail.com";

export const bio =
  "I tutor computer science at Brooklyn College, where I earned my bachelor’s degree in 2025. I also build software for the people around me, including a course map that won a prize at Brooklyn Hackday 2026.";

export const education = {
  school: "Brooklyn College",
  location: "Brooklyn, NY",
  degree: "Bachelor of Science in Computer Science",
  period: "Aug 2021 – May 2025",
  gpa: "3.486",
} as const;

export const profileLinks = [
  { label: "Resume",   href: "/Shawn_Evans_Resume.pdf" },
  { label: "GitHub",   href: "https://github.com/ShawnEvans77" },
  { label: "LinkedIn", href: "https://linkedin.com/in/shawn85" },
] as const;

export const navSections = [
  { id: "projects",   label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "education",  label: "Education" },
  { id: "skills",     label: "Skills" },
  { id: "contact",    label: "Contact" },
] as const;
