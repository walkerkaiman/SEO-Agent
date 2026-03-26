const fs = require("fs/promises");
const path = require("path");

const { getConfig } = require("../utils/env");
const { readJsonFile, writeJsonFile } = require("../utils/fs");
const { TOPICS_FILE } = require("../utils/paths");
const { slugify, toTitleCase } = require("../utils/slugify");

function buildTargetUrl(slug) {
  const { siteUrl } = getConfig();
  const base = siteUrl ? siteUrl.replace(/\/+$/, "") : "";
  return `${base}/blog/${slug}`;
}

function makeTopic(title) {
  const trimmed = String(title || "").trim();
  if (!trimmed) return null;

  const slug = slugify(trimmed);
  return {
    title: toTitleCase(trimmed),
    slug,
    targetUrl: buildTargetUrl(slug),
    status: "pending",
  };
}

async function loadTopics() {
  return readJsonFile(TOPICS_FILE, []);
}

async function saveTopics(topics) {
  await writeJsonFile(TOPICS_FILE, topics);
}

async function addTopic(title) {
  const topics = await loadTopics();
  const newTopic = makeTopic(title);

  if (!newTopic) {
    throw new Error("Topic title cannot be empty.");
  }

  const duplicate = topics.find((t) => t.slug === newTopic.slug);
  if (duplicate) {
    console.log(`[topics] Skipped duplicate: "${newTopic.title}" (${newTopic.slug})`);
    return { topic: duplicate, added: false };
  }

  topics.push(newTopic);
  await saveTopics(topics);
  return { topic: newTopic, added: true };
}

async function addTopicsFromFile(filePath) {
  const resolved = path.resolve(filePath);
  const raw = await fs.readFile(resolved, "utf8");
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));

  let addedCount = 0;
  let skippedCount = 0;

  for (const line of lines) {
    const { added } = await addTopic(line);
    if (added) addedCount++;
    else skippedCount++;
  }

  return { addedCount, skippedCount, total: lines.length };
}

async function listTopics() {
  return loadTopics();
}

async function updateTopicStatus(slug, newStatus) {
  const topics = await loadTopics();
  const topic = topics.find((t) => t.slug === slug);
  if (!topic) return null;

  topic.status = newStatus;
  await saveTopics(topics);
  return topic;
}

async function getTopicsByStatus(status) {
  const topics = await loadTopics();
  return topics.filter((t) => t.status === status);
}

module.exports = {
  addTopic,
  addTopicsFromFile,
  getTopicsByStatus,
  listTopics,
  loadTopics,
  saveTopics,
  updateTopicStatus,
};
