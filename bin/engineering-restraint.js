#!/usr/bin/env node

import { access, cp, mkdir, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const SKILL_NAME = 'engineering-restraint';
const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const TOOL_SKILL_ROOTS = {
  claude: path.join(os.homedir(), '.claude', 'skills'),
  codex: path.join(os.homedir(), '.codex', 'skills'),
  workbuddy: path.join(os.homedir(), '.workbuddy', 'skills'),
};

const USAGE = `Usage:
  npx engineering-restraint install [options]

Install the engineering-restraint skill into an agent skills directory.

Options:
  --tool <name>   Target tool: ${Object.keys(TOOL_SKILL_ROOTS).join(', ')} (default: claude)
  --dir <path>    Custom skills root; the skill is copied to <path>/${SKILL_NAME}
  --force         Overwrite an existing installation
  -h, --help      Show this help
  -v, --version   Show the version

Examples:
  npx engineering-restraint install
  npx engineering-restraint install --tool codex
  npx engineering-restraint install --dir ./skills`;

class CliError extends Error {}

function fail(message) {
  throw new CliError(message);
}

function takeValue(args, index, flag) {
  const value = args[index + 1];
  if (!value || value.startsWith('-')) {
    fail(`${flag} requires a value`);
  }
  return value;
}

function parseInstallArgs(args) {
  const options = { tool: undefined, dir: undefined, force: false };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === '--tool') {
      options.tool = takeValue(args, index, '--tool');
      index += 1;
    } else if (arg === '--dir') {
      options.dir = takeValue(args, index, '--dir');
      index += 1;
    } else if (arg === '--force') {
      options.force = true;
    } else {
      fail(`Unknown option: ${arg}`);
    }
  }

  if (options.tool && options.dir) {
    fail('Use either --tool or --dir, not both.');
  }

  if (options.tool && !(options.tool in TOOL_SKILL_ROOTS)) {
    fail(`Unknown tool: ${options.tool}. Supported: ${Object.keys(TOOL_SKILL_ROOTS).join(', ')}`);
  }

  return options;
}

async function pathExists(target) {
  try {
    await access(target);
    return true;
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      return false;
    }
    throw error;
  }
}

async function installSkill({ tool, dir, force }) {
  const sourceSkill = path.join(PACKAGE_ROOT, 'SKILL.md');
  const sourceReferences = path.join(PACKAGE_ROOT, 'references');

  if (!(await pathExists(sourceSkill)) || !(await pathExists(sourceReferences))) {
    fail('Package is missing SKILL.md or references/. Reinstall the package.');
  }

  const skillsRoot = dir
    ? path.resolve(process.cwd(), dir)
    : TOOL_SKILL_ROOTS[tool ?? 'claude'];
  const target = path.join(skillsRoot, SKILL_NAME);

  if (await pathExists(target)) {
    if (!force) {
      fail(`Already installed at ${target}. Use --force to overwrite.`);
    }
    await rm(target, { recursive: true, force: true });
  }

  await mkdir(target, { recursive: true });
  await cp(sourceSkill, path.join(target, 'SKILL.md'));
  await cp(sourceReferences, path.join(target, 'references'), { recursive: true });

  console.log(`Installed ${SKILL_NAME} to ${target}`);
  console.log('Restart or reload your agent if it does not pick up the skill automatically.');
}

async function printVersion() {
  const packageJson = JSON.parse(await readFile(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'));
  console.log(packageJson.version);
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === '-h' || command === '--help' || command === 'help') {
    console.log(USAGE);
    return;
  }

  if (command === '-v' || command === '--version' || command === 'version') {
    await printVersion();
    return;
  }

  if (command !== 'install') {
    fail(`Unknown command: ${command}\n\n${USAGE}`);
  }

  const options = parseInstallArgs(args.slice(1));
  await installSkill(options);
}

main().catch((error) => {
  if (error instanceof CliError) {
    console.error(error.message);
  } else {
    console.error(error);
  }
  process.exitCode = 1;
});
