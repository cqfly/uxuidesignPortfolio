# jiuxuidesign.com

Ji Li's portfolio as a static site: plain HTML, CSS and JavaScript, with no build step and no Webflow dependency.

## Files

| Path | What it is |
|---|---|
| `index.html` | Home page |
| `epsilla-ai-cloud-uxui-redesign.html`, `epsilla.html`, `word-repo.html`, `fire-wallet.html` | Case studies |
| `css/style.css` | Layout and styling |
| `css/motion.css` | Hover effects and small fixes |
| `js/site.js` | 3D scenes, menu, sliders, scroll and text animations |
| `images/`, `fonts/`, `scenes/` | Images (WebP), Inter, Spline and Lottie files |
| `vendor/` | GSAP, SplitType, Lottie and the Spline runtime |

## Preview on your computer

Opening `index.html` by double-clicking shows the pages without the 3D scenes. To see everything, run this in the project folder and open http://localhost:8000:

    python3 -m http.server 8000

## Publish with GitHub Pages

1. In the repository, open **Settings > Pages**. Choose **Deploy from a branch**, then `main` and `/ (root)`.
2. Check the site at the `github.io` address GitHub shows.
3. Under **Custom domain**, enter `www.jiuxuidesign.com`.
4. Where the domain's DNS is managed, point the `www` CNAME record to `<your-username>.github.io`. For the bare domain, use the A records listed in [GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
5. Turn on **Enforce HTTPS** when it becomes available.
6. Cancel the Webflow site plan only after the domain shows the new site.

Existing links such as `/epsilla` and `/word-repo` keep working, because GitHub Pages serves `epsilla.html` at `/epsilla`.
