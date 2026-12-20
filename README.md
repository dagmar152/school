# Astro Dino’s

Astro Dino’s is a French revision game for around age 10. The player reads the instructions in Dutch, solves French challenges and collects eight crystals per planet to hatch a dinosaur. The campaign has 24 crystals and three planets. It has no timers. Each question offers a hint and feedback, and missed questions appear in **Oefen opnieuw**.

## Play

Open `index.html` in a recent browser after extracting the whole ZIP. Keep the files together. The separate `astro-dinos.html` download is a single file you can open directly, even offline.

## Publish on GitHub Pages

1. On personal GitHub, create a public repository, for example `astro-dinos`. A public repository works on GitHub Free.
2. Extract this ZIP. Upload the extracted files directly into the repository root, with `index.html` at the same level as this README. Commit to `main`. If your file picker hides `.nojekyll`, the game also works without that file.
3. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select **main** and **/ (root)**, then save.
4. The Pages settings show the published URL when the deployment is ready. It normally looks like `https://YOUR-USERNAME.github.io/astro-dinos/`. Open that link in a private window to check how it looks to someone without an account.

[GitHub’s instructions for publishing from a branch](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Install as a web app

- **iPhone.** Open the published HTTPS link in Safari, choose **Share → Add to Home Screen**, turn on **Open as Web App**, then tap **Add**. [Apple’s iPhone instructions](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)
- **Mac.** Open the published link in Safari, then choose **Share → Add to Dock**. [Apple’s Mac instructions](https://support.apple.com/guide/safari/ibrw9e991864/mac)
- **Any supported browser.** Open the link. No player account or store installation is needed.
- The web app caches the game for offline use after a successful first online load, when the browser supports service workers and permits offline storage. Progress is kept in local browser storage and does not sync. Clearing website data or using a temporary browsing session can erase progress. Pronunciation uses a local French voice when available. Listening questions always have a transcript.
- The app uses no account, analytics, fonts from a CDN, or backend. The scan is not part of the site.

## What the game covers

Handwritten marks were checked visually. The page numbers below are the printed book numbers. The clock reference is PDF page 3. Questions use new examples and drawings based on the checked exercises.

| Mission | Checked material in the scan |
| --- | --- |
| Raptorstation · Contact 5 | Book pp. 5–8, 10–11 and 14. Introductions, age, residence, family, likes, numbers 0–20, double-l pronunciation, personal pronouns, -er verbs and s’appeler. |
| Komeetklok · Contact 6 | Clock reference and checked material in book pp. 15–23. Telling and reading the time, quarter hours, noon and midnight, meal schedule and breakfast dialogue, everyday vocabulary, tu/vous, aller, and the checked sound box. |
| Juraklas · Contact 7 | Book pp. 25–28 and 30–31. Classroom objects, describing locations, le/la/l’/les and un/une/des, -s/-x plurals, c’est/ce sont, and the checked sound box. |

The crossed-out reading passages and exercises are omitted, including the Contact 5 reading, e-mail and crossword, the Contact 6 reading and poem, the Contact 7 reading, and Contact 8. Course pages absent from the scan are outside this edition. The game uses practice variants of the dialogues and exercises rather than the publisher’s original audio.

## Source files

The project is static HTML, CSS and JavaScript. No build step or dependencies are required. The practice bank and study notes are in `questions.js`. The app and campaign logic are in `game.js`. If you change published content, increment the cache version in `sw.js` so returning players receive the update.
