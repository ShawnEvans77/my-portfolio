# Portfolio

Shawn Evans's portfolio, one page built with React, TypeScript and Vite. The styles are plain CSS.

```
npm install
npm run dev      # http://localhost:5173
npm run build    # checks types, then builds into dist
npm run lint
```

## Where things are

| To change | Edit |
| --- | --- |
| Projects, jobs, courses, skills, links | `src/data.ts` |
| Colors, spacing, fonts, motion | `src/styles/portfolio.css`. The colors are at the top, and the wide and narrow layouts are at the bottom. |
| The course map | `src/components/CourseGraph.tsx` draws it, and `src/courseMap.ts` works out what is linked to what |
| The courses on the map | Run `python scripts/build_course_graph.py <path to Future-Study>`, which writes `src/courseGraph.json` |
| The threads down the page | `src/threads.ts` and the section each stretch belongs to |

Screenshots go in `public/projects`. The page shows them as they are, so save them as WebP at about 1,600px wide.

## The threads

Three threads run from the course map to the email address, and one light follows the reader down them.

`followLight` in `threads.ts` runs the light. Each section gives it two functions: `measure` works out where the section's threads go whenever the layout changes, and `paint` gets the light's position on every frame it moves. `<Threads>` draws a stretch, `moveLight` lights it, and `<Stop>` is a dot that turns on.

| Stretch | Drawn by |
| --- | --- |
| Course map to Brooklyn College, then to the projects heading | `Trunk.tsx` |
| Fan of courses | `Education.tsx` |
| Beside each project | `Projects.tsx` |
| Beside the jobs | `Career.tsx` |
| Across to the skills and down the right side | `Skills.tsx` |
| Around to the email address | `Contact.tsx` |

## Easy to break

- Threads never cross text. Check this after changing a width, a title or a caption.
- The threads and the two-column layout start at 1024px. That number is in `threads.ts` once and in `portfolio.css` twice.
- Sections find each other by class and id. The dev server logs `Threads: nothing on the page matches ...` when a rename breaks that.
- `measure` reads `offsetTop`, so adding `position: relative` to something between a project or the job list and its text moves the stops.
- Anything with `data-reveal` stays hidden until it scrolls into view, and it has to be on the page from the start. If a section goes blank while you are editing, reload the page.
- Anything that animates forever needs `data-pause` on its section and a `[data-away]` rule, so it stops when it is off screen.
- With reduced motion on, everything has to show in its final state with nothing moving.
