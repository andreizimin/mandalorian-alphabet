# Offline Specs

**LLD**: docs/intent/offline/offline-design.md

Status markers: `[x]` implemented · `[ ]` active gap · `[D]` deferred

---

## Working Offline

- [x] **OFF-001**: After first load, the system SHALL open and display bundled passages with no network.
- [x] **OFF-003**: After first load, the system SHALL run a complete quiz session with no network, including the bundled word pool.
- [x] **OFF-004**: When the app opens or returns to the foreground with a connection, the system SHALL check for a new version, download it in the background and let it take control as soon as it is ready.
- [x] **OFF-009**: When a new version takes control within 10 seconds of the app opening or returning to the foreground, and the learner has not tapped, clicked, scrolled or pressed a key since then, the system SHALL reload once into the new version, keeping the current passage and position.
- [x] **OFF-010**: When a new version takes control at any other time, or on the app's first install, the system SHALL leave the page on screen unchanged and use the new version from the next opening.

## Installing

- [x] **OFF-002**: The system SHALL provide a web app manifest named "Learn Mandalorian" with short name "Mando", each preceded by the stage's name on any stage other than `production` (OFF-008), standalone display and start URL `/`, so it installs to the iOS Home Screen and launches full screen.
- [x] **OFF-005**: The system SHALL provide Home Screen icons showing a Mandalorian glyph: an `apple-touch-icon` of 180 px and manifest icons of 192 and 512 px.

## Hosting

- [x] **OFF-006**: The hosting SHALL publish every file the build produces, serve the service worker, the manifest and `index.html` with `Cache-Control: no-cache`, serve hashed build assets (including the Workbox runtime) with long-term caching, and attach `learn-mandalorian.andreizimin.com` to the `production` stage, `learn-mandalorian-dev.andreizimin.com` to the `dev` stage, and no custom domain to any other stage.
- [x] **OFF-007**: While the app is built for any stage other than `production`, the system SHALL tell search engines not to index it, with a `noindex` meta tag and a `robots.txt` that disallows all crawling.
- [x] **OFF-008**: While the app is built for any stage other than `production`, the system SHALL put the stage's name in capitals, such as "DEV" or "ZZF-203", followed by a space, before "Learn Mandalorian" in the page's title and in the installable app's name and before "Mando" in its short name and its iOS Home Screen name, and SHALL show the stage's name in capitals as a marker before the passage title on the reading screen, visible in full on viewports 375 px and wider.
- [x] **OFF-014**: The hosting SHALL give the address of each stage's site to the pipeline as `url`, and SHALL mark every resource of a stage other than `production` to be deleted when that stage is removed, and those of `production` to be kept.

## Deploy pipeline

- [x] **OFF-011**: When a branch other than `main` is pushed and its typecheck, unit tests, spec check and browser tests pass, the pipeline SHALL deploy it, to a temporary stage named after the ticket if the branch's name begins with a ticket's identifier (lowercase letters, a hyphen and a number, such as `zzf-203`, alone or followed by a hyphen) and to the `dev` stage otherwise, and then run the live-site check against the address of that stage.
- [x] **OFF-012**: When `main` changes and its typecheck, unit tests, spec check and browser tests pass, the pipeline SHALL deploy it to the `production` stage and then run the live-site check against the production address.
- [x] **OFF-015**: When a branch whose name begins with a ticket's identifier (OFF-011) is deleted, the pipeline SHALL remove that ticket's stage and no other, once no push of that ticket is still being tested or deployed, unless another branch of the same ticket exists by then.
- [x] **OFF-013**: The live-site check SHALL fail unless every file of the build is served, the service worker, the manifest and `index.html` are served with `Cache-Control: no-cache`, the stage's names and indexing rules (OFF-007, OFF-008) hold, and the app opens with no network after its first visit.
