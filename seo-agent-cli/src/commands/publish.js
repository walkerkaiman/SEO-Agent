const { pathToFileURL } = require("url");
const { exec } = require("child_process");
const { buildBulkPreview } = require("../modules/publisher");
const { initializeProjectStructure } = require("../utils/projectSetup");

function registerPublishCommand(program) {
  program
    .command("publish")
    .description(
      "Build an all-in-one preview of every article and open it in the browser"
    )
    .option("--no-open", "Skip opening the browser")
    .action(async (options) => {
      await initializeProjectStructure();

      const { previewPath, count } = await buildBulkPreview();

      if (options.open !== false) {
        try {
          const fileUrl = pathToFileURL(previewPath).href;
          if (process.platform === "win32") {
            exec(`start "" "${fileUrl}"`);
          } else {
            const open = await import("open");
            await open.default(fileUrl);
          }
          console.log("[publish] Opened preview in browser.");
        } catch (err) {
          console.log(`[publish] Could not open browser: ${err.message}`);
          console.log(`[publish] Open manually: ${previewPath}`);
        }
      }

      console.log(
        `\n  ${count} articles loaded in the preview.\n\n` +
          `  In the browser:\n` +
          `    Up arrow     → next article\n` +
          `    Down arrow   → previous article\n` +
          `    Ctrl+A       → select article text\n` +
          `    Ctrl+C       → copy\n\n` +
          `  For each article:\n` +
          `    1. Copy the slug shown in the green bar\n` +
          `    2. In Squarespace, create a new blog post with that slug\n` +
          `    3. Ctrl+A then Ctrl+C in the preview\n` +
          `    4. Paste into a Text Block\n` +
          `    5. Set the publish date in Squarespace's scheduler\n` +
          `    6. Press Up arrow for the next article\n`
      );
    });
}

module.exports = {
  registerPublishCommand,
};
