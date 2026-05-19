#!/usr/bin/env node
const { Command } = require('commander');
const path = require('path');
const SemanticParserV3 = require('../core/semantic-parser-v3');
const ReactEngine = require('../core/engines/react-engine');

const program = new Command();

program
  .name('mark')
  .description('Mark Framework v3.0.0: Fullstack AI-Native Framework')
  .version('3.0.0');

program.command('build')
  .description('Build a complex fullstack application from markdown')
  .argument('[projectDir]', 'Project directory', './example')
  .option('-o, --output <dir>', 'Output directory', './dist')
  .action(async (projectDir, options) => {
    const fullProjectPath = path.resolve(projectDir);
    const fullOutputPath = path.resolve(options.output);

    console.log('\n🚀 Mark v3.0.0: Building Complex System...');
    
    try {
        const parser = new SemanticParserV3();
        console.log('🧠 Constructing Unified AppGraph...');
        const appGraph = await parser.parseProject(fullProjectPath);
        
        console.log('⚛️ Generating React/Vite Frontend...');
        const reactEngine = new ReactEngine(appGraph, fullOutputPath);
        await reactEngine.generate();

        console.log('\n✨ Build Complete! Your complex system is ready in: ' + fullOutputPath);
        console.log('💡 Tip: Run "npm install && npm run dev" in the frontend folder to start.\n');

    } catch (error) {
        console.error('\n❌ Build Failed:', error);
        process.exit(1);
    }
  });

program.parse();
