# Ainexbot — services-first site (Dec 2026)

## New pages
| Page | What it is |
|---|---|
| services.html | Core services (websites & 3D, automation, AI systems, dashboards, apps) + platforms, SEO, ads |
| autopilot.html | AI Ad Autopilot: interactive morning-check demo, approve button, change log, guardrails |
| apps.html | Custom installable apps: app builder (phone preview + price), NCR example, "Install Ainexbot" |
| work.html | 3D laptop/phone showcase (MK Sushi, Coastal Air, Lovesick, North City Roofing), 17 ad funnels, case studies |
| pricing.html | ₱ / $ toggle, one-time builds, monthly plans, extras, payment terms |

Prices live in data.js (PROJECTS, PLANS, EXTRA). Showcase sites in SHOWCASE, funnels in FUNNELS.
New files: studio.js, studio.css, sw.js (makes the site installable), assets/mascot/*.webp (20 mascot poses).

## Copy these from your ainexdev folder ("ainexdev-main 2")
| From ainexdev | To ainexbot |
|---|---|
| videos/mksushi-desktop.mp4, mksushi-phone.mp4, coastal-video.mp4, coastal-phone.mp4, lovesick-video.mp4, lovesick-phone.mp4 | assets/videos/ |
| assets/mk-sushi/ (whole folder) | assets/mk-sushi/ |
| assets/case-studies/ (whole folder) | assets/case-studies/ |
| assets/funnels/ (whole folder, if you have it) | assets/funnels/ |
| images/logos/ (whole folder) | assets/logos/ |
Anything missing is loaded from ainexdev.com automatically, then falls back to a styled card.

# Ainexbot

The AI-powered dashboard for local service businesses, by Joshua Mendoza (ainexdev.com).

## Pages

| File | What it is |
|---|---|
| `index.html` | Home: hero with the live mascot, tool logos, links to the other pages, dashboard preview, case studies, latest guides |
| `features.html` | Animated feature grid, how it works, dashboard preview |
| `why.html` | The 9:41 PM lead race and the 24-hour slider |
| `savings.html` | Savings calculator |
| `pricing.html` | Plans and pricing FAQ |
| `work.html` | Case studies |
| `blog.html` + `blog/*.html` | Blog index with filter and search, and 6 guides |
| `login.html`, `signup.html` | Log in and 2-step sign up |
| `app.html` | The dashboard app (needs login or "Explore the demo") |

Every page shows a short branded loading screen on load and when you click to another page (`transition.js`). On phones the menu becomes a hamburger.

## SEO and GEO (AI search)

- Each page has its own title, description, canonical link, Open Graph image (`assets/og-image.png`) and structured data (Organization, SoftwareApplication, FAQPage, BlogPosting, BreadcrumbList).
- `sitemap.xml` and `robots.txt` help Google find every page. Submit the sitemap in Google Search Console.
- `llms.txt` is a plain summary of the site for AI tools such as ChatGPT and Perplexity.
- Every guide starts with "Key takeaways" and ends with questions and answers, the format AI answer engines quote most easily.
- **Domain:** these files use `https://bot.ainexdev.com`. If you host somewhere else, find and replace it in every `.html` file, `sitemap.xml`, `robots.txt` and `llms.txt`.

### Adding a new blog post
Copy one of the files in `blog/`, change the title, description, date, JSON-LD and content, then add a card for it in `blog.html` and a line in `sitemap.xml` and `llms.txt`.

## Files

| File | What to edit there |
|---|---|
| `config.js` | Your WhatsApp, email, website, and Supabase keys |
| `data.js` | Packages and prices (`PLANS`), case studies (`CASES`) |
| `styles.css` | App look (colour tokens at the top) |
| `site.css` | Homepage, work, login and sign-up look |
| `mascot.js` / `mascot.css` | The interactive robot |
| `app.js` | The dashboard. Automations are in `FLOWS` |
| `auth.js` | Login and sign up (demo mode or Supabase) |
| `site.js`, `login.js`, `signup.js` | Page behaviour |

## Images and logos from ainexdev.com

You don't need to copy anything. Every case-study image and tool logo loads from its local file first (`assets/work/…`, `assets/logos/…`), then from the same file on ainexdev.com, and hides itself if neither exists. Copy files into `assets/work/` or `assets/logos/` only if you want Ainexbot to work without ainexdev.com.

Walkthrough videos: put MP4s in `assets/videos/` and add `video: 'assets/videos/name.mp4'` to that case in `data.js`.

## Brand

- Colours: navy `#13235c`, deep navy `#0b1540`, light blue `#9fd3ea` (from ainexdev.com). Edit the tokens at the top of `styles.css`.
- Logo: `assets/logo.svg` (light backgrounds), `assets/logo-white.svg` (dark), `assets/mark.svg` (icon). PNG copies are in `assets/` for social profiles.
- Animated buttons: add the class `cta` to any button (shine and lift), plus `pulse` for a soft glow ring.

## Real logins (free)

Right now the site runs in **demo mode**: accounts are saved only in the visitor's browser. That's fine for showing people, but it is not real security.

1. Create a free project at supabase.com.
2. Go to Project Settings → API. Copy the **Project URL** and the **anon public** key.
3. Paste them into `config.js` (`supabaseUrl`, `supabaseKey`).
4. In Supabase → Authentication → URL Configuration, add your site address (for example `https://bot.ainexdev.com`).

Log in, sign up and password reset then use real accounts. Contacts and pipeline data are still saved per browser until a database is connected (the next step).

## Run it

Open the folder in VS Code and use the **Live Server** extension on `index.html`.

## Put it online (free)

Push the folder to GitHub, then turn on GitHub Pages, or import the repo on Vercel. Point a subdomain like `bot.ainexdev.com` at it.
