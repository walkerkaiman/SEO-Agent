const fs = require("fs/promises");
const path = require("path");

const { ensureDir, fileExists } = require("../utils/fs");
const { CONTENT_DIR, PUBLISHED_DIR, ROOT_DIR } = require("../utils/paths");
const { loadTopics } = require("./topicEngine");
const { loadSchedule } = require("./scheduler");

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderInlineMarkdown(text) {
  return escapeHtml(text)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function markdownToHtml(markdown) {
  const lines = markdown.split(/\r?\n/);
  const html = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      html.push("</ul>");
      inList = false;
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      closeList();
      continue;
    }

    if (/^###\s+/.test(trimmed)) {
      closeList();
      html.push(`<h3>${renderInlineMarkdown(trimmed.replace(/^###\s+/, ""))}</h3>`);
      continue;
    }

    if (/^##\s+/.test(trimmed)) {
      closeList();
      html.push(`<h2>${renderInlineMarkdown(trimmed.replace(/^##\s+/, ""))}</h2>`);
      continue;
    }

    if (/^#\s+/.test(trimmed)) {
      closeList();
      html.push(`<h1>${renderInlineMarkdown(trimmed.replace(/^#\s+/, ""))}</h1>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${renderInlineMarkdown(trimmed.replace(/^[-*]\s+/, ""))}</li>`);
      continue;
    }

    closeList();
    html.push(`<p>${renderInlineMarkdown(trimmed)}</p>`);
  }

  closeList();
  return html.join("\n");
}

function resolveContentPath(slug) {
  return path.join(CONTENT_DIR, `${slug}.md`);
}

async function buildBulkPreview() {
  const topics = await loadTopics();
  const schedule = await loadSchedule();

  const scheduleOrder = new Map(schedule.map((e, i) => [e.slug, i]));

  const ordered = [...topics].sort((a, b) => {
    const ai = scheduleOrder.has(a.slug) ? scheduleOrder.get(a.slug) : 9999;
    const bi = scheduleOrder.has(b.slug) ? scheduleOrder.get(b.slug) : 9999;
    return ai - bi;
  });

  const articles = [];

  for (const topic of ordered) {
    const contentPath = resolveContentPath(topic.slug);
    if (!(await fileExists(contentPath))) continue;

    const markdown = await fs.readFile(contentPath, "utf8");
    const bodyHtml = markdownToHtml(markdown);
    articles.push({
      title: topic.title,
      slug: topic.slug,
      bodyHtml,
    });
  }

  if (!articles.length) {
    throw new Error("No content files found. Run `scan` first.");
  }

  const articlesJson = JSON.stringify(
    articles.map((a) => ({ title: a.title, slug: a.slug }))
  );

  const articleDivs = articles
    .map(
      (a, i) =>
        `<article class="article" data-index="${i}" data-slug="${escapeHtml(a.slug)}"${i > 0 ? ' style="display:none"' : ""}>\n${a.bodyHtml}\n</article>`
    )
    .join("\n");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SEO Agent — Bulk Publisher</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Georgia, 'Times New Roman', serif; line-height: 1.7; color: #222; background: #f8f8f6; }

    #toolbar {
      position: fixed; top: 0; left: 0; right: 0; z-index: 9999;
      background: #1b1b1b; color: #fff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      padding: 0; box-shadow: 0 2px 12px rgba(0,0,0,0.3);
    }
    #toolbar-top {
      display: flex; align-items: center; justify-content: space-between;
      padding: 10px 20px; border-bottom: 1px solid #333;
    }
    #toolbar-top .counter {
      font-size: 14px; color: #aaa; min-width: 80px;
    }
    #toolbar-top .counter strong { color: #fff; font-size: 18px; }
    #toolbar-top .title {
      font-size: 15px; font-weight: 600; color: #fff;
      flex: 1; text-align: center; padding: 0 16px;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    #toolbar-top .nav-keys {
      font-size: 13px; color: #888; min-width: 120px; text-align: right;
    }
    #toolbar-bottom {
      display: flex; align-items: center; justify-content: space-between;
      padding: 8px 20px; background: #242424;
    }
    #toolbar-bottom .slug-label { font-size: 12px; color: #888; }
    #toolbar-bottom .slug-value {
      font-size: 14px; color: #4fc08d; font-family: 'Consolas', 'Monaco', monospace;
      margin-left: 8px; user-select: all; cursor: pointer;
    }
    #toolbar-bottom .instructions {
      font-size: 12px; color: #888;
    }
    kbd {
      background: #444; color: #fff; padding: 2px 7px; border-radius: 3px;
      font-family: inherit; font-size: 12px; border: 1px solid #555;
    }

    #progress-bar {
      height: 3px; background: #333; position: relative;
    }
    #progress-fill {
      height: 100%; background: #4fc08d; transition: width 0.3s ease;
    }

    #content-area {
      max-width: 720px; margin: 0 auto; padding: 120px 20px 60px;
    }
    .article h1 { font-size: 2em; margin-bottom: 0.3em; }
    .article h2 { font-size: 1.4em; margin-top: 1.8em; }
    .article h3 { font-size: 1.15em; margin-top: 1.4em; }
    .article p { margin: 1em 0; }
    .article a { color: #1a6; }
    .article ul { padding-left: 1.5em; }
    .article li { margin: 0.4em 0; }

    #toast {
      position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
      background: #1b1b1b; color: #4fc08d; padding: 10px 24px; border-radius: 6px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 14px; opacity: 0; transition: opacity 0.3s; pointer-events: none;
      box-shadow: 0 4px 16px rgba(0,0,0,0.3);
    }
    #toast.show { opacity: 1; }
  </style>
