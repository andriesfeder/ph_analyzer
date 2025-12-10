const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

function exitWithError(message) {
  console.error(message);
  process.exit(1);
}

async function main() {
  console.log("Building ABG Analyzer web app...");

  const clientDir = path.resolve(process.cwd(), "client");
  const distDir = path.resolve(process.cwd(), "dist");

  if (!fs.existsSync(clientDir)) {
    exitWithError("Client directory not found");
  }

  if (fs.existsSync(distDir)) {
    console.log("Cleaning previous build...");
    fs.rmSync(distDir, { recursive: true });
  }

  console.log("Running Vite build...");
  try {
    execSync("npx vite build", {
      cwd: clientDir,
      stdio: "inherit",
    });
  } catch (error) {
    exitWithError(`Vite build failed: ${error.message}`);
  }

  if (!fs.existsSync(distDir)) {
    exitWithError("Build failed: dist folder not created");
  }

  const indexPath = path.join(distDir, "index.html");
  if (!fs.existsSync(indexPath)) {
    exitWithError("Build failed: index.html not found in dist");
  }

  console.log("Build complete!");
  console.log("Output:", distDir);
}

main().catch((error) => {
  console.error("Build failed:", error.message);
  process.exit(1);
});
