# Abubakr | Portfolio

Live site: https://abubakrmuh.github.io/

- `index.html`: home page. Each project has one short card in `#work` with one main picture.
- `work/index.html`: the Work page. Every project in detail, one `<article class="pj" id="...">` each.
- `site.css`: styles both pages share. `work/`: project pictures, styles and script.

To add a project, add its article to `work/index.html`, then a card on the home page that links to `work/#its-id`.

No build step. Pushing to `main` updates the site.

## Testimonials

- `testimonial/`: the form to send to a client, `https://abubakrmuh.github.io/testimonial/?project=st-pauls`.
- `apps-script/Code.gs`: runs in the owner's Google account. Emails each testimonial with Allow and Don't allow buttons, and gives only allowed ones to the site.
- `testimonials.js`: the script's address and the list of projects. Approved testimonials show in `<div class="tms" data-testimonials="project-id" hidden></div>` on the Work page and in the Testimonials section of the home page.
