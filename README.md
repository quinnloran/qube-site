# QUBE website (static site)

This is the QUBE website: Home, Shop QUBE, Science (Research), the Blog and 15 blog posts.
QUBE is a daily performance and recovery powder. Tagline: "More than hydration."

It is plain HTML, CSS and JavaScript. There is **no build step**, no framework and no server code.
Whatever is in this folder is exactly what visitors see.

Production domain: https://qubehydration.com

## Folder structure

```
index.html              Home page                      ->  /
product/index.html      Shop QUBE                      ->  /product/
research/index.html     Science and studies            ->  /research/
blog/index.html         Blog list (all posts)          ->  /blog/
blog/<slug>/index.html  One folder per blog post       ->  /blog/<slug>/
blog/_template/         Starter file for a new post (not public, noindex)
blog/feed.xml           RSS feed of the blog
assets/                 Images (.webp), favicon.svg, og-image.jpg (share image)
                        site.css and footer.css are kept for old links only
styles.css              All styling
app.js                  Menus, tabs, product options, bag, animations, signup form
404.html                "Page not found" page (Netlify shows it automatically)
thanks.html             Signup confirmation page (noindex)
robots.txt              Tells search engines and AI crawlers they may crawl the site
sitemap.xml             List of every public page for Google and Bing
llms.txt                Short site summary for AI assistants
favicon.svg             Site icon at the root (older links point here)
netlify.toml            Netlify settings: no build, publish ".", headers, redirects
CLAUDE.md               Rules for Claude (or any AI assistant) editing this site
```

Pages live in folders so the addresses stay the same as the current qubehydration.com site
(`/research/`, `/blog/`, `/blog/<slug>/`). Please keep it that way.

## Deploy: GitHub to Netlify

The site lives in the `quinnloran/qube-site` GitHub repository, default branch `main`. The existing Netlify project `qube-site` publishes `main` to https://qubehydration.com.

1. Put the **contents** of this folder at the top level of the repository on a separate branch. `index.html`, `netlify.toml` and `assets/` must be at the repo root, not inside a subfolder.
2. Keep the existing Netlify connection, build settings and custom domain:
   - Production branch: **main**
   - Build command: **leave empty**
   - Publish directory: **.** (a single dot)
   - Base directory: leave empty
3. Open a pull request and check its Netlify Deploy Preview: Home, Shop QUBE, Science, Blog, one blog post and `/thanks.html`. Confirm Netlify detects the `founding-roster` form, and confirm `/README.md` and `/CLAUDE.md` return 404.
4. Merge into `main` only after Quinn approves. Netlify then publishes it automatically.

New sites can be created the same way by importing the repository into Netlify, but the existing project already has the domain and the form submissions.

After deployment, merge other changes through pull requests as well.

## SEO notes

- Every page has a unique title and description, a canonical URL, Open Graph and Twitter tags, and JSON-LD structured data.
- All page content is written in the HTML itself, so search engines and AI assistants can read it without running JavaScript.
- If you change the domain, update the full `https://qubehydration.com` URLs in every page head, `sitemap.xml`, `robots.txt`, `llms.txt` and `blog/feed.xml`.

## Before launch checklist

- Remove or replace the dark "Design prototype for review" banner at the top of every page when the store is real.
- Add final prices (the prices shown are example prototype prices).
- Confirm in a Netlify Deploy Preview that the existing `founding-roster` Netlify form is detected. It is already connected in the HTML.
- Connect the bag checkout button to a real checkout.

## Daily blog workflow (draft pull requests)

The daily Claude routine keeps doing what it did before: create one branch from the latest `main`, named `blog/YYYY-MM-DD-<slug>`, and open one **draft pull request** into `main` of `quinnloran/qube-site`. Do not merge it or commit directly to `main`. Quinn reviews the Netlify Deploy Preview and decides when to publish.

Every daily draft PR still changes these five places:

1. Adds `blog/<slug>/index.html`.
2. Modifies `blog/index.html`.
3. Modifies `blog/feed.xml`.
4. Modifies `sitemap.xml`.
5. Adds a contextual link to the new post from one related existing post.

Also add the post to `llms.txt`, which now lists published posts. Keep all of these file paths. Read the current files on `main` before each run; if an older saved instruction conflicts with this guide, follow this guide and use the template in the current repo.

Before choosing a topic, check every published folder under `blog/` and the open draft PRs so the topic and slug are unique.

### 1. Create the post from the template

