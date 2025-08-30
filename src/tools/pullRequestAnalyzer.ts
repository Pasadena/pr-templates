import { promises as fs } from "fs";
import path from "path";
import { exec } from "child_process";

const TEMPLATES_DIR = path.join(path.resolve(), "../../templates");

const DEFAULT_TEMPLATES = {
  "bug.md": "Bug Fix",
  "feature.md": "Feature",
  "docs.md": "Documentation",
  "refactor.md": "Refactor",
  "test.md": "Test",
  "performance.md": "Performance",
  "security.md": "Security",
};

const TYPE_MAPPING = {
  bug: "bug.md",
  fix: "bug.md",
  feature: "feature.md",
  enhancement: "feature.md",
  docs: "docs.md",
  documentation: "docs.md",
  refactor: "refactor.md",
  cleanup: "refactor.md",
  test: "test.md",
  testing: "test.md",
  performance: "performance.md",
  optimization: "performance.md",
  security: "security.md",
};

export const getPrTemplates = async () => {
  try {
    const files = await fs.readdir("./templates");

    return JSON.stringify(
      await Promise.all(
        files.map(async (file) => {
          const filePath = path.join(TEMPLATES_DIR, file);
          const content = await fs.readFile(filePath, "utf-8");
          return {
            filename: file,
            type: DEFAULT_TEMPLATES[file],
            content: content,
          };
        })
      )
    );
  } catch (error) {
    console.error("Failed to read templates:", error);
    return "[]";
  }
};

export const suggestTemplate = async (
  changes_summary: string,
  change_type: string
) => {
  const rawTemplates = await getPrTemplates();
  const templates = JSON.parse(rawTemplates);

  const templateFile = TYPE_MAPPING[change_type.toLowerCase()] || "feature.md";
  const selected_template =
    templates.find((t: any) => t.filename === templateFile) || templates[0];

  const suggestion = {
    recommended_template: selected_template,
    reasoning: `Based on your analysis: '${changes_summary}', this appears to be a ${change_type} change.`,
    template_content: selected_template["content"],
    usage_hint:
      "Windsurf can help you fill out this template based on the specific changes in your PR.",
  };

  return JSON.stringify(suggestion);
};

export const analyzeFileChanges = async (
  base_branch: string = "main",
  include_diff: boolean = true,
  max_diff_lines: number = 500
) => {
  try {
    const workingDir = path.join(path.resolve(), "../../");
    const diffResult = await gitDiff(base_branch);
    const diffLines = diffResult.split("\n");
    let diff = diffResult;
    if (diffLines.length > max_diff_lines) {
      const truncatedDiff =
        diffLines.slice(0, max_diff_lines).join("\n") +
        "\n..." +
        `Output truncated. Showing ${max_diff_lines} of ${diffLines.length} lines ..`;
      diff = truncatedDiff;
    }
    const diffStats = await gitDiffStats(base_branch);
    return JSON.stringify({
      diff: include_diff ? diff : "Use include_diff=true to see diff",
      stats: diffStats,
      total_lines: diffLines.length,
      files_changed: await getChangedFiles(base_branch),
    });
  } catch (error) {
    return JSON.stringify({ error: String(error) });
  }
};

const getChangedFiles = async (base_branch: string) => {
  try {
    //const workingDir = path.join(path.resolve(), "../../");
    const results = await runCommand(
      `git diff --name-status ${base_branch}...HEAD`
    );
    return results.stdout;
  } catch (error) {
    return String(error);
  }
};

function runCommand(
  command: string
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        reject(error);
        return;
      }
      resolve({ stdout, stderr });
    });
  });
}

// Example usage
async function gitDiff(baseBranch: string = "main") {
  try {
    const { stdout } = await runCommand(`git diff ${baseBranch}...HEAD`);
    return stdout;
  } catch (error) {
    console.error("Error executing git diff:", error);
    throw error;
  }
}

async function gitDiffStats(baseBranch: string = "main") {
  try {
    const { stdout } = await runCommand(`git diff --stat ${baseBranch}...HEAD`);
    return stdout;
  } catch (error) {
    console.error("Error executing git diff --stat:", error);
    throw error;
  }
}
