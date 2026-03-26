const { getConfig } = require("../utils/env");
const { addDays, getTodayDateString, maxDate } = require("../utils/date");
const { readJsonFile, writeJsonFile } = require("../utils/fs");
const { SCHEDULE_FILE } = require("../utils/paths");
const { loadTopics, saveTopics } = require("./topicEngine");

async function loadSchedule() {
  return readJsonFile(SCHEDULE_FILE, []);
}

async function saveSchedule(schedule) {
  await writeJsonFile(SCHEDULE_FILE, schedule);
}

async function createSchedule() {
  const { postFrequency } = getConfig();
  const topics = await loadTopics();
  const schedule = await loadSchedule();

  const scheduledSlugs = new Set(schedule.map((entry) => entry.slug));
  const readyTopics = topics.filter(
    (t) =>
      (t.status === "linked" || t.status === "written") &&
      !scheduledSlugs.has(t.slug)
  );

  if (!readyTopics.length) {
    console.log("[schedule] No new topics ready to schedule.");
    console.log(`[schedule] Schedule contains ${schedule.length} total entries.`);
    return schedule;
  }

  const lastDate = maxDate(
    schedule.map((entry) => entry.publish_date).filter(Boolean)
  );
  let nextDate = lastDate
    ? addDays(lastDate, postFrequency)
    : getTodayDateString();

  let statusChanged = false;

  for (const topic of readyTopics) {
    schedule.push({
      title: topic.title,
      slug: topic.slug,
      file: `content/${topic.slug}.md`,
      publish_date: nextDate,
    });

    console.log(`[schedule] Scheduled "${topic.title}" for ${nextDate}`);
    nextDate = addDays(nextDate, postFrequency);

    topic.status = "scheduled";
    statusChanged = true;
  }

  await saveSchedule(schedule);

  if (statusChanged) {
    await saveTopics(topics);
  }

  console.log(`[schedule] Schedule contains ${schedule.length} total entries.`);
  return schedule;
}

async function getTodaysScheduledPost() {
  const today = getTodayDateString();
  const schedule = await loadSchedule();
  return schedule.find((entry) => entry.publish_date === today) || null;
}

async function getNextUnpublishedPost() {
  const topics = await loadTopics();
  const schedule = await loadSchedule();

  const publishedSlugs = new Set(
    topics.filter((t) => t.status === "published").map((t) => t.slug)
  );

  const upcoming = schedule
    .filter((entry) => !publishedSlugs.has(entry.slug))
    .sort((a, b) => a.publish_date.localeCompare(b.publish_date));

  return upcoming[0] || null;
}

module.exports = {
  createSchedule,
  getNextUnpublishedPost,
  getTodaysScheduledPost,
  loadSchedule,
};
