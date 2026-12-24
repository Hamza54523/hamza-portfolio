# Portfolio Studio — Malik Hamza Shahid

A static React + TypeScript + Vite portfolio and visual editor based on the original `hamza-portfolio` repository. The two original files, `Hamza.jpg` and `Malik_Hamza_Shahid_CV.pdf`, are unchanged and copied into `public/assets/` for deployment. The original HTML remains in Git history. The new public site uses the same real personal information, projects and recorded certificates, while omitting the unconfirmed semester, GPA, and Python skill claim. The original PDF may contain those older details; replace it from the editor when you have an updated CV.

## Getting started

Install Node.js 22 LTS (22.12 or newer), Git, and VS Code. Unzip the source into your existing repository or check out the visual builder branch.

```powershell
npm ci
npm run dev
```

Open:

- Public portfolio: http://127.0.0.1:5173/
- Admin / visual builder: http://127.0.0.1:5173/admin

If Vite chooses another port, use the port printed in the terminal. To preview on another device on your private network, use `npm run dev -- --host 0.0.0.0` and the computer's local IP address. Stop the development server with Ctrl+C.

## Use Portfolio Studio

1. Select a page from Pages or the Layers page picker. Use the Components tab to insert sections.
2. Click a section, heading, photo, or project card in the canvas. The inspector shows its content. Edit text, links, photos and PDFs. The Design tab exposes styling controls for that section.
3. Drag layer handles to reorder sections, or use accessible up/down buttons. Section duplication, removal, renaming and hiding are in the inspector. Selected layers reveal editable child items.
4. Switch Desktop, Tablet, and Mobile, then Design. Desktop values are the base styles; tablet and mobile overrides are independent. Clear an override to inherit the base style.
5. Choose a preset or customize global styles. In the media library, upload and preview PNG/JPG/WebP/GIF/PDF files, rename them, and remove unused entries. Each upload is limited to 6 MB; the active library is limited to 30 MB. Asset bytes are kept in IndexedDB, not JSON history. Deleting an asset removes its library entry; blob data is retained for undo and earlier saved checkpoints.
6. Undo / redo with toolbar or Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y. Draft metadata automatically saves to LocalStorage. Save (Ctrl+S) creates a checkpoint. Settings exposes up to 12 checkpoints. Unsuccessful saves show an error; export a backup before clearing browser data.
7. Preview switches to a draft-only canvas without editing outlines. Open public site in Settings shows actual published content.
8. Export JSON backup in Settings to include content and all referenced media. Import that JSON to restore. A backup contains private information you have put into the draft: keep it private. Import validates schema, file signatures, sizes, URL schemes and asset references. No arbitrary HTML or scripts are accepted.

## Publish on GitHub Pages

**Save / Preview are local-only. Publish generates a downloadable ZIP, not a deployment.** The public site uses `public/content.json` and never reads draft storage. Anyone opening /admin can edit their own browser's copy; it is not an authenticated private area. Only repository write access can deploy changes publicly.

The first time, merge the visual-builder code into your repo's `main` branch. In GitHub, choose **Settings → Pages → Build and deployment → Source → GitHub Actions**. The included workflow uses configure-pages to derive the repository base path, builds and deploys dist/. The public route is the site root; the builder is the same root plus /admin/. On repository-based GitHub Pages that is normally `https://hamza54523.github.io/hamza-portfolio/` and `https://hamza54523.github.io/hamza-portfolio/admin/`. These are expected URLs, not a claim that the deployment has run.

For each subsequent update:

1. Open /admin/ and finish editing. Click **Publish → Confirm**. Download `portfolio-publication.zip`.
2. Extract it into your repository root, merging the `public/` directory. Do not remove the original profile or CV files. The package has `public/content.json` and all existing and uploaded assets under `public/assets/`.
3. Build and test:

```powershell
npm run build
npm run preview
```

4. Commit and push actual content:

```powershell
git add public/content.json public/assets
git commit -m "Publish portfolio content"
git push origin main
```

5. In GitHub Actions, wait for Build and deploy portfolio to finish, then verify the live public URL in another browser. If the page is still old, check Actions, Pages source and your cache. The workflow only deploys on main; a feature branch needs review/merge or a manual workflow run.

For a local build with GitHub Pages-style subpath:

```powershell
$env:VITE_BASE_PATH="/hamza-portfolio/"
npm run build
Remove-Item Env:VITE_BASE_PATH
```

`scripts/routes.mjs` generates static entry points for /admin/ and each visible non-home page; Vite base URLs allow repo-subdirectory hosting. If a new page or slug is added, build again before deployment.

## Test

```powershell
npx playwright install chromium
npm run build
npm test
```

If using an already-installed Chromium, optionally set `CHROMIUM_PATH` to its executable. Browser tests cover editing, persistence, image upload/validation, project and page CRUD, theme, backup import/export, publication ZIP, and mobile. See TEST_REPORT.md for the observed results. The tests exercise the default content and use isolated browser contexts; they do not mutate production content.

## Architecture

```
src/
  main.tsx          route bootstrap and public/draft separation
  model.ts          validated site, section, item, theme and asset schema
  registry.ts       content and item field definitions per component
  Renderer.tsx      shared public/draft portfolio renderer
  Editor.tsx        visual editor, inspector, pages/layers, history and controls
  assets.tsx        resolve static and IndexedDB media
  storage.ts        draft/checkpoint storage, validation, backup, publication ZIP
  styles.css        original design system, component and editor styling
public/
  content.json         deployed site source of truth
  default-content.json reset baseline; keep source-controlled
  assets/             originals and published media
scripts/routes.mjs    static route entry points
tests/editor.spec.ts  browser end-to-end coverage
.github/workflows/    checks and GitHub Pages publishing
```

## Limitations and security

- No privileged client API tokens and no fake authentication. GitHub repository authorization is required to deploy. This is a static personal website editor, not a multi-user CMS; browser drafts are specific to the origin and browser. Use regular backups.
- The contact form opens the visitor's email app (mailto). This replaces the old external EmailJS setup and does not claim delivery of an email. A backend/email service would be needed for server-side delivery.
- Layout uses reusable section-level controls, supported component fields and independent responsive overrides; it is not a freeform pixel-absolute canvas or arbitrary HTML editor.
- Uploaded files remain local to the browser until exported and deployed. Deleting a file from the library does not guarantee physical deletion of historic media; browser data clearing removes drafts, checkpoints and local media. Export backups first.
- The original CV may have stale facts; content changes cannot rewrite that original PDF. Upload a new CV when ready.