</head>
<body>

<div id="toolbar">
  <div id="toolbar-top">
    <div class="counter"><strong id="current-num">1</strong> / <span id="total-num">${articles.length}</span></div>
    <div class="title" id="current-title">${escapeHtml(articles[0].title)}</div>
    <div class="nav-keys"><kbd>&uarr;</kbd> next &nbsp; <kbd>&darr;</kbd> prev</div>
  </div>
  <div id="toolbar-bottom">
    <div>
      <span class="slug-label">URL slug:</span>
      <span class="slug-value" id="current-slug">${escapeHtml(articles[0].slug)}</span>
    </div>
    <div class="instructions"><kbd>Ctrl+A</kbd> select &rarr; <kbd>Ctrl+C</kbd> copy &rarr; paste into Squarespace text block</div>
  </div>
  <div id="progress-bar"><div id="progress-fill" style="width: ${(1 / articles.length * 100).toFixed(1)}%"></div></div>
</div>

<div id="content-area">
${articleDivs}
</div>

<div id="toast"></div>

<script>
(function() {
  var current = 0;
  var total = ${articles.length};
  var articles = document.querySelectorAll('.article');
  var meta = ${articlesJson};

  function show(index) {
    articles[current].style.display = 'none';
    current = index;
    articles[current].style.display = '';
    document.getElementById('current-num').textContent = current + 1;
    document.getElementById('current-title').textContent = meta[current].title;
    document.getElementById('current-slug').textContent = meta[current].slug;
    document.getElementById('progress-fill').style.width = ((current + 1) / total * 100).toFixed(1) + '%';
    window.scrollTo(0, 0);
  }

  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function() { el.classList.remove('show'); }, 1500);
  }

  document.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (current < total - 1) {
        show(current + 1);
        toast('Article ' + (current + 1) + ' of ' + total);
      } else {
        toast('Last article');
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (current > 0) {
        show(current - 1);
        toast('Article ' + (current + 1) + ' of ' + total);
      } else {
        toast('First article');
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
      e.preventDefault();
      var range = document.createRange();
      range.selectNodeContents(articles[current]);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      return;
    }
  });
})();
</script>
</body>
</html>
`;

  await ensureDir(PUBLISHED_DIR);
  const previewPath = path.join(PUBLISHED_DIR, "preview-all.html");
  await fs.writeFile(previewPath, html, "utf8");

  console.log(`[publish] Built preview with ${articles.length} articles.`);
  return { previewPath, count: articles.length };
}

module.exports = {
  markdownToHtml,
  buildBulkPreview,
};
