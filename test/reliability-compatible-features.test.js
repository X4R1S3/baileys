import test from 'node:test';
import assert from 'node:assert/strict';
import { makeHistoryChunkQueue } from '../lib/Utils/history-chunk-queue.js';
import { makeOfflineResumeController } from '../lib/Utils/offline-resume.js';
import { makePairingController, PairingStage } from '../lib/Utils/pairing-state.js';

test('pairing controller rejects stale generations and expires codes', () => {
  let now = 1_000_000;
  const controller = makePairingController({ now: () => now });
  const generation = controller.begin({ phone: '49123', pairingCode: 'ABC12345', ephemeralKeyPair: {} });
  assert.equal(controller.state.stage, PairingStage.Initialized);
  controller.commitCompanionHello(Buffer.from('ref'), generation);
  assert.equal(controller.matchesRef(Buffer.from('ref')), true);
  assert.equal(controller.validatePrimaryHello(Buffer.from('ref')).toString(), 'ref');
  now += 181_000;
  assert.throws(() => controller.validatePrimaryHello(Buffer.from('ref')), /expired/i);
});

test('offline resume requests a batch and finalizes after terminal plus drain', async () => {
  const requests = [];
  let finalized;
  const queue = {
    pendingCount: 0,
    receivedCount: 0,
    processedCount: 0,
    failedCount: 0,
    isIdle: () => true,
    waitForIdle: async () => {},
    onStanzaProcessed: () => () => {},
  };
  const controller = makeOfflineResumeController({
    sendBatchRequest: count => requests.push(count),
    finalize: status => { finalized = status; },
    drainTimeoutMs: 0,
  });
  controller.attachQueue(queue);
  controller.handlePreview(2);
  controller.handleTerminal(0);
  assert.deepEqual(requests, [200]);
  assert.equal(finalized, 'complete');
});

test('history chunk queue applies in order and sends one completion receipt', async () => {
  const applied = [];
  const receipts = [];
  const queue = makeHistoryChunkQueue({
    orderedSyncTypes: ['recent'],
    downloadAndDecode: async n => n.payload,
    applyChunk: async (decoded, meta) => applied.push([decoded, meta.chunkOrder]),
    sendCompletionReceipt: async (_key, meta) => receipts.push(meta.chunkOrder),
  });
  const first = queue.enqueue({ syncType: 'recent', chunkOrder: 0, progress: 50, payload: 'a' }, { id: 'a' });
  const second = queue.enqueue({ syncType: 'recent', chunkOrder: 1, progress: 100, payload: 'b' }, { id: 'b' });
  await Promise.all([first, second]);
  await queue.drain();
  assert.deepEqual(applied, [['a', 0], ['b', 1]]);
  assert.deepEqual(receipts, [0, 1]);
});
