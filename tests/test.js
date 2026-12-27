import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getTot, medaille, winnaar, gemiddelde, aantalGeslaagden } from '../lib/calculations.js';

const players = JSON.parse(readFileSync(new URL('../scores.json', import.meta.url), 'utf8'));

const checks = [
  ['total adds the two rounds', () => assert.equal(getTot({ r1: 17, r2: 18 }), 35)],
  ['a missed round counts as zero', () => assert.equal(getTot({ r1: 18, r2: null }), 18)],
  ['20 points passes and 19 does not', () => assert.equal(aantalGeslaagden([
    { r1: 10, r2: 10 },
    { r1: 9, r2: 10 },
  ]), 1)],
  ['the current scores have 7 passes among 10 players', () => {
    assert.equal(aantalGeslaagden(players), 7);
    assert.equal(players.length, 10);
  }],
  ['34 points earns silver, below the gold threshold', () => assert.equal(medaille(34), 'zilver')],
  ['35 points earns gold', () => assert.equal(medaille(35), 'goud')],
  ['29 points earns bronze, below the silver threshold', () => assert.equal(medaille(29), 'brons')],
  ['30 points earns silver', () => assert.equal(medaille(30), 'zilver')],
  ['24 points earns no medal, below the bronze threshold', () => assert.equal(medaille(24), '')],
  ['25 points earns bronze', () => assert.equal(medaille(25), 'brons')],
  ['the player with the highest total wins', () => assert.equal(winnaar([
    { naam: 'A', r1: 10, r2: 10 },
    { naam: 'B', r1: 17, r2: 18 },
  ]).naam, 'B')],
  ['a tie is decided by round two', () => assert.equal(winnaar([
    { naam: 'A', r1: 18, r2: 17 },
    { naam: 'B', r1: 16, r2: 19 },
  ]).naam, 'B')],
  ['an exact tie keeps the first player', () => assert.equal(winnaar([
    { naam: 'A', r1: 18, r2: 17 },
    { naam: 'B', r1: 18, r2: 17 },
  ]).naam, 'A')],
  ['the average uses every player and treats a missed round as zero', () => assert.equal(gemiddelde([
    { r1: 17, r2: 18 },
    { r1: 18, r2: null },
    { r1: 10, r2: 10 },
  ]), 73 / 3)],
  ['the average of the current scores uses all 10 players', () => assert.equal(gemiddelde(players), 24.9)],
  ['an empty list has an average of zero', () => assert.equal(gemiddelde([]), 0)],
];

let failures = 0;
for (const [name, check] of checks) {
  try {
    check();
    console.log(`OK: ${name}`);
  } catch (error) {
    failures++;
    console.error(`FOUT: ${name}`);
    console.error(error.message);
  }
}

if (failures > 0) process.exitCode = 1;
else console.log(`Alle ${checks.length} tests geslaagd.`);
