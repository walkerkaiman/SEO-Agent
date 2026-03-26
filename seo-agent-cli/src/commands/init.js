const { initializeProjectStructure } = require("../utils/projectSetup");

function registerInitCommand(program) {
  program
    .command("init")
    .description("Initialize folders, data files, and .env")
    .action(async () => {
      await initializeProjectStructure();
      console.log("[init] Project structure is ready.");
    });
}

module.exports = {
  registerInitCommand,
};
