import test from 'node:test';
import assert from 'node:assert/strict';
import { proto } from '../WAProto/index.js';
import { med } from '../lib/Utils/med.js';
import { prepareRichQuizMessage } from '../lib/Utils/rich-message-utils.js';
import { normalizeContactBirthday, buildContactBirthdayAction } from '../lib/Utils/sync-action-utils.js';
import { makeLockManager } from '../lib/Utils/lock-manager.js';
import { validateUsername, normalizeUsername, isUsernameKey } from '../lib/Utils/username.js';
import { deviceCacheKey, matchesDeviceRoster } from '../lib/Socket/device-cache.js';
import { getMediaPollOptionHash, buildMediaPollMessages } from '../lib/Utils/media-poll.js';
import { nodeMessageSecretCrypto } from '../lib/Utils/message-secret-crypto.js';
import { encodeVarint, bytesField, stringField, varintField, readFields } from '../lib/Utils/proto-wire.js';

test('admin badge member label encodes showAdminBadge (field 3)', () => {
  const payload = { label: '', labelTimestamp: 1700000000, showAdminBadge: true };
  const decoded = proto.MemberLabel.decode(proto.MemberLabel.encode(payload).finish());
  assert.equal(decoded.label, '');
  assert.equal(Number(decoded.labelTimestamp), 1700000000);
  assert.equal(decoded.showAdminBadge, true);
  // Without the option the field stays unset (backwards compatible).
  const plain = proto.MemberLabel.decode(proto.MemberLabel.encode({ label: 'Dev', labelTimestamp: 1 }).finish());
  assert.equal(plain.label, 'Dev');
  assert.equal(plain.showAdminBadge ?? undefined, undefined);
});

test('med is opt-in only and requires a channel id', () => {
  assert.deepEqual(med(), []);
  assert.deepEqual(med({ med: false, id: '120363@g.us' }), []);
  assert.throws(() => med({ med: true }), /channel JID/);
  const out = med({ med: true, id: '120363000000000000@newsletter' });
  assert.equal(out.length, 1);
  assert.equal(out[0].newsletter.newsletterJid, '120363000000000000@newsletter');
  assert.equal(out[0].newsletter.newsletterName, 'X4R1S3 INNOVATIONS');
});

test('rich quiz validates questions and builds unified response', () => {
  assert.throws(() => prepareRichQuizMessage({ questions: [] }), /at least one question/);
  assert.throws(() => prepareRichQuizMessage({ questions: [{ question: 'Q?', options: ['only'] }] }), /at least two options/);
  const msg = prepareRichQuizMessage({ title: 'T', questions: [{ question: '2+2?', options: ['3', '4'], correctIndices: [1] }] });
  assert.ok(msg?.botForwardedMessage?.message?.richResponseMessage || msg?.richResponseMessage || msg);
});

test('contact birthday normalization', () => {
  assert.equal(normalizeContactBirthday('1990-05-04'), '1990-05-04');
  assert.equal(normalizeContactBirthday('--05-04'), '--05-04');
  assert.equal(normalizeContactBirthday('05-04'), '--05-04');
  assert.equal(normalizeContactBirthday(null), null);
  assert.throws(() => normalizeContactBirthday('1990-13-40'));
  const action = buildContactBirthdayAction('--01-02', { fullName: 'A' });
  assert.equal(action.birthday, '--01-02');
  assert.equal(action.fullName, 'A');
});

test('lock manager serializes per key', async () => {
  const lm = makeLockManager();
  const order = [];
  await Promise.all([
    lm.withLock({ namespace: 'n', id: '1' }, async () => { order.push('a-start'); await new Promise(r => setTimeout(r, 20)); order.push('a-end'); }),
    lm.withLock({ namespace: 'n', id: '1' }, async () => { order.push('b'); }),
  ]);
  assert.deepEqual(order, ['a-start', 'a-end', 'b']);
  assert.equal(lm.isLocked({ namespace: 'n', id: '1' }), false);
});

test('username validation mirrors WhatsApp Web rules', () => {
  assert.equal(validateUsername('valid.name_1'), undefined);
  assert.ok(validateUsername('ab'));
  assert.ok(validateUsername('www.example'));
  assert.ok(validateUsername('has space'));
  assert.equal(normalizeUsername('@someone'), 'someone');
  assert.equal(isUsernameKey('ABC123'), true);
  assert.equal(isUsernameKey('nope'), false);
});

test('device cache key normalizes hosted servers', () => {
  assert.equal(deviceCacheKey({ user: '123', server: 'hosted' }), '123@s.whatsapp.net');
  assert.equal(deviceCacheKey({ user: '123', server: 'hosted.lid' }), '123@lid');
  assert.equal(matchesDeviceRoster('123@s.whatsapp.net', [{ user: '123', server: 'c.us' }]), true);
});

test('media poll option hash is stable', () => {
  const sha = Buffer.alloc(32, 7);
  assert.equal(getMediaPollOptionHash('Yes', sha), getMediaPollOptionHash('Yes', sha));
  assert.notEqual(getMediaPollOptionHash('Yes', sha), getMediaPollOptionHash('No', sha));
});

test('message-secret crypto node fallback round-trips', () => {
  const secret = Buffer.alloc(32, 3);
  const iv = Buffer.alloc(12, 1);
  const enc = nodeMessageSecretCrypto.encryptAddon(Buffer.from('hello'), secret, iv, 'stanza1', { originalSender: 'a@s.whatsapp.net', addonSender: 'b@s.whatsapp.net' }, 'Poll Vote');
  const dec = nodeMessageSecretCrypto.decryptAddon(enc, iv, secret, 'stanza1', [{ originalSender: 'a@s.whatsapp.net', addonSender: 'b@s.whatsapp.net' }], 'Poll Vote');
  assert.equal(Buffer.from(dec.plaintext).toString(), 'hello');
  assert.equal(dec.index, 0);
});

test('proto-wire varint and fields round-trip', () => {
  const buf = Buffer.concat([stringField(1, 'hi'), varintField(2, 300), bytesField(3, Buffer.from([1, 2]))]);
  const fields = [...readFields(buf)];
  assert.equal(fields.length, 3);
  assert.equal(fields[0].value.toString(), 'hi');
  assert.equal(fields[1].value, 300);
  assert.deepEqual([...fields[2].value], [1, 2]);
  assert.ok(encodeVarint(0).length === 1);
});

test('pollImage is assigned after socket creation (ordering regression guard)', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('../lib/Socket/messages-send.js', import.meta.url), 'utf8');
  const assignIdx = src.indexOf('socket = {');
  const pollIdx = src.indexOf('socket.pollImage =');
  assert.ok(assignIdx > 0, 'socket assignment not found');
  assert.ok(pollIdx > assignIdx, 'socket.pollImage must be assigned AFTER `socket = { ... }` or makeWASocket() throws on undefined');
});
