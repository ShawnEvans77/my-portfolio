// ── Content ──────────────────────────────────────────────────────────────────
// The wording lives here, apart from link and button labels, the contact heading and the footer line,
// which are in App.tsx, Projects.tsx and Contact.tsx.

export type Shot = {
  src: string;
  alt: string;
  caption: string;
};

/** A large screenshot below a project’s text, in its own window. */
export type Hanging = Shot & {
  width: number;
  height: number;
  /** Name in the window’s title bar. */
  label: string;
};

type Detail = { label: string; text: string };

export type Project = {
  slug: string;
  title: string;
  tech: readonly string[];
  /** Prize or recognition, shown next to the title. */
  award?: string;
  /** What the project is and what it does, in one or two short sentences. */
  summary: string;
  /** Three or four short paragraphs, one topic each. */
  details: readonly [Detail, ...Detail[]];
  url: string;
  liveUrl?: string;
  downloadUrl?: string;
  year: string;
  tag: string;
  /** Name in the title bar of the screenshot window. */
  windowLabel: string;
  /** Background behind letterboxed screenshots, matched to the app’s own UI. */
  frameBg: string;
  shots: readonly [Shot, ...Shot[]];
  /** One fills the page. Two hang on either side of the threads: the wide one is first in odd projects and second in even ones. */
  hangings: readonly [] | readonly [Hanging] | readonly [Hanging, Hanging];
};

/**
 * Odd projects have their screenshots on the left and even ones on the right. The threads run further left in even
 * places, so a long name like Future-Study only fits in an odd one. The dev server logs an error when a name is too long.
 */
