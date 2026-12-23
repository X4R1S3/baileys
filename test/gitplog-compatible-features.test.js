import test from 'node:test';
import assert from 'node:assert/strict';
import {
  A2UI_BASIC_COMPONENTS,
  META_A2UI_DEFAULT_CATALOG,
  MetaA2UI,
  buildMetaA2UICatalogId,
  metaA2UIComponent,
  prepareMetaA2UIMessage,
} from '../lib/index.js';
import { CodyV2VoipClient, codyV2Boolean } from '../lib/Call/cody-v2.mjs';

test('X4R1S3 Meta A2UI helpers build a validated rich response', () => {
  assert.equal(META_A2UI_DEFAULT_CATALOG, 5);
  assert.match(buildMetaA2UICatalogId(), /\/v5\/catalog\.json$/);
  assert.ok(A2UI_BASIC_COMPONENTS.includes('Text'));
  assert.deepEqual(metaA2UIComponent('Text', { text: 'hello' }, { id: 'greeting' }), {
    id: 'greeting',
    component: 'Text',
    text: 'hello',
  });
  const message = prepareMetaA2UIMessage({
    name: 'Greeting',
    content: { id: 'body', component: 'Text', text: 'hello' },
    fallbackText: 'hello',
  });
  const rich = message.botForwardedMessage.message.richResponseMessage;
  const decoded = JSON.parse(Buffer.from(rich.unifiedResponse.data, 'base64').toString());
  assert.equal(decoded.sections[0].view_model.primitive.format, 'a2ui/1.0');
  assert.match(decoded.sections[0].view_model.primitive.ui_json, /updateComponents/);
});

test('MetaA2UI builder sends through an existing relay client', async () => {
  const relayed = [];
  const client = {
    user: { id: '123@s.whatsapp.net' },
    relayMessage: async (jid, message, options) => {
      relayed.push({ jid, message, options });
    },
  };
  const result = await new MetaA2UI(client).text('X4R1S3').send('456@s.whatsapp.net', { messageId: 'meta-test' });
  assert.equal(result.key.id, 'meta-test');
  assert.equal(relayed.length, 1);
  assert.equal(relayed[0].jid, '456@s.whatsapp.net');
});

test('Cody V2 compatibility wrapper validates config and boolean parsing', () => {
  assert.equal(codyV2Boolean('yes'), true);
  assert.equal(codyV2Boolean('off', true), false);
  assert.throws(() => new CodyV2VoipClient({}), /existing CODY socket/i);
});
