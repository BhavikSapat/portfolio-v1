import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatTelegramCommentMessage,
  getCommentQueueWindow,
  getRotationPageCount,
  getSlidingCommentWindow,
  getSlidingStepCount,
  getVisibleCommentWindow,
  validateAdminCommentInput,
  validateVisitorSubmission,
} from './commentsLogic';

test('getVisibleCommentWindow filters disabled comments and caps at max 2 while rotating cleanly', () => {
  const items = [
    { id: '1', enabled: true },
    { id: '2', enabled: false },
    { id: '3', enabled: true },
    { id: '4', enabled: true },
  ];

  // Disabled item '2' is never included; enabled list is ['1', '3', '4']
  assert.deepEqual(
    getVisibleCommentWindow(items, 0, 2).map((x) => x.id),
    ['1', '3']
  );
  assert.deepEqual(
    getVisibleCommentWindow(items, 1, 2).map((x) => x.id),
    ['4', '1']
  );
  assert.equal(getRotationPageCount(3, 2), 2);
  assert.equal(getRotationPageCount(0, 2), 0);
});

test('getSlidingCommentWindow advances one comment per step so the bottom comment moves to first place', () => {
  const items = [
    { id: '1', enabled: true },
    { id: '2', enabled: false },
    { id: '3', enabled: true },
    { id: '4', enabled: true },
  ];

  assert.deepEqual(
    getSlidingCommentWindow(items, 0, 2).map((x) => x.id),
    ['1', '3']
  );
  // Transition window includes outgoing ('1'), promoted ('3'), and incoming ('4')
  assert.deepEqual(
    getSlidingCommentWindow(items, 0, 3).map((x) => x.id),
    ['1', '3', '4']
  );
  // Step 1 promotes '3' to first place and '4' to second place
  assert.deepEqual(
    getSlidingCommentWindow(items, 1, 2).map((x) => x.id),
    ['3', '4']
  );
  // Step 2 promotes '4' to first place and wraps '1' to second place
  assert.deepEqual(
    getSlidingCommentWindow(items, 2, 2).map((x) => x.id),
    ['4', '1']
  );
  assert.equal(getSlidingStepCount(3), 3);
  assert.equal(getSlidingStepCount(0), 0);
});

test('getCommentQueueWindow maintains persistent FIFO queue slots with exiting and waiting items', () => {
  const items = [
    { id: 'a', enabled: true },
    { id: 'b', enabled: false },
    { id: 'c', enabled: true },
    { id: 'd', enabled: true },
  ];

  // At queueIndex 0: 'a' at pos 0, 'c' at pos 1, 'd' waiting at pos 2
  assert.deepEqual(
    getCommentQueueWindow(items, 0, 2).map((e) => ({ id: e.comment.id, abs: e.absIndex, pos: e.pos })),
    [
      { id: 'a', abs: 0, pos: 0 },
      { id: 'c', abs: 1, pos: 1 },
      { id: 'd', abs: 2, pos: 2 },
    ]
  );

  // At queueIndex 1: abs 0 exits (-1), abs 1 moves to top (0), abs 2 moves to bottom (1), abs 3 waits (2)
  assert.deepEqual(
    getCommentQueueWindow(items, 1, 2).map((e) => ({ id: e.comment.id, abs: e.absIndex, pos: e.pos })),
    [
      { id: 'a', abs: 0, pos: -1 },
      { id: 'c', abs: 1, pos: 0 },
      { id: 'd', abs: 2, pos: 1 },
      { id: 'a', abs: 3, pos: 2 },
    ]
  );

  // When <= 2 enabled comments exist, returns static slots with no queue overflow
  const twoItems = [
    { id: 'a', enabled: true },
    { id: 'c', enabled: true },
  ];
  assert.deepEqual(
    getCommentQueueWindow(twoItems, 3, 2).map((e) => ({ id: e.comment.id, abs: e.absIndex, pos: e.pos })),
    [
      { id: 'a', abs: 0, pos: 0 },
      { id: 'c', abs: 1, pos: 1 },
    ]
  );
});