export const projects = [
  {
    slug: "future-study",
    title: "Future-Study",
    tech: ["Python", "React", "TypeScript", "Snowflake Cortex AI", "Go"],
    award: "Winner, MLH Best Use of Snowflake at Brooklyn Hackday 2026",
    summary: "Future-Study is a degree planner for Brooklyn College computer science students. It shows which courses they can take next and recommends ones that fit their interests.",
    details: [
      { label: "Degree map", text: "Students mark the courses they’ve finished, and the map unlocks the ones they’re ready for. When a prerequisite can be met by more than one course, finishing any of them counts. We built the map with React Flow, and it saves progress in the browser." },
      { label: "Course recommendations", text: "Students describe their interests in a chat. Snowflake’s Cortex Search finds matching courses, then an AI model ranks them and explains each pick. Our Go API drops any course that wasn’t in the search results, so the model can’t recommend one that doesn’t exist." },
      { label: "Data pipeline", text: "Our Python scrapers collect the college’s catalog, bulletin PDFs, syllabi and degree maps, and load them into Snowflake. Cortex AI then reads each course and returns its skills and career paths as structured JSON. SQL turns the JSON into tables the app can query." },
    ],
    url: "https://github.com/kfranklyn7/Future-Study",
    year: "Nov. 2026",
    tag: "Hackathon project",
    windowLabel: "futurestudy",
    frameBg: "#faf8f3",
    shots: [
      { src: "/projects/futurestudy-course-map.webp",        alt: "Future-Study course map home page with the progress card, legend and the start of the CS degree map", caption: "The degree map, with progress and what to take next" },
      { src: "/projects/futurestudy-course-drawer.webp",     alt: "Course map with Data Structures selected, its prerequisite path highlighted and a drawer showing the course’s prerequisite rule and career paths", caption: "Opening a course highlights everything that leads to it" },
      { src: "/projects/futurestudy-discover-results.webp",  alt: "Discover chat recommending Computer Graphics, Game Programming and Game Design for a student who wants to build games", caption: "Discover recommends courses from a plain English request" },
      { src: "/projects/futurestudy-graph.webp",             alt: "Prerequisite graph for the Computer Science B.S.", caption: "Prerequisite graph for a whole program" },
      { src: "/projects/futurestudy-course-detail.webp",     alt: "CISC 3130 Data Structures course page with description, prerequisite rule, career paths and free resources", caption: "Course page with career paths and free resources" },
      { src: "/projects/futurestudy-map-dark.webp",          alt: "Future-Study course map in dark mode", caption: "Dark mode" },
    ],
    hangings: [
      { src: "/projects/futurestudy-discover.webp", width: 2880, height: 1800, label: "futurestudy", alt: "Discover page asking What do you want to learn? above a large text box, with suggestions like machine learning and video games", caption: "Discover asks what you want to learn, then matches it to computer science courses" },
    ],
  },
  {
    slug: "timesheet-generator",
    title: "Socks",
    tech: ["Python", "Flask", "React", "TypeScript", "SQLite", "pypdf", "ReportLab", "pywebview", "PyInstaller", "GitHub Actions"],
    summary: "Socks is a Windows app that fills out Brooklyn College’s part-time timesheets. What used to take minutes now takes seconds.",
    details: [
      { label: "Making the PDF", text: "Socks fills in the college’s official form with pypdf. The form has no room for two shifts in one day, so ReportLab draws both sets of times diagonally in the same cell. The on-screen preview uses the same drawing instructions as the PDF, so the two match." },
      { label: "Hours and schedules", text: "You save your weekly schedule once, then only enter the days that changed. Socks works out the hours, due date and payday, and it leaves out days the college is closed. Schedules are stored in SQLite. Socks rejects overlapping shifts, and it checks saved schedules again before making a PDF." },
      { label: "Desktop app and updates", text: "The app runs a local Flask server and shows its React pages in a desktop window. When I tag a new version, GitHub Actions builds the installer and tests it as an update to the previous release. Installed copies find the new version through GitHub and update in one click, without touching saved data." },
    ],
    url: "https://github.com/ShawnEvans77/Socks",
    downloadUrl: "https://socks-download.vercel.app/",
    year: "Dec. 2025 – Dec. 2026",
    tag: "Solo project",
    windowLabel: "socks",
    frameBg: "#f0e2e7",
    shots: [
      { src: "/projects/socks-home.webp",     alt: "Socks start page with its logo circled by striped socks, the current pay period and a start button", caption: "The start page, with the current pay period" },
      { src: "/projects/socks-welcome.webp",  alt: "Socks welcome screen for a new copy, saying add an employee to get started, with an add employee button", caption: "A new copy starts by adding an employee" },
      { src: "/projects/socks-changes.webp",  alt: "Socks asking which days were different, with one shift missed, one day missed and an extra Saturday shift added", caption: "Only the days that changed need an answer" },
      { src: "/projects/socks-result.webp",   alt: "Socks result page showing 28 hours split by week, the due date, payday and a preview of the PDF", caption: "Hours, due date, payday and the PDF" },
      { src: "/projects/socks-pdf.webp",      alt: "Hours table of the finished Brooklyn College timesheet PDF, with two split shifts written diagonally in their cells", caption: "The finished PDF, with split shifts drawn into the cells" },
      { src: "/projects/socks-days-off.webp", alt: "Socks calendar of the days the college is closed", caption: "Days off are left off the timesheet" },
    ],
    hangings: [
      { src: "/projects/socks-cli.webp", width: 1300, height: 1348, label: "Socks Command Line", alt: "Socks Command Line asking for a name, a pay period and any changes, then saving a 17-hour timesheet as a PDF", caption: "The command line version makes the same PDF from the same saved schedules" },
      { src: "/projects/socks-timesheet.webp", width: 1280, height: 790, label: "socks", alt: "Socks asking did anything change, with a large no button and a large yes button striped like socks", caption: "Pressing no makes the timesheet from your usual hours" },
    ],
  },
  {
    slug: "discord-bot",
    title: "Marnie",
    tech: ["Python", "discord.py", "Claude API", "PokeAPI", "pandas", "Pillow", "Flask", "React", "TypeScript", "Docker", "Render"],
    summary: "Marnie is a Discord bot for Pokémon fans. She looks up Pokémon, helps build teams, and answers questions with AI.",
    details: [
      { label: "Pokémon lookups", text: "Marnie understands nicknames, Pokédex numbers and typos. She checks a name against local lists first, uses fuzzy matching if nothing fits, and then gets live data from PokeAPI. Requests run on worker threads with a timeout and a retry, so a slow one doesn’t freeze the bot." },
      { label: "Team building", text: "!learn checks whether a Pokémon can legally know a set of moves together, including moves from events, breeding and older games. !ds searches for Pokémon by type, stats, moves and more. I ported both from Pokémon Showdown’s TypeScript to Python, and they run on local data." },
      { label: "AI answers", text: "Marnie uses the Claude API to answer questions, settle arguments and review the chat. For an argument, she reads the recent messages and decides who is right. Claude can call a tool to look up server members when it needs to know who someone is. Cooldowns and daily limits control the cost." },
      { label: "Website", text: "People can add Marnie to a server, search her commands and see whether she’s online. The React site gets her status from a Flask API running on its own thread inside the bot. It can tell when her server is up but Discord is unreachable." },
    ],
    url: "https://github.com/ShawnEvans77/marnie-bot",
    liveUrl: "https://marnie-bot.onrender.com/",
    year: "Dec. 2025 – Dec. 2026",
    tag: "Solo project",
    windowLabel: "marnie bot",
    frameBg: "#1a1a1e",
    shots: [
      { src: "/projects/marnie-website.webp", alt: "Marnie’s website with an Add to Discord button and a card showing that the bot is online", caption: "The website, with a live status card" },
      { src: "/projects/marnie-dex.webp",    alt: "Marnie bot’s !dex embed for Morpeko-Full-Belly with flavor text, types, abilities, base-stat bars and type matchups", caption: "!dex gives a full Pokédex entry" },
      { src: "/projects/marnie-fun.webp",    alt: "Marnie bot’s help embed listing fun and server commands like !wtp, !pick, !wc, !top and !muted", caption: "Part of the !help menu" },
      { src: "/projects/marnie-explain.webp", alt: "Marnie bot answering !explain in a 64 bit system, how big is a pointer? She says 8 bytes, then explains virtual addresses and 32-bit programs", caption: "!explain answers a question with AI" },
      { src: "/projects/marnie-raichu.webp", alt: "Marnie bot replying to !shiny raichu alola with a shiny Alolan Raichu sprite", caption: "!shiny looks up sprites" },
      { src: "/projects/marnie-weak.webp",   alt: "Marnie bot listing Abomasnow’s weaknesses, resistances and immunities", caption: "!weak lists type matchups" },
      { src: "/projects/marnie-typo.webp",   alt: "Marnie bot correcting the typo sliiimethrower to Flamethrower", caption: "A typo still finds the right move" },
    ],
    hangings: [
      { src: "/projects/marnie-repl.webp", width: 1276, height: 798, label: "marnie’s repl", alt: "Marnie’s terminal version greeting the user with a pixel mascot, and a list of matching names open under dex mor", caption: "Marnie has a REPL version for testing her commands without Discord. It runs the bot’s real code and suggests Pokémon, moves and items as you type." },
      { src: "/projects/marnie-sprite.webp", width: 1030, height: 938, label: "marnie’s repl", alt: "Marnie’s terminal version answering sprite pikachu with a large pixel drawing of Pikachu", caption: "Ask for Pikachu, and Marnie’s sprite command draws it right in the terminal" },
    ],
  },
  {
    slug: "maple",
    title: "Maple",
    tech: ["React", "TypeScript", "Vite", "React Router", "KaTeX", "Vercel"],
    summary: "Maple is a study site for Brooklyn College’s intro Java course. It has past exam questions, worked solutions and interactive notes.",
    details: [
      { label: "Algorithm visualizer", text: "Students type in an array and step through a search or sort. Each step highlights the line of Java that is running and shows the variables. It also builds the trace chart students have to write on the exam." },
      { label: "Java in the browser", text: "Students can try printf and String methods without installing Java. I rewrote those parts of Java in TypeScript, including its rounding rules and the exceptions it throws. The page makes every space in the output visible and highlights the characters a String method used." },
      { label: "Number tools", text: "A converter shows the work for each step between binary, decimal and hex. A binary calculator adds and subtracts one column at a time, showing each carry and borrow." },
    ],
    url: "https://github.com/ShawnEvans77/cisc-1115",
    liveUrl: "https://cisc-1115.vercel.app/",
    year: "Feb. 2026 – Dec. 2026",
    tag: "Solo project",
    windowLabel: "cisc-1115.vercel.app",
    frameBg: "#faf7f2",
    shots: [
      { src: "/projects/maple-home.webp",       alt: "Maple home page with the title cisc 1115, buttons for exams, questions, solutions and notes, and stacks of pancakes with syrup pouring over them", caption: "Home page" },
      { src: "/projects/maple-exams.webp",      alt: "Past exams page with a search box and links to the fall 2017 and fall 2018 exam PDFs", caption: "Past exam PDFs" },
      { src: "/projects/maple-question.webp",   alt: "Question 5b from fall 2020, asking for a Java expression that computes a fraction", caption: "A question from the fall 2020 final" },
      { src: "/projects/maple-solution.webp",   alt: "Solution to question 5b from fall 2020, with the Java expression below the question", caption: "The worked solution" },
      { src: "/projects/maple-stacks.webp",     alt: "Six stacks of pancakes, one per final exam, with a question number on each pancake", caption: "Every past exam question, stacked by exam" },
      { src: "/projects/maple-visualizer.webp", alt: "Bubble sort visualizer partway through a run, comparing 10 and 7", caption: "Bubble sort, one step at a time" },
      { src: "/projects/maple-printf.webp",     alt: "Printf playground rounding 2.675 to 2.68 and 0.5 to 1, with the spaces in the output drawn as dots", caption: "Printf runs in the browser, with every space visible" },
      { src: "/projects/maple-converter.webp",  alt: "Number converter turning hexadecimal 2F into decimal 47 in two steps", caption: "Number converter with every step" },
    ],
    hangings: [
      { src: "/projects/maple-pancakes.webp", width: 2600, height: 1136, label: "cisc-1115.vercel.app", alt: "Eight plates labeled 128 down to 1. Five hold a pancake, which spells 1010 1101 in binary, 173 in decimal and AD in hex", caption: "Binary pancakes. A pancake is a 1, an empty plate is a 0, and clicking a plate flips it." },
    ],
  },
] as const satisfies readonly Project[];

