import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
for(const file of ['server.mjs','app/server.ts','compiled/api.mjs','client/App.jsx','dist/index.html','.env.example'])assert.ok(fs.existsSync(file),`Missing ${file}`);
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
assert.ok(pkg.dependencies.mongodb,'mongodb dependency missing');
const env=fs.readFileSync('.env.example','utf8');
for(const key of ['MONGODB_URI','MONGODB_DB','ADMIN_EMAIL','ADMIN_PASSWORD'])assert.ok(env.includes(key+'='),`Missing ${key}`);
assert.ok(!env.includes('DATA_DIR='),'Legacy DATA_DIR should not be required');
const server=fs.readFileSync('server.mjs','utf8');
assert.ok(server.includes("from 'mongodb'"),'Server is not using MongoDB');
assert.ok(server.includes('GridFSBucket'),'Image storage is not using MongoDB GridFS');
assert.ok(!server.includes('node:sqlite'),'Legacy SQLite import remains');
for(const file of ['server.mjs','compiled/api.mjs']){const r=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});assert.equal(r.status,0,r.stderr)}
console.log('PASS: MongoDB persistence source, GridFS uploads, environment contract, compiled API, and server syntax.');
