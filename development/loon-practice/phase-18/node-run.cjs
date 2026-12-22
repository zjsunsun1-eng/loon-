'use strict';
// Node VM isolates the same standalone source from Node module globals.
const fs = require('node:fs');
const vm = require('node:vm');
const files = process.argv.slice(2);
if (!files.length) throw Error('usage: node node-run.cjs ADAPTER.js CASES.js');
const context = vm.createContext({});
let result;
for (const file of files) result = vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file, timeout: 3000 });
if (typeof result !== 'string') throw Error('Expected JSON text result');
console.log(result);