export type Experience = {
  role: string;
  org: string;
  location: string;
  period: string;
  /** Phrases between ** marks are shown brighter. */
  bullets: readonly string[];
};

export const experience = [
  {
    role: "Computer Science Tutor",
    org: "Brooklyn College",
    location: "Brooklyn, NY",
    period: "Sep 2025 – Present",
    bullets: [
      "Tutor students across a wide range of computer science topics through one-on-one guidance and whiteboard demonstrations. Steer sessions toward **conceptual thinking and problem-solving** over rote memorization.",
      "Provide **technical support to multiple students daily**, troubleshooting a variety of development tools such as Git and Eclipse. Resolve environment setup issues that keep students from compiling and running their code.",
    ],
  },
  {
    role: "Computer Science Teaching Assistant",
    org: "Brooklyn College",
    location: "Brooklyn, NY",
    period: "Aug 2024 – May 2025",
    bullets: [
      "Supported **60+ undergraduates across two Java courses** by supplementing faculty instruction with hands-on lab assistance, improving student performance and course grades.",
      "Led in-person and virtual study sessions, live coding and guiding students through Java programming problems. Remained available outside class and earned **99% positive end-of-semester evaluations**.",
      "Advised students on **responsible LLM usage**, emphasizing critical evaluation of AI output so it remains a tool rather than a crutch. Encouraged building fundamentals before leaning on AI tools.",
    ],
  },
  {
    role: "Peer Mentor",
    org: "Brooklyn College",
    location: "Brooklyn, NY",
    period: "Aug 2024 – May 2025",
    bullets: [
      "Mentored a cohort of STEM students, focusing on their academic success and personal well-being, as part of a **CUNY initiative to raise graduation rates**. Offered steady support through nightly online conversations and in-person sessions.",
    ],
  },
  {
    role: "Software Engineering Intern",
    org: "Barclays",
    location: "Whippany, NJ",
    period: "Jan 2023",
    bullets: [
      "Developed a **JavaScript static analysis algorithm** alongside an agile team of four interns. Integrated it into Barclays’ proprietary code editor, where it used regular expressions to detect erroneous function calls.",
      "Reduced development time by **automating the syntax validation step** of the debugging process, freeing the team to focus on higher-priority work.",
      "Shipped the enhancement within a **one-month deadline** despite delayed equipment and onboarding. Learned the required tools independently, assisted teammates, and communicated progress in daily standups.",
      "Presented the project’s purpose, scope, implementation, and potential use cases to **an audience of Barclays developers** at the internship’s conclusion.",
    ],
  },
] as const satisfies readonly Experience[];

