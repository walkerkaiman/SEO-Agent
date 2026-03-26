const { loadTopics } = require("../modules/topicEngine");
const { loadSchedule } = require("../modules/scheduler");
const { initializeProjectStructure } = require("../utils/projectSetup");

function registerStatusCommand(program) {
  program
    .command("status")
    .description("Show overall progress dashboard")
    .action(async () => {
      await initializeProjectStructure();
      const topics = await loadTopics();
      const schedule = await loadSchedule();

      if (!topics.length) {
        console.log("\n  No topics yet. Run `topics add` or `topics import` to get started.\n");
        return;
      }

      const counts = {
        pending: 0,
        written: 0,
        linked: 0,
        scheduled: 0,
        published: 0,
      };

      for (const t of topics) {
        if (counts[t.status] !== undefined) counts[t.status]++;
      }

      const bar = (count, total) => {
        const width = 30;
        const filled = total > 0 ? Math.round((count / total) * width) : 0;
        return "[" + "#".repeat(filled) + "-".repeat(width - filled) + "]";
      };

      const total = topics.length;
      const done = counts.published;

      console.log(`\n  SEO Content Pipeline Status`);
      console.log(`  ${"=".repeat(40)}`);
      console.log(`  Total topics:    ${total}`);
      console.log(`  Progress:        ${bar(done, total)} ${done}/${total} published\n`);
      console.log(`  pending          ${counts.pending.toString().padStart(3)}  (need content written)`);
      console.log(`  written          ${counts.written.toString().padStart(3)}  (need link command)`);
      console.log(`  linked           ${counts.linked.toString().padStart(3)}  (need schedule command)`);
      console.log(`  scheduled        ${counts.scheduled.toString().padStart(3)}  (ready to publish)`);
      console.log(`  published        ${counts.published.toString().padStart(3)}  (done)\n`);

      if (schedule.length) {
        const upcoming = schedule
          .filter((e) => {
            const topic = topics.find((t) => t.slug === e.slug);
            return topic && topic.status !== "published";
          })
          .sort((a, b) => a.publish_date.localeCompare(b.publish_date))
          .slice(0, 5);

        if (upcoming.length) {
          console.log(`  Next up:`);
          for (const entry of upcoming) {
            console.log(`    ${entry.publish_date}  ${entry.title}`);
          }
          console.log();
        }
      }

      // Suggest next action
      if (counts.pending > 0 && counts.written === 0 && counts.linked === 0) {
        console.log(`  Next step: Run \`prompts\` to generate AI prompts, then write your articles.\n`);
      } else if (counts.written > 0) {
        console.log(`  Next step: Run \`link\` to resolve internal link placeholders.\n`);
      } else if (counts.linked > 0) {
        console.log(`  Next step: Run \`schedule\` to build your publishing calendar.\n`);
      } else if (counts.scheduled > 0) {
        console.log(`  Next step: Run \`publish\` to publish the next post.\n`);
      } else if (counts.published === total) {
        console.log(`  All done! Every article has been published.\n`);
      }
    });
}

module.exports = {
  registerStatusCommand,
};
