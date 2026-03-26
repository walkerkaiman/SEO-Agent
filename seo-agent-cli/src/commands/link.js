const { runInternalLinking } = require("../modules/linker");
const { initializeProjectStructure } = require("../utils/projectSetup");

function registerLinkCommand(program) {
  program
    .command("link")
    .description("Replace [INTERNAL_LINK:...] placeholders with real Squarespace URLs")
    .action(async () => {
      await initializeProjectStructure();
      const results = await runInternalLinking();
      const updatedCount = results.filter((r) => r.updated).length;
      console.log(`\n[link] Complete. Updated ${updatedCount} of ${results.length} files.`);
    });
}

module.exports = {
  registerLinkCommand,
};
