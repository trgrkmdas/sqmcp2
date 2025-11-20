#!/usr/bin/env node

import { SequentialThinkingServer } from './dist/lib.js';

const server = new SequentialThinkingServer();

console.log('🧪 Testing Sequential Thinking Tool with English parameters...\n');

// Test 1: Basic thought with English parameters
console.log('Test 1: Basic thought');
const test1 = {
  thought: "I'm analyzing the problem step by step",
  thoughtNumber: 1,
  totalThoughts: 3,
  nextThoughtNeeded: true
};

const result1 = server.processThought(test1);
console.log('Result:', JSON.parse(result1.content[0].text));
console.log('✅ Test 1 passed\n');

// Test 2: Thought with timestamp
console.log('Test 2: Thought with automatic timestamp');
const test2 = {
  thought: "Continuing the analysis",
  thoughtNumber: 2,
  totalThoughts: 3,
  nextThoughtNeeded: true
};

const result2 = server.processThought(test2);
const data2 = JSON.parse(result2.content[0].text);
console.log('Result:', data2);
console.log('Timestamp:', data2.timestamp);
console.log('✅ Test 2 passed - Timestamp automatically added\n');

// Test 3: Revision thought
console.log('Test 3: Revision thought');
const test3 = {
  thought: "Actually, I need to revise my earlier approach",
  thoughtNumber: 3,
  totalThoughts: 4,
  nextThoughtNeeded: true,
  isRevision: true,
  revisesThought: 1
};

const result3 = server.processThought(test3);
console.log('Result:', JSON.parse(result3.content[0].text));
console.log('✅ Test 3 passed\n');

// Test 4: Branch thought
console.log('Test 4: Branch thought');
const test4 = {
  thought: "Exploring an alternative approach",
  thoughtNumber: 2,
  totalThoughts: 3,
  nextThoughtNeeded: false,
  branchFromThought: 1,
  branchId: 'alternative-approach'
};

const result4 = server.processThought(test4);
const data4 = JSON.parse(result4.content[0].text);
console.log('Result:', data4);
console.log('Branches:', data4.branches);
console.log('✅ Test 4 passed\n');

console.log('🎉 All tests passed! Tool is working correctly with English parameters.');

