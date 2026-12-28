# Malik Hamza Shahid | Portfolio

A refreshed blue-and-white single-page portfolio with a straightforward content manager. The design keeps the original circular portrait, serif name treatment and direct section navigation. CV and profile image are the original files.

## Local development (Windows / VS Code)

Use Node.js 22 LTS or a compatible newer LTS release. Check your terminal first:

    node --version
    npm.cmd --version
    npm.cmd ci
    npm.cmd run dev

Open the exact localhost URL printed by Vite:
- Portfolio: http://127.0.0.1:5173/
- Dashboard: http://127.0.0.1:5173/admin/

If you already have the repository cloned, create a new branch, extract the delivered source ZIP into the repository root (allow replacing matching files), then install dependencies. Do not copy a ZIP over your .git directory. This ZIP contains no .git folder or dependency cache.

## New dashboard

- **Overview:** project, certificate and skills counts; quick navigation.
- **Profile & about:** change your portfolio title, introduction, photograph and background.
- **Education, Skills, Projects, Certificates, Resume / CV, Contact:** edit through simple forms. Expand an entry to edit its fields, add, reorder or remove entries. Projects support a cover screenshot and additional screenshots.
- **Appearance:** coordinated themes, colors and body font.
- **Settings:** reorder, add, hide or remove sections; export/import backups; restore published content or defaults; optional advanced visual layout editor.
- **Preview:** review your draft at desktop, tablet and phone sizes.
- **Save draft:** save validated content on the current browser. Save before closing the tab.
- **Export for GitHub:** create a ZIP of publishable content and assets; this is not a live deployment button.

If a previous browser draft exists, it will not be erased. Export a backup from Settings, then select Use published content and Save draft if you prefer the redesigned content over your older local draft.

The dashboard does not have private account login or a server. Anyone visiting the admin route can edit their own browser's local copy, but only someone with repository write permission can deploy. No GitHub token or sensitive credential belongs in browser code. The public site is isolated from browser drafts.

## Publish the initial redesign to GitHub Pages

1. In your existing cloned repository on your PC, create a branch before replacing files:

       git status
       git switch -c redesign/classic-blue

   Extract the source ZIP into the repository root. Inspect the changes and run:

       npm.cmd ci
       npm.cmd run build
       npx.cmd playwright install chromium
       npm.cmd test
       git status

2. Commit and push the feature branch:

       git add .
       git commit -m "Modernize portfolio and simplify admin dashboard"
       git push -u origin redesign/classic-blue

3. Open a pull request and review the new design. Merge to main when satisfied. In [Settings → Pages](https://github.com/Hamza54523/hamza-portfolio/settings/pages), choose **GitHub Actions** (not Deploy from a branch). The included .github/workflows/pages.yml uses the correct GitHub Pages base path and deploys the compiled dist directory. If necessary, run Build and deploy portfolio manually from the Actions tab. Do not upload raw Vite source as the Pages root.

4. After deployment succeeds, check both routes in a private browser window:
   - https://hamza54523.github.io/hamza-portfolio/
   - https://hamza54523.github.io/hamza-portfolio/admin/

The original design is recoverable via commit 3957181. No remote branch was changed when creating this package.

## Publish future content changes

In the dashboard, make edits, save and preview. Export for GitHub, then extract the publication ZIP into the existing project root, merging its public folder. This export does not include code changes.

    npm.cmd run build
    git add public/content.json public/assets/
    git commit -m "Update portfolio content"
    git push

When the update reaches main, GitHub Actions publishes it. Check the live site; GitHub Pages may take a few minutes to update. Media already used by default content should remain in the repo so the default-content validation succeeds.

## Project evidence

See [PROJECT_AUDIT.md](PROJECT_AUDIT.md) for reviewed repositories and runtime checks. CivSync screenshots use an isolated local demo and synthetic accounts, not production data; Student Management screenshots use demo records. Other projects are labeled source-reviewed if a runnable environment was unavailable. The original CV was kept intact and may need an update.

## Verify the GitHub Pages subpath locally

    $env:VITE_BASE_PATH = "/hamza-portfolio/"
    npm.cmd run build
    Remove-Item Env:VITE_BASE_PATH
    npm.cmd run preview

Open the /hamza-portfolio/ path and /hamza-portfolio/admin/. The build creates route entries and a 404 fallback; former About, Projects and Contact paths map to sections on the home page.

## Technical details

React 19, TypeScript, Vite, Zod, JSZip and Lucide icons. Content is stored in public/content.json and validated. Draft metadata stays in localStorage; uploaded media stays in IndexedDB. JSON backups include media. Image and PDF uploads are validated, with a 6 MB per-file limit and 30 MB total active media limit. There is no arbitrary HTML or script editing. The public contact form opens an email application; it does not automatically send email.

Playwright tests cover public navigation, admin editing/preview/persistence/isolation, image upload/gallery, ZIP and backup, URL validation, responsive navigation and the optional advanced editor.

## Signal Studio preview
This revision introduces a unique animated visual theme, dark/light toggle, and an optional portfolio assistant. The Projects section is hidden by default but its contents remain editable in the admin dashboard. Hidden sections are not private storage. The default guide answers from visible portfolio content; a browser-native language model can optionally be enabled where supported. It requires a compatible device/browser and may require a large model download. No API key is exposed or required. See DESIGN_NOTES.md for content suggestions, AI limitations and privacy details.
