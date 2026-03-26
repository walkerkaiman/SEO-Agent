const { createSchedule, loadSchedule } = require("../modules/scheduler");
const { initializeProjectStructure } = require("../utils/projectSetup");

function registerScheduleCommand(program) {
  program
    .command("schedule")
    .description("Build a 1-post-per-day publishing calendar for linked content")
    .option("--show", "Show the full schedule without modifying it")
    .action(async (options) => {
      await initializeProjectStructure();

      if (options.show) {
        const schedule = await loadSchedule();
        if (!schedule.length) {
          console.log("[schedule] No entries yet. Run `schedule` without --show first.");
          return;
        }

        console.log(`\n  Publishing calendar (${schedule.length} posts):\n`);
        for (const entry of schedule) {
          console.log(`  ${entry.publish_date}  ${entry.title}`);
        }
        console.log();
        return;
      }

      await createSchedule();
    });
}

module.exports = {
  registerScheduleCommand,
};
