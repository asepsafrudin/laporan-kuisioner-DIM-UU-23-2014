# Publish site to GitHub Pages

This document explains how to publish the `site/` folder (contains anonymized data and static viewer) to GitHub Pages for the repository:

https://github.com/asepsafrudin/laporan-kuisioner-DIM-UU-23-2014

Two recommended methods are provided: a **GitHub Actions** automated workflow (recommended) and a manual `gh-pages` branch push.

---

## Option A — GitHub Actions (recommended)
1. Commit the `site/` folder into the repository on `main` branch:

   git add site/ PUBLISH.md scripts/make_public_release.py
   git commit -m "Add public site + publish workflow"
   git push origin main

2. The workflow file `.github/workflows/pages.yml` will run on push and deploy `site/` to GitHub Pages automatically.

3. Wait a few minutes, then visit:
   https://<your-github-username>.github.io/<repo-name>/

4. If your Pages settings are not yet configured: go to Settings → Pages and ensure the deployment source is set to "GitHub Actions" (or leave it default to automatic).

Notes:
- This approach uses the official `upload-pages-artifact` / `deploy-pages` actions and works with a repository using the main branch as source.

---

## Option B — Manual orphan `gh-pages` branch (quick one-time)
Run these commands locally (from the repo root):

```bash
# make sure your working tree is clean
git add site/ PUBLISH.md
git commit -m "Prepare public site"

# create an orphan branch containing only site contents
git checkout --orphan gh-pages
# remove all files from index (we will replace with site/*)
git rm -rf .
cp -r site/* .
# add and commit
git add .
git commit -m "Publish site"
# push (force overwrite remote gh-pages branch)
git push origin gh-pages --force
# return to main
git checkout main
```

After pushing, enable GitHub Pages for branch `gh-pages` (Settings → Pages). The site will be available at `https://<username>.github.io/<repo-name>/`.

---

## Final notes & checklist
- Verify `site/hasil_laporan.json` contains anonymized data (email addresses removed, `Email Hash` present).
- Verify index and static assets are present (`index.html`, `styles.css`, `app.js`).
- Update repo README to mention public dataset and date of publication.

If you want, I can:
- Create the workflow file (I already did),
- Create a commit message and show the `git` commands you should run, or
- (If you provide a GitHub PAT and agree) push the changes for you.

Which do you prefer? (I can prepare exact git commands for you to run locally.)