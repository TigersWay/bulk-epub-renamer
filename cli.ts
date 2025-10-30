#!/usr/bin/env bun

import { Command, Option } from 'commander';
import pkg from './package.json';

import rename from './src/rename.ts';

const program = new Command();

program
  .name(pkg.name)
  .description(pkg.description)
  .option('-0, --dry-run', "rehearsal mode, won't write anything", false)
  .option('-r, --recursive', 'recursion', false)
  .version(pkg.version, '-v, --version')
  .argument('[<path>]', 'path', '.')
  .action((path, options) => rename(path, options));

program.parse(process.argv);