1. Choose a lowercase slug with hyphens and no date, for example `creatine-for-wrestlers`. The date appears only in the branch name, for example `blog/2026-12-29-creatine-for-wrestlers`.
2. Copy `blog/_template/index.html` to `blog/<slug>/index.html`:

   ```sh
   mkdir -p blog/creatine-for-wrestlers
   cp blog/_template/index.html blog/creatine-for-wrestlers/index.html
   ```

3. Replace every placeholder: `POST TITLE GOES HERE`, the whole `META DESCRIPTION GOES HERE...` sentence, `POST-SLUG`, `CATEGORY`, `YYYY-MM-DD`, `Month D, YYYY`, and every `DOI-HERE`. Also replace all sample article text, FAQ entries and sources. Include the title, description and URL everywhere they repeat in `<head>` and JSON-LD.
4. Replace the template's `<meta name="robots" content="noindex, nofollow">` with `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">`, and remove the template instruction comment at the top. The draft PR itself keeps the post unpublished until Quinn merges it. Do not leave `noindex` on a post that will be merged.
5. Keep the template's header, navigation, footer and cart markup. The post uses `../../styles.css?v=7` and `../../app.js?v=7`. Copy the exact asset URLs currently used by the template. Do not link to the old `/assets/site.css` or `/assets/footer.css`; those files remain only for compatibility with older references.

### New post layout

From top to bottom, `blog/_template/index.html` contains:

- `section.article-hero`: breadcrumb (`../` back to the blog), the single `<h1>`, a short `p.article-lead`, and `div.article-meta` with reading time, `<time datetime="YYYY-MM-DD">Month D, YYYY</time>`, and By Quinn, Founder of QUBE. Do not put a category chip or a cover image in the post header. Keep the category in the breadcrumb and in `data-cat` on cards.
- `article.article-surface > div.article-body`:
  - `div.takeaways`: Key takeaways.
  - `details.toc`: "In this post", with links matching the `id` of each H2, followed by `#faq` and `#sources`.
  - Opening paragraph, then H2 sections. Put a short `p.answer` directly under each main question heading.
  - `section.faq#faq`: questions as H3 and answers as paragraphs.
  - `<h2 id="sources">Sources</h2>` and `ol.sources-list`: numbered sources with `id="ref-1"`, `id="ref-2"`, and so on. Cite them inline with `<sup class="cite"><a href="#ref-1">[1]</a></sup>`.
  - `div.author-card`, `div.article-cta`, and `p.article-disclaimer`: keep these from the template.
- `section.related-section`: fill its `div.grid.grid-3` with three related existing posts.

For related cards, copy three complete `<article class="card post" data-cat="...">` elements from the related section of an existing post such as `blog/creatine-loading/index.html`. Their links go to a sibling post, for example `../when-to-take-creatine/`. Update the link, title, summary and date together. Related cards are text only: title, then summary, then date and read time. Do not add a cover, photo, or category chip. Keep `data-cat` so the category-colored top border stays correct.

For tables, wrap the table in `<div class="table-wrap">` and use `<table class="data">`, with a `<caption>`, `<thead>` and `<tbody>`.

Write internal links as relative links. From `blog/<slug>/index.html`:

- Home: `../../`
- Founding Roster: `../../#roster` (previously `/#list`)
- Homepage formula and pillars: `../../#formula`. The old homepage anchors `#formula`, `#pillars`, `#daily`, `#ritual`, `#pack`, `#list` and `#top` still lead to the closest matching section.
- Product: `../../product/`, formula details: `../../product/#formula`
- Research: `../../research/`
- Another post: `../other-slug/`

Categories: use one of these four. This replaces the old category list.

| New category | `data-cat` in blog cards | Old categories that usually map here |
| --- | --- | --- |
| Performance | `performance` | Performance, and Ingredients posts mainly about performance |
| Recovery | `recovery` | Recovery, and Ingredients posts mainly about recovery |
| Hydration | `hydration` | Hydration, and Ingredients posts mainly about hydration |
| Founder Notes | `founder` | Athlete life, label reading, personal posts |

### 2. Update `blog/index.html`

Copy a complete `<article class="card post" data-cat="performance">` card with the matching category and insert it **at the top of** the main `<div class="grid grid-3">`, directly below the category filter buttons. Change its link to `./<slug>/`, and set `data-cat`, title, summary, date and reading time. Blog cards have no cover block, no photo and no category chip. Each card starts with its title, then the summary, then the date and read time. Keep `data-cat` so the subtle category-colored top border stays correct.

