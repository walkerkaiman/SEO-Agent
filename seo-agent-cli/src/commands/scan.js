const { scanContent } = require("../modules/contentScanner");
const { initializeProjectStructure } = require("../utils/projectSetup");

function registerScanCommand(program) {
  program
    .command("scan")
    .description("Scan content/ folder, match files to topics, and validate")
    .action(async () => {
      await initializeProjectStructure();
      const results = await scanContent();

      if (!results.length) {
        console.log("[scan] No topics or content files found.");
        return;
      }

      let missingCount = 0;
      let validCount = 0;
      let warningCount = 0;

      console.log();

      for (const r of results) {
        if (!r.found) {
          missingCount++;
          console.log(`  MISSING  ${r.title}`);
          console.log(`           Expected: content/${r.slug}.md\n`);
          continue;
        }

        if (r.unmatched) {
          console.log(`  ORPHAN   ${r.filePath}`);
          console.log(`           No matching topic for slug "${r.slug}"\n`);
          continue;
        }

        const v = r.validation;
        if (v.valid) {
          validCount++;
          console.log(`  OK       ${r.title}  (${v.wordCount} words)`);
        } else {
          warningCount++;
          console.log(`  WARN     ${r.title}  (${v.wordCount} words)`);
          for (const w of v.warnings) {
            console.log(`           - ${w}`);
          }
        }
        console.log();
      }

      console.log(
        `[scan] Results: ${validCount} valid, ${warningCount} warnings, ${missingCount} missing.\n`
      );
    });
}

module.exports = {
  registerScanCommand,
};
