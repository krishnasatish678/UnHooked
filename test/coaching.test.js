import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCoachRequest, parseCoachResponse, validateCheckIn } from '../src/server/coaching.js';

const valid = { habit: 'Endless scrolling', intensity: 'High', trigger: 'I just finished work', feeling: 'Restless', goal: 'Read for ten minutes' };
test('accepts a complete check-in', () => assert.equal(validateCheckIn(valid).habit, 'Endless scrolling'));
test('rejects unknown habit values', () => assert.throws(() => validateCheckIn({ ...valid, habit: 'Anything' }), /Choose a habit/));
test('coach request requires structured JSON output', () => assert.equal(buildCoachRequest(valid).generationConfig.responseMimeType, 'application/json'));
test('accepts a complete model response', () => assert.equal(parseCoachResponse('{"opening":"You paused.","insight":"Transition.","intervention":{"title":"Tea","minutes":3,"steps":["Stand"]},"fallback":"Move phone.","checkInQuestion":"How was it?"}').intervention.title, 'Tea'));
