const fs = require("fs/promises");

const { listFilesByExtension } = require("../utils/fs");
const { CONTENT_DIR } = require("../utils/paths");
const { slugify, toTitleCase } = require("../utils/slugify");
const { loadTopics, saveTopics } = require("./topicEngine");

function buildTopicUrlMap(topics) {
  const urlMap = new Map();

  for (const topic of topics) {
    const titleKey = topic.title.toLowerCase();
    urlMap.set(titleKey, { url: topic.targetUrl, title: topic.title });
    urlMap.set(topic.slug, { url: topic.targetUrl, title: topic.title });
  }

  return urlMap;
}

function replaceInternalLinkPlaceholders(content, urlMap) {
  return content.replace(/\[INTERNAL_LINK:([^\]]+)\]/gi, (_, rawTopic) => {
    const topic = String(rawTopic || "").trim();
    const lookupKey = topic.toLowerCase();
    const fallbackSlug = slugify(topic);

    const match = urlMap.get(lookupKey) || urlMap.get(fallbackSlug);

    if (match) {
      return `[${match.title}](${match.url})`;
    }

    return `[${toTitleCase(topic)}](${urlMap.values().next().value?.url?.replace(/\/blog\/.*$/, "")}/blog/${fallbackSlug})`;
  });
}

async function runInternalLinking() {
  const topics = await loadTopics();
  const urlMap = buildTopicUrlMap(topics);
  const markdownFiles = await listFilesByExtension(CONTENT_DIR, ".md");

  const results = [];
  let statusChanged = false;

  for (const filePath of markdownFiles) {
    const original = await fs.readFile(filePath, "utf8");
    const updated = replaceInternalLinkPlaceholders(original, urlMap);

    if (updated !== original) {
      await fs.writeFile(filePath, updated, "utf8");
      console.log(`[link] Updated internal links in ${filePath}`);
      results.push({ filePath, updated: true });
    } else {
      console.log(`[link] No placeholders found in ${filePath}`);
      results.push({ filePath, updated: false });
    }

    // Update topic status to "linked" if it was "written"
    const slug = require("path").basename(filePath, ".md");
    const topic = topics.find((t) => t.slug === slug);
    if (topic && (topic.status === "written" || topic.status === "pending")) {
      topic.status = "linked";
      statusChanged = true;
    }
  }

  if (statusChanged) {
    await saveTopics(topics);
  }

  return results;
}

module.exports = {
  runInternalLinking,
};
