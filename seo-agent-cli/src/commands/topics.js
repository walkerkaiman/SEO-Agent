const { addTopic, addTopicsFromFile, listTopics } = require("../modules/topicEngine");
const { initializeProjectStructure } = require("../utils/projectSetup");

const STATUS_LABELS = {
  pending: "pending",
  written: "written",
  linked: "linked",
  scheduled: "scheduled",
  published: "published",
};

function formatTopicRow(topic, index) {
  const num = String(index + 1).padStart(3, " ");
  const status = STATUS_LABELS[topic.status] || topic.status;
  return `${num}. [${status.padEnd(9)}] ${topic.title}  (${topic.slug})`;
}

function registerTopicsCommand(program) {
  const topicsCmd = program
    .command("topics")
    .description("Manage article topics");

  topicsCmd
    .command("add <title>")
    .description("Add a single article topic")
    .action(async (title) => {
      await initializeProjectStructure();
      const { topic, added } = await addTopic(title);

      if (added) {
        console.log(`[topics] Added "${topic.title}" -> ${topic.targetUrl}`);
      }
    });

  topicsCmd
    .command("import <file>")
    .description("Bulk-add topics from a text file (one title per line)")
    .action(async (file) => {
      await initializeProjectStructure();
      const result = await addTopicsFromFile(file);
      console.log(
        `[topics] Imported ${result.addedCount} new topics, skipped ${result.skippedCount} duplicates.`
      );
    });

  topicsCmd
    .command("list")
    .description("Show all topics and their current status")
    .action(async () => {
      await initializeProjectStructure();
      const topics = await listTopics();

      if (!topics.length) {
        console.log("[topics] No topics yet. Run `topics add` or `topics import` first.");
        return;
      }

      console.log(`\n  ${topics.length} topics:\n`);
      for (let i = 0; i < topics.length; i++) {
        console.log(`  ${formatTopicRow(topics[i], i)}`);
      }
      console.log();
    });
}

module.exports = {
  registerTopicsCommand,
};
