# Abubakr | Portfolio

Live site: https://abubakrmuh.github.io/

- `index.html`: home page. Each project has one short card in `#work` with one main picture.
- `work/index.html`: the Work page. Every project in detail, one `<article class="pj" id="...">` each.
- `site.css`: styles both pages share. `work/`: project pictures, styles and script.

To add a project, add its article to `work/index.html`, then a card on the home page that links to `work/#its-id`.

No build step. Pushing to `main` updates the site.