export const skills = [
  { label: "Languages", items: ["Python", "Java", "JavaScript", "TypeScript", "C", "C++", "SQL"] },
  { label: "AI-Assisted Development", items: ["Claude Code", "OpenAI Codex"] },
  { label: "Libraries & Frameworks", items: ["React", "Tailwind CSS", "Vite", "Vitest", "pandas", "NumPy", "Flask", "Jinja", "discord.py", "Pytest", "unittest"] },
  { label: "Tools", items: ["Git", "Docker", "SQLite", "MongoDB", "Render", "Vercel", "REST APIs", "Microsoft Office", "Google Suite"] },
] as const;

/** The subject picks the color, the same one the course map uses. */
export const courses = [
  { name: "Data Structures", subject: "cisc" },
  { name: "Calculus", subject: "math" },
  { name: "Operating Systems", subject: "cisc" },
  { name: "Databases", subject: "cisc" },
  { name: "Theoretical Computer Science", subject: "cisc" },
] as const satisfies readonly { name: string; subject: "cisc" | "math" | "other" }[];

export const activities = ["Black & Latino Male Initiative", "Computer Science Club"] as const;

export const email = "shawnevans328@gmail.com";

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

/** The menu, in page order. Each label is also the section's heading, except in Projects and Contact, which write their own. */
export const navSections = [
  { id: "education",  label: "Education" },
  { id: "projects",   label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "skills",     label: "Skills" },
  { id: "contact",    label: "Contact" },
] as const;

export type SectionId = (typeof navSections)[number]["id"];