Example:

```html
<article class="card post" data-cat="performance">
  <div class="body"><h3><a href="./creatine-for-wrestlers/">Creatine for wrestlers: what research shows</a></h3><p>A short summary of the post.</p><p class="meta">Dec 29, 2026 · 5 minute read · By Quinn</p></div>
</article>
```

- Leave the curated `article.featured` as it is unless Quinn asks to feature a different post. The featured post is a full-width navy text card with no image and a Read article button. The new daily post is the first card in the grid.
- Every post needs a table of contents (`details.toc`) whose links match the H2 ids, then FAQ and Sources.
- Increase the count in `<button ... data-filter="all" ...>All (16)</button>` (16 published posts now, including the featured one). The count is every published post, including the featured one.
- Add one entry to the `blogPost` array of the `Blog` object in the page's JSON-LD:
  `{"@type": "BlogPosting", "headline": "Creatine for wrestlers: what research shows", "url": "https://qubehydration.com/blog/creatine-for-wrestlers/"}`

### 3. Update `blog/feed.xml`

Insert a new `<item>` as the **first item** inside `<channel>`, directly after `<language>en-us</language>`. Keep the existing RSS 2.0 structure:

```xml
    <item>
      <title>Creatine for wrestlers: what research shows</title>
      <link>https://qubehydration.com/blog/creatine-for-wrestlers/</link>
      <guid>https://qubehydration.com/blog/creatine-for-wrestlers/</guid>
      <pubDate>Tue, 29 Dec 2026 12:00:00 -0500</pubDate>
      <description>Creatine for wrestlers: what two 2025 systematic reviews found on strength, power, body mass and safety, and what it means for your weigh-in.</description>
    </item>
```

The title matches the post's H1, and the description matches its meta description. Never change an existing post's `<guid>`, because RSS readers use it to identify the post. Use RFC 822 dates at noon America/New_York time: `-0400` during US daylight saving time and `-0500` otherwise. Escape `&` as `&amp;` and `<` as `&lt;` in XML text.

### 4. Update `sitemap.xml`

Append the new post as one line at the end of `<urlset>`, just before `</urlset>`, and update the `<lastmod>` of the existing `https://qubehydration.com/blog/` entry:

```xml
  <url><loc>https://qubehydration.com/blog/creatine-for-wrestlers/</loc><lastmod>2026-12-29</lastmod></url>
```

Never list `/blog/_template/`, `404.html` or `thanks.html`.

### 5. Link from a related post

In one closely related existing post, add a natural sentence linking to the new post, inside that post's `div.article-body`. For example, in `blog/creatine-loading/index.html`:

```html
Wrestler? See <a href="../creatine-for-wrestlers/">creatine for wrestlers: what research shows</a>.
```

Only add the link. Keep the rest of that post as it is. Set its `dateModified` in JSON-LD and its `article:modified_time` to the edit date, and update that post's `<lastmod>` in `sitemap.xml`. Do the same whenever you edit an existing post.

### 6. Update `llms.txt`

Add a line at the top of the **Blog posts** list:

```markdown
- [Creatine for wrestlers: what research shows](https://qubehydration.com/blog/creatine-for-wrestlers/): One or two sentences describing the post.
```

### 7. Open the draft PR

Keep the usual PR description: topic and keywords, why the topic fits, related links, sources opened and verified, claims left out, questions for Quinn to confirm, QA results, and the Netlify Deploy Preview URL. Mark the PR as a draft.

## Carrying an existing open draft post into the new layout

Draft PRs created before the redesign still contain the old page markup. Expect merge conflicts in `blog/index.html`, `blog/feed.xml`, `sitemap.xml` and the related post. **Do not merge an old draft as it is, and do not resolve conflicts by taking the old whole file.** Convert each draft separately, only after the redesign is on `main`.

Example: PR #75, branch `blog/2026-12-29-creatine-for-wrestlers`, post `blog/creatine-for-wrestlers/index.html`.

1. Save a copy of the old draft post and its PR description outside the working tree. Note the old index card, feed entry, sitemap entry, and the sentence added to the related post. The "Files changed" view of the PR shows all of these.

   ```sh
   git fetch origin
   mkdir -p /tmp/qube-draft
   git show origin/blog/2026-12-29-creatine-for-wrestlers:blog/creatine-for-wrestlers/index.html > /tmp/qube-draft/post.html
   ```

