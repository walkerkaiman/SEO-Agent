const fs = require("fs/promises");
const path = require("path");

const { fileExists, listFilesByExtension } = require("../utils/fs");
const { CONTENT_DIR } = require("../utils/paths");
const { loadTopics, saveTopics } = require("./topicEngine");

const MIN_WORD_COUNT = 1000;

function countWords(text) {
  return text
    .replace(/[#*\-_>`~\[\]()!|]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}

function hasHeadingStructure(markdown) {
  const hasH1 = /^# .+/m.test(markdown);
  const hasH2 = /^## .+/m.test(markdown);
  return { hasH1, hasH2 };
}

function countLinkPlaceholders(markdown) {
  const matches = markdown.match(/\[INTERNAL_LINK:[^\]]+\]/gi);
  return matches ? matches.length : 0;
}

function validateMarkdown(markdown, slug) {
  const warnings = [];
  const wordCount = countWords(markdown);
  const { hasH1, hasH2 } = hasHeadingStructure(markdown);
  const linkPlaceholders = countLinkPlaceholders(markdown);

  if (wordCount < MIN_WORD_COUNT) {
    warnings.push(
      `Word count is ${wordCount} (target: 1,200-2,000; minimum: ${MIN_WORD_COUNT})`
    );
  }

  if (!hasH1) {
    warnings.push("Missing H1 heading (# Title)");
  }

  if (!hasH2) {
    warnings.push("Missing H2 subheadings (## Section)");
  }

  if (linkPlaceholders === 0) {
    const hasResolvedLinks = /\[[^\]]+\]\(https?:\/\/[^)]+\)/i.test(markdown);
    if (!hasResolvedLinks) {
      warnings.push("No internal link placeholders or resolved links found");
    }
  }

  return {
    slug,
    wordCount,
    hasH1,
    hasH2,
    linkPlaceholders,
    warnings,
    valid: warnings.length === 0,
  };
}

async function scanContent() {
  const topics = await loadTopics();
  const markdownFiles = await listFilesByExtension(CONTENT_DIR, ".md");
  const results = [];

  const slugToFileMap = new Map();
  for (const filePath of markdownFiles) {
    const slug = path.basename(filePath, ".md");
    slugToFileMap.set(slug, filePath);
  }

  let statusChanged = false;

  for (const topic of topics) {
    const filePath = slugToFileMap.get(topic.slug);

    if (!filePath) {
      results.push({
        slug: topic.slug,
        title: topic.title,
        found: false,
        validation: null,
      });
      continue;
    }

    const markdown = await fs.readFile(filePath, "utf8");
    const validation = validateMarkdown(markdown, topic.slug);

    if (topic.status === "pending") {
      topic.status = "written";
      statusChanged = true;
    }

    results.push({
      slug: topic.slug,
      title: topic.title,
      found: true,
      filePath,
      validation,
    });
  }

  // Also flag content files that don't match any topic
  for (const [slug, filePath] of slugToFileMap) {
    const matchesTopic = topics.some((t) => t.slug === slug);
    if (!matchesTopic) {
      const markdown = await fs.readFile(filePath, "utf8");
      results.push({
        slug,
        title: `(unmatched) ${slug}`,
        found: true,
        filePath,
        unmatched: true,
        validation: validateMarkdown(markdown, slug),
      });
    }
  }

  if (statusChanged) {
    await saveTopics(topics);
  }

  return results;
}

module.exports = {
  countWords,
  scanContent,
  validateMarkdown,
};
