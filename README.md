# Noctryx | P Venkata Srinivas

[Visit noctryx.me](https://noctryx.me) · [View my resume](public/P_Venkata_Srinivas_Resume.pdf) · [LinkedIn](https://www.linkedin.com/in/venky1814/)

My portfolio takes the form of an RPG character sheet. Pick a class to change which skills and projects appear first, then open a quest to see what I built, the decisions I made, and where to find the code.

## Two ways to explore

[Adventure Mode](https://noctryx.me) opens with the original skippable boot sequence. Direct section links and reduced-motion preferences skip it. The boot screen, navigation bar and footer link to Recruiter Mode. [Recruiter Mode](https://noctryx.me/?mode=recruiter) opens directly to my résumé, experience and project case studies without game effects. Both modes share the same project data, skill filters and contact form.

## Quest log

| Project | What it does |
| --- | --- |
| [CivicPulse AI](https://github.com/Noctryx/civicpulse-ai) | Helps municipal teams map and prioritize incidents reported by residents. |
| [VenkyOS](https://github.com/Noctryx/venky-os) | Tracks recurring tasks and daily progress across devices. |
| [Engineer360](https://github.com/Noctryx/Engineer360) | Helps engineering students review career readiness alongside signs of burnout. |
| [Weather Forecasting App](https://github.com/Noctryx/Weather-App) | Shows current conditions and forecasts using live weather data. |

## How the portfolio works

- **Classes** change the introduction, featured project, and skill priorities. Start with Generalist for a broad overview.
- **Skills** connect tools and technologies to the projects where I used them.
- **Battle stats** display XP, level progress, and an animated radar chart.

The site uses React 19, Vite 8, Tailwind CSS 4, and Framer Motion. Vercel hosts the production build at [noctryx.me](https://noctryx.me).

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
git clone https://github.com/Noctryx/noctryx-portfolio.git
cd noctryx-portfolio
npm ci
npm run dev
```

Open the local URL printed by Vite. The site runs without environment variables.

### Optional contact form

By default, the contact section offers an email link. To enable Formspree, copy [.env.example](.env.example) to `.env.local`, replace `your-form-id` with your public form ID, and restart Vite.

Alternatively, set `VITE_FORMSPREE_ENDPOINT` to the full form URL. If both settings are present, `VITE_FORMSPREE_FORM_ID` takes precedence.

### Check the production build

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint. |
| `npm run build` | Generate the production site in `dist/`. |
| `npm run preview` | Serve the latest production build locally. |

## Update the portfolio

Edit [projects.js](src/data/projects.js) to add a quest. Omit the `live` field if there is no public demo. To feature the project for a particular class, use its exact title in [classes.js](src/data/classes.js).

[Skills](src/data/skills.js) and [achievements](src/data/achievements.js) have separate data files. The [leveling system](src/utils/levelingSystem.js) calculates XP and derived stats.

## CivicPulse sandbox

[Try the interactive sandbox](https://noctryx.me/civicpulse/). The separate Vite entry in `civicpulse/` uses fictional reports and an illustrative district map. Priority starts at 10, 30 or 50 points based on severity, plus 5 per confirmation. Reloading clears changes. This demo does not contact Firebase, Gemini, Cloud Run or a municipal service.

## Maintaining case studies

Each project’s `study.id` matches its WebP poster and silent MP4 walkthrough in `public/cases/`. CivicPulse AI and Engineer360 use local previews with sample data. VenkyOS uses guest mode. The weather walkthrough shows the hosted interface. Add a `details.live` link only when a project has a working public demo.

Update [profile.js](src/data/profile.js) for experience, education and highlights. The academic year estimate uses June 2025 as the start of enrollment.