2. Start from the latest `main` that contains the redesign. You can use a new branch, for example `blog/2026-12-29-creatine-for-wrestlers-redesign`:

   ```sh
   git switch -c blog/2026-12-29-creatine-for-wrestlers-redesign origin/main
   ```

   Alternatively, merge `origin/main` into the existing draft branch and take the redesigned version of every shared file, then reapply only the new post's entries. Avoid force-pushing.

3. Copy the current `blog/_template/index.html` to `blog/<slug>/index.html` with the **same slug**, so the public URL does not change.
4. Transfer the content using this mapping:

   | Old draft post | New template |
   | --- | --- |
   | `<title>`, meta description, canonical, article dates | Matching head tags and JSON-LD |
   | `<h1>` | `section.article-hero` `<h1>` |
   | First one or two sentences of the topic | `p.article-lead` (the meta description also works) |
   | `.byline`, `.postmeta`, breadcrumb category | `.article-meta` and breadcrumb, using a category from the table above |
   | `.takeaways` | `.takeaways` |
   | Intro, H2 sections, `p.answer`, lists and citations | `div.article-body`, preserving the H2 `id` values and citation order |
   | `div.tablewrap > table.sum` | `div.table-wrap > table.data` |
   | `section.faq#faq` | `section.faq#faq`, plus matching FAQPage JSON-LD |
   | Sources list under `h2#sources` | `ol.sources-list` under `h2#sources`, keeping `ref-1`, `ref-2`, etc. |
   | `.author`, `.cta`, `.disclaimer` | Use the template's `.author-card`, `.article-cta` and `.article-disclaimer` |

5. Build the table of contents from the transferred H2 headings. Rewrite internal links as relative links using the list above. Remove old inline styles, old stylesheets, old inline SVG logos and the old header and footer.
6. Copy dates from the old draft. If Quinn publishes it on a later day and wants that day shown, update the visible date, both article meta dates, JSON-LD, index card, feed and sitemap together. Set the robots tag to indexable and fill in three related cards.
7. Redo steps 2 through 6 of the daily workflow on the **current** shared files. You can copy the old feed `<item>` as it is (keep its guid), and the old sitemap `<url>` line. Do not copy the old `a.card` or `a.featured` markup into the blog index.
8. If the old draft had no FAQ, remove the template's FAQ section, its table-of-contents entry and the FAQPage object from JSON-LD. For sources without a DOI, keep the original verified link, such as PubMed.
9. Run the checks below and open a new draft PR that links back to the old one, with its original research notes and questions for Quinn. Leave the old PR open until Quinn decides to close it.
10. Never list unpublished drafts in the shared files except as part of that draft's own PR.

## Check before finishing

From the repo root:

```sh
python3 -m http.server 8080
```

Open http://localhost:8080/ and click through Home, Shop QUBE, Science, Blog and the new post. Check widths 320, 390, 768, 1024 and 1440 pixels for horizontal overflow. There must be no broken internal links or anchors, no missing images, and no browser console errors.

Also confirm:

- All JSON-LD parses, and both `sitemap.xml` and `blog/feed.xml` parse as XML:
  ```sh
  python3 -c "import xml.dom.minidom as x; [x.parse(p) for p in ['sitemap.xml','blog/feed.xml']]"
  ```
- The post appears exactly once in each of `blog/index.html`, its JSON-LD, `sitemap.xml`, `llms.txt` and `blog/feed.xml`.
- JSON-LD `datePublished` matches the visible published date, and each FAQ in JSON-LD matches the visible FAQ.
- No placeholder text remains.
- No em dashes or en dashes in new copy.
- The PR does not change the Founding Roster form, `netlify.toml`, prices or the prototype banner.

Do not submit test signups on the live site. Use a mocked network response locally to test the form.

## Founding Roster form

The form is on the home page at `/#roster`. It is a static Netlify form named `founding-roster`, with `data-netlify="true"`, `netlify-honeypot="bot-field"` and `action="/thanks.html"`. Its fields are hidden `form-name`, `name`, `email`, `sport` and the hidden honeypot `bot-field`. `app.js` sends these as a URL-encoded POST to `/` and shows success only after a 2xx response. Without JavaScript, the browser posts normally and Netlify shows `thanks.html`.

Keep the form in the static HTML so Netlify detects it during deployment. Do not rename the form or its fields; submissions continue to arrive in the same Netlify Forms list. `thanks.html` is noindex and is not in the sitemap. If another page needs the form, copy the entire form, give its inputs and labels unique IDs, and keep all names and attributes.
