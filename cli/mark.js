#!/usr/bin/env node
const { Command } = require('commander');
const path = require('path');
const SemanticParser = require('../core/semantic-parser');
const CodeGenerator = require('../core/code-generator');

const program = new Command();

program
  .name('mark')
  .description('Mark Framework: Markdown-first AI-native fullstack compiler')
  .version('2.0.0');

program.command('compile')
  .description('Compile markdown intent files into a fullstack app')
  .argument('[projectDir]', 'Directory of the Mark project', './example')
  .option('-o, --output <dir>', 'Output directory', './output')
  .action(async (projectDir, options) => {
    const fullProjectPath = path.resolve(projectDir);
    const fullOutputPath = path.resolve(options.output);

    console.log('\n🧠 Mark Compiler v2.0.0 starting...');
    console.log(`Project: ${fullProjectPath}`);
    console.log(`Output:  ${fullOutputPath}\n`);

    try {
        const parser = new SemanticParser();
        console.log('⏳ Phase 1: Building AppGraph from intents...');
        const appGraph = await parser.parseProject(fullProjectPath);
        
        console.log('⏳ Phase 2: Generating Fullstack Code...');
        const generator = new CodeGenerator(appGraph, fullOutputPath);
        await generator.generate();

        console.log('\n✨ Success! Your app is ready in the output folder.');
        console.log('🚀 Philosophy: "Writing structured intent instead of writing code."\n');

    } catch (error) {
        console.error('\n❌ Compilation Error:', error);
        process.exit(1);
    }
  });

program.parse();
