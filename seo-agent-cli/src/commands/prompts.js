const { generateAllPrompts } = require("../modules/promptGenerator");
const { loadTopics } = require("../modules/topicEngine");
const { initializeProjectStructure } = require("../utils/projectSetup");

function registerPromptsCommand(program) {
  program
    .command("prompts")
    .description("Generate copy-paste AI prompts for all pending topics")
    .option("--overwrite", "Regenerate prompts even if they already exist")
    .action(async (options) => {
      await initializeProjectStructure();
      const topics = await loadTopics();

      if (!topics.length) {
        console.log("[prompts] No topics found. Run `topics add` or `topics import` first.");
        return;
      }

      const pendingTopics = topics.filter((t) => t.status === "pending");

      if (!pendingTopics.length && !options.overwrite) {
        console.log("[prompts] All topics already have content. Use --overwrite to regenerate prompts.");
        return;
      }

      const targetTopics = options.overwrite ? topics : pendingTopics;
      const results = await generateAllPrompts(targetTopics, options.overwrite);

      const generated = results.filter((r) => !r.skipped);
      const skipped = results.filter((r) => r.skipped);

      for (const r of generated) {
        console.log(`[prompts] Created prompt: ${r.promptPath}`);
      }

      console.log(
        `\n[prompts] Done. Generated ${generated.length}, skipped ${skipped.length}.`
      );

      if (generated.length) {
        console.log(
          "\nNext steps:\n" +
          "  1. Open each .txt file in the prompts/ folder\n" +
          "  2. Copy-paste the prompt into ChatGPT, Claude, or Cursor\n" +
          "  3. Save the AI output as content/{slug}.md\n" +
          "  4. Run `scan` to validate your content\n"
        );
      }
    });
}

module.exports = {
  registerPromptsCommand,
};
