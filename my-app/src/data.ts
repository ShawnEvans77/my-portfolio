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
  tech: readonly string[];
  /** Prize or recognition, shown next to the title. */
  award?: string;
  /** What the project is and who uses it. */
  summary: string;
  /** Three short paragraphs, one topic each. */
  details: readonly { label: string; text: string }[];
  url: string;
  liveUrl?: string;
  discordUrl?: string;
  downloadUrl?: string;
  year: string;
  tag: string;
  /** Name in the title bar of the screenshot window. */
  windowLabel: string;
  /** Background behind letterboxed screenshots, matched to the app's own UI. */
  frameBg: string;
  shots: readonly Shot[];
};

export const projects = [
  {
    slug: "future-study",
    title: "Future-Study",
    tech: ["Python", "React", "TypeScript", "Snowflake Cortex AI", "Go"],
    award: "Winner, MLH Best Use of Snowflake at Brooklyn Hackday 2026",
    summary: "Future-Study helps Brooklyn College students plan their computer science courses. It maps all 172 courses to their prerequisites, career paths and free learning resources. We built it as a team of three at Brooklyn Hackday 2026.",
    details: [
      { label: "Course data", text: "We wrote Python scrapers that collect course information from the college's website, 19 bulletin PDFs and 91 syllabi. The data goes into 13 Snowflake tables. We then ran Cortex AI over every course to list the skills it teaches and the careers it leads to." },
      { label: "Degree map", text: "Many prerequisite rules mix \"and\" with \"or\", such as \"MATH 1011 or MATH 1006 and 1201\". The app works out what each rule means, so the map can show which courses a student can take next. It also saves each student's credit progress." },
      { label: "Course recommendations", text: "Students can tell a chatbot what they're interested in and get course suggestions. Snowflake's Cortex Search finds matching courses, and an AI model ranks them and explains each pick in one sentence. A Go API sends the results to the React frontend." },
    ],
    url: "https://github.com/kfranklyn7/Future-Study",
    year: "Nov. 2026",
    tag: "Hackathon project",
    windowLabel: "futurestudy",
    frameBg: "#faf8f3",
    shots: [
      { src: "/projects/futurestudy-course-map.webp",        alt: "Future-Study course map home page with the progress card, legend and the start of the CS degree map", caption: "The degree map, with progress and what to take next" },
      { src: "/projects/futurestudy-course-drawer.webp",     alt: "Course map with Data Structures selected, its prerequisite path highlighted and a drawer showing the course's prerequisite rule and career paths", caption: "Opening a course highlights everything that leads to it" },
      { src: "/projects/futurestudy-discover-results.webp",  alt: "Discover chat recommending Computer Graphics, Game Programming and Game Design for a student who wants to build games", caption: "Discover recommends courses from a plain English request" },
      { src: "/projects/futurestudy-graph.webp",             alt: "Prerequisite graph for the Computer Science B.S.", caption: "Prerequisite graph for a whole program" },
      { src: "/projects/futurestudy-course-detail.webp",     alt: "CISC 3130 Data Structures course page with description, prerequisite rule, career paths and free resources", caption: "Course page with career paths and free resources" },
      { src: "/projects/futurestudy-map-dark.webp",          alt: "Future-Study course map in dark mode", caption: "Dark mode" },
    ],
  },
  {
    slug: "timesheet-generator",
    title: "Socks",
    tech: ["Python", "Flask", "React", "TypeScript", "SQLite", "pypdf", "ReportLab", "pywebview", "PyInstaller", "GitHub Actions"],
    summary: "Socks is a Windows app that fills in the timesheet PDF Brooklyn College part-time workers hand in every two weeks. You save your weekly schedule once, and after that a timesheet takes a couple of clicks. It installs without Python or an administrator password, and it also comes with a command line version.",
    details: [
      { label: "Making the PDF", text: "Socks fills in the college's own form with pypdf and ReportLab. The form has no room for two shifts in one day, so the app draws both times diagonally in the same cell. The preview on screen is drawn from the same list of text and lines as the PDF, so the two always match." },
      { label: "Catching mistakes", text: "You only enter the days that were different, and Socks works out the hours, due date and payday. It rejects shifts that overlap or end before they start. It checks the schedule saved in SQLite again before it makes a PDF, so a bad record can't put wrong hours on a timesheet." },
      { label: "Windows releases", text: "The app runs a local Flask server and shows its React pages in its own window. GitHub Actions builds the Windows installer for each new version, and the installed app updates itself to the newest release." },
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
  },
  {
    slug: "discord-bot",
    title: "Marnie",
    tech: ["Python", "discord.py", "Claude API", "PokeAPI", "pandas", "Pillow", "Flask", "React", "TypeScript", "Docker", "Render"],
    summary: "Marnie is a Discord bot that a 15-member server uses every day. It has 26 commands for Pokémon lookups, team building, AI answers, chat stats and a guessing game. It runs in a Docker container on Render, and anyone can add it to a server from its website.",
    details: [
      { label: "Pokémon lookups", text: "The bot checks each name against local CSV files of 1,350 Pokémon, 936 moves, 2,222 items and 373 abilities before it calls PokeAPI. Fuzzy matching corrects typos, and an alias table handles nicknames. For team building, !learn checks whether a Pokémon can know a set of moves, and !ds searches with 17 kinds of filters. Both are Python ports of Pokémon Showdown commands." },
      { label: "AI answers", text: "Five commands use the Claude API to answer in Marnie's own voice. !ask answers questions, !settle reads the last 100 messages to decide who won an argument, and !review scores the chat out of 10. Every command has a cooldown and daily limits for each person and for the whole bot, which keeps the cost to a few dollars a day at most." },
      { label: "Website and live status", text: "The React website has an invite button, a searchable list of every command, and a panel that shows whether Marnie is online. The numbers come from a Flask API that runs on its own thread inside the bot. The panel checks it every 20 seconds, and it can tell when the server is running but Discord is out of reach." },
    ],
    url: "https://github.com/ShawnEvans77/marnie-bot",
    liveUrl: "https://marnie-bot.onrender.com/",
    discordUrl: "https://discord.com/oauth2/authorize?client_id=1455036822014001168&permissions=68608&integration_type=0&scope=bot",
    year: "Dec. 2025 – Dec. 2026",
    tag: "Solo project",
    windowLabel: "marnie bot",
    frameBg: "#1a1a1e",
    shots: [
      { src: "/projects/marnie-website.webp", alt: "Marnie's website with an Add to Discord button and a card showing that the bot is online", caption: "The website, with a live status card", fit: "contain" },
      { src: "/projects/marnie-dex.webp",    alt: "Marnie bot's !dex embed for Morpeko-Full-Belly with flavor text, types, abilities, base-stat bars and type matchups", caption: "!dex gives a full Pokédex entry", fit: "contain" },
      { src: "/projects/marnie-fun.webp",    alt: "Marnie bot's help embed listing fun and server commands like !wtp, !pick, !wc, !top and !muted", caption: "Part of the !help menu", fit: "contain" },
      { src: "/projects/marnie-raichu.webp", alt: "Marnie bot replying to !shiny raichu alola with a shiny Alolan Raichu sprite", caption: "!shiny looks up sprites", fit: "contain" },
      { src: "/projects/marnie-weak.webp",   alt: "Marnie bot listing Abomasnow's weaknesses, resistances and immunities", caption: "!weak lists type matchups", fit: "contain" },
      { src: "/projects/marnie-typo.webp",   alt: "Marnie bot correcting the typo sliiimethrower to Flamethrower", caption: "A typo still finds the right move", fit: "contain" },
    ],
  },
  {
    slug: "maple",
    title: "Maple",
    tech: ["React", "TypeScript", "Vite", "React Router", "KaTeX", "Vercel"],
    summary: "Maple is a study site for CISC 1115, Brooklyn College's intro Java course. It has 66 questions from 6 past finals with worked solutions, and 21 topic notes. I built it because I saw a gap between what students know and what the exams expect.",
    details: [
      { label: "Java in the browser", text: "Students can try Java's printf and String methods right on the site. I rewrote them in TypeScript to match Java 25's rounding and error messages." },
      { label: "Algorithm visualizer", text: "The visualizer steps through binary search, linear search, bubble sort and selection sort on any array a student types in. It highlights the line of Java that is running, and it builds the trace chart students have to write on the exam." },
      { label: "Number tools", text: "The converter shows every step of binary, decimal and hex conversions up to 65,535. There's also a binary calculator that adds and subtracts binary numbers and shows the carries." },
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
      { src: "/projects/maple-visualizer.webp", alt: "Bubble sort visualizer partway through a run, comparing 10 and 7", caption: "Bubble sort, one step at a time" },
      { src: "/projects/maple-converter.webp",  alt: "Number converter turning hexadecimal 2F into decimal 47 in two steps", caption: "Number converter with every step" },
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
      "Developed a JavaScript static analysis algorithm alongside an agile team of four interns. Integrated it into Barclays' proprietary code editor, where it used regular expressions to detect erroneous function calls.",
      "Reduced development time by automating the syntax validation step of the debugging process, freeing the team to focus on higher-priority work.",
      "Shipped the enhancement within a one-month deadline despite delayed equipment and onboarding. Learned the required tools independently, assisted teammates, and communicated progress in daily standups.",
      "Presented the project's purpose, scope, implementation, and potential use cases to an audience of Barclays developers at the internship's conclusion.",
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
  { id: "education",  label: "Education" },
  { id: "projects",   label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "skills",     label: "Skills" },
  { id: "contact",    label: "Contact" },
] as const;
