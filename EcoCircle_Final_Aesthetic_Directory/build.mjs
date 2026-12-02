import {build} from 'vite';import ts from 'typescript';import fs from 'node:fs';
fs.mkdirSync('compiled',{recursive:true});fs.writeFileSync('compiled/api.mjs',ts.transpileModule(fs.readFileSync('app/server.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText);await build();