test('getCommentQueueWindow supports showing 3 comments at a time and queuing on 4+ items', () => {
  const threeEnabled = [
    { id: '1', enabled: true },
    { id: '2', enabled: true },
    { id: '3', enabled: true },
  ];
  assert.deepEqual(
    getCommentQueueWindow(threeEnabled, 0, 3).map((e) => ({ id: e.comment.id, abs: e.absIndex, pos: e.pos })),
    [
      { id: '1', abs: 0, pos: 0 },
      { id: '2', abs: 1, pos: 1 },
      { id: '3', abs: 2, pos: 2 },
    ]
  );

  const fourEnabled = [
    { id: '1', enabled: true },
    { id: '2', enabled: true },
    { id: '3', enabled: true },
    { id: '4', enabled: true },
  ];
  assert.deepEqual(
    getCommentQueueWindow(fourEnabled, 1, 3).map((e) => ({ id: e.comment.id, abs: e.absIndex, pos: e.pos })),
    [
      { id: '1', abs: 0, pos: -1 },
      { id: '2', abs: 1, pos: 0 },
      { id: '3', abs: 2, pos: 1 },
      { id: '4', abs: 3, pos: 2 },
      { id: '1', abs: 4, pos: 3 },
    ]
  );
});

test('getVisibleCommentWindow returns empty array when no comments are enabled', () => {
  const items = [
    { id: '1', enabled: false },
    { id: '2', enabled: false },
  ];
  assert.deepEqual(getVisibleCommentWindow(items, 0, 2), []);
  assert.deepEqual(getSlidingCommentWindow(items, 0, 2), []);
});

test('validateVisitorSubmission supports named and anonymous submissions and rejects invalid inputs', () => {
  const missingName = validateVisitorSubmission({
    anonymous: false,
    name: '  ',
    message: 'Clean design work!',
    emoji: '🚀',
  });
  assert.equal(missingName.valid, false);
  assert.ok(missingName.errors.name);

  const validAnon = validateVisitorSubmission({
    anonymous: true,
    name: '',
    message: 'Loved the 3D monogram motion.',
    emoji: '✨',
  });
  assert.equal(validAnon.valid, true);
  assert.equal(validAnon.sanitized.anonymous, true);
  assert.equal(validAnon.sanitized.name, 'Anonymous');
  assert.equal(validAnon.sanitized.emoji, '✨');

  const honeypotTriggered = validateVisitorSubmission({
    anonymous: true,
    name: '',
    message: 'Legit looking spam message',
    emoji: '',
    honeypot: 'http://spam.invalid',
  });
  assert.equal(honeypotTriggered.valid, false);
});

test('formatTelegramCommentMessage includes visitor name/anonymous status, emoji, and message', () => {
  const named = formatTelegramCommentMessage({
    anonymous: false,
    name: 'Aarav',
    message: 'Great attention to detail across your projects.',
    emoji: '🔥',
  });
  assert.ok(named.includes('Visitor: Aarav (Named)'));
  assert.ok(named.includes('Emoji: 🔥'));
  assert.ok(named.includes('Great attention to detail across your projects.'));

  const anon = formatTelegramCommentMessage({
    anonymous: true,
    name: 'Ignored',
    message: 'Clean UI!',
    emoji: '',
  });
  assert.ok(anon.includes('Visitor: Anonymous'));
  assert.ok(anon.includes('Emoji: None'));
  assert.ok(anon.includes('Clean UI!'));
});

test('validateAdminCommentInput enforces category and message bounds', () => {
  const invalidMsg = validateAdminCommentInput({
    name: 'Riya',
    message: 'Hi',
    emoji: '👏',
    avatarCategory: 'female-developer',
    avatarId: 'woman-simple',
    enabled: true,
  });
  assert.equal(invalidMsg.valid, false);
  assert.ok(invalidMsg.errors.message);

  const valid = validateAdminCommentInput({
    name: 'Riya',
    message: 'Impressive portfolio craftsmanship.',
    emoji: '👏',
    avatarCategory: 'female-developer',
    avatarId: 'woman-simple',
    enabled: true,
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.sanitized.avatarCategory, 'female-developer');
  assert.equal(valid.sanitized.avatarId, 'woman-simple');
});
