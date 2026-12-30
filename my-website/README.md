# Portfolio (React + Vite)

## Run it
You need [Node.js](https://nodejs.org) 20.19 or newer.

    npm install
    npm run dev

Open the address it prints. Changes show up as you save.

## Make it yours
- `src/data/site.js`: name, role, intro, resume and photo files, about text, jobs, education, skills, contact form ID, GitHub, LinkedIn
- `src/data/projects.js`: one entry per project. Cards, search, filters, the sidebar and the toolbox update by themselves.
- `src/styles.css`: colors are the variables at the top.
- `index.html`: the browser tab title.

To show a project photo, put it in `public/` and add `image: 'photo.jpg'` to the project.
Optional project fields (`links`, `why`, `how`, `improve`, `details`) are hidden when missing.

## Put it online
    npm run build

Upload the `dist` folder to Netlify, Vercel, GitHub Pages or any web host.
`npm run build:single` makes one self-contained HTML file in `dist-single`.
