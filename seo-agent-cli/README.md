# seo-agent-cli

A local CLI tool for planning, writing, linking, scheduling, and publishing SEO blog content to Squarespace. No paid APIs required -- you generate content using any AI tool you like (ChatGPT, Claude, Cursor, etc.) and the CLI handles the rest.

Built for [The Table 30A](https://www.thetable30a.com).

## How it works

1. **Add topics** -- define 20-50 article ideas
2. **Generate prompts** -- the tool creates a copy-paste AI prompt for each topic
3. **Write content** -- paste each prompt into your AI tool, save the output as markdown
4. **Scan** -- the tool validates your articles (word count, headings, link placeholders)
5. **Link** -- replaces `[INTERNAL_LINK:...]` placeholders with real Squarespace URLs
6. **Schedule** -- builds a 1-post-per-day publishing calendar
7. **Publish** -- copies HTML to your clipboard and opens the Squarespace editor

Internal links are pre-computed using the predictable Squarespace URL pattern (`/blog/{slug}`), so every article can link to every other article before any of them are live.

## Setup

```bash
npm install
```

Edit `.env` with your site details:

```env
SITE_URL=https://www.thetable30a.com
SQUARESPACE_ADMIN_URL=https://www.thetable30a.squarespace.com/config/pages
POST_FREQUENCY=1
```

Initialize the project structure:

```bash
node src/index.js init
```

## Commands

### topics add / import / list

```bash
node src/index.js topics add "Best Brunch Spots On 30A"
node src/index.js topics import my-topics.txt
node src/index.js topics list
```

Add topics one at a time or bulk-import from a text file (one title per line).

### prompts

```bash
node src/index.js prompts
```

Generates a `.txt` file in `prompts/` for each pending topic. Open each file, copy-paste the prompt into your AI tool, and save the output as `content/{slug}.md`.

### scan

```bash
node src/index.js scan
```

Scans the `content/` folder, matches files to topics, checks word count, heading structure, and link placeholders.

### link

```bash
node src/index.js link
```

Replaces `[INTERNAL_LINK:Topic Title]` placeholders with real markdown links pointing to `https://www.thetable30a.com/blog/{slug}`.

### schedule

```bash
node src/index.js schedule
node src/index.js schedule --show
```

Builds a publishing calendar (1 post per day by default). Use `--show` to view the schedule without modifying it.

### status

```bash
node src/index.js status
```

Shows a dashboard with counts for each stage (pending, written, linked, scheduled, published) and suggests the next action.

### publish

```bash
node src/index.js publish
node src/index.js publish best-brunch-spots-on-30a
node src/index.js publish --no-open
```

Finds today's scheduled post (or the next unpublished one), copies the HTML to your clipboard, and opens the Squarespace editor in your browser. Then you:

1. Create a new blog post in Squarespace
2. Set the URL slug to match (the tool prints the exact slug)
3. Add a Code Block and paste
4. Hit Publish

## Project structure

```
seo-agent-cli/
  content/          # Your markdown articles (content/{slug}.md)
  data/
    topics.json     # All topics with status tracking
    schedule.json   # Publishing calendar
    state.json      # Run state
  prompts/          # Generated AI prompts (prompts/{slug}.txt)
  published/        # HTML backups of published articles
  src/
    commands/       # CLI command handlers
    modules/        # Core logic (topics, prompts, scanner, linker, scheduler, publisher)
    utils/          # Shared helpers (env, fs, dates, slugify, paths)
  .env              # Site URL and settings
  package.json
```

## Workflow example

```bash
# 1. Add your topics
node src/index.js topics import my-topics.txt
node src/index.js topics list

# 2. Generate AI prompts
node src/index.js prompts

# 3. Write articles (copy-paste each prompt into ChatGPT/Claude/Cursor)
#    Save output as content/{slug}.md

# 4. Validate
node src/index.js scan

# 5. Wire up internal links
node src/index.js link

# 6. Create your publishing calendar
node src/index.js schedule
node src/index.js schedule --show

# 7. Check progress
node src/index.js status

# 8. Publish daily
node src/index.js publish
```
