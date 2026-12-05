/**
 * CODY V2 same-socket VoIP orchestration for Plogme.
 *
 * This controller does not create a second Baileys client or authentication
 * directory. It wraps the existing Plogme VoipClient and keeps the call
 * lifecycle in the same CODY WhatsApp session.
 *
 * Based on @crysnovax/baileys by Crysnovax.
 */
import { EventEmitter } from 'node:events';
import { VoipClient } from './index.mjs';

const asBoolean = (value, fallback = false) => {
  if (value === undefined || value === null || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).trim().toLowerCase());
};

export class AstralenaV3VoipClient extends EventEmitter {
  #client;
  #config;
  #bound = false;
  #activeCalls = new Map();
  #onIncoming;
  #onEnded;

  constructor(config = {}) {
    super();
    if (!config.sock) {
      throw new Error('AstralenaV3VoipClient requires the existing Astralena socket as { sock }.');
    }
    this.#config = { ...config };
    this.#client = config.client || new VoipClient(config);
    this.#onIncoming = info => this.#handleIncoming(info);
    this.#onEnded = info => this.#handleEnded(info);
  }

  get client() { return this.#client; }
  get activeCalls() { return [...this.#activeCalls.values()]; }

  async connect() {
    this.#client.on('incomingCall', this.#onIncoming);
    this.#client.on('incomingCallEnded', this.#onEnded);
    this.#bound = true;
    try {
      await this.#client.connect();
      this.emit('ready', { client: this.#client });
      return this;
    } catch (error) {
      this.disconnectListeners();
      throw error;
    }
  }

  async disconnect() {
    this.disconnectListeners();
    await this.#client.disconnect();
    this.#activeCalls.clear();
  }

  disconnectListeners() {
    if (!this.#bound) return;
    this.#client.off('incomingCall', this.#onIncoming);
    this.#client.off('incomingCallEnded', this.#onEnded);
    this.#bound = false;
  }

  answerIncomingCall(callId, options = {}) {
    return this.#client.answerIncomingCall(callId, options);
  }

  rejectIncomingCall(callId) {
    return this.#client.rejectIncomingCall(callId);
  }

  #handleIncoming(info) {
    this.emit('incomingCall', info);
    const autoAnswer = this.#config.autoAnswer ?? asBoolean(process.env.ASTRALENAV3_VOIP_AUTO_ANSWER, false);
    if (!autoAnswer || info?.isVideo && this.#config.answerVideo !== true) return;
    void this.answerIncomingCall(info.callId, this.#config.answerOptions || {})
      .then(call => {
        this.#activeCalls.set(info.callId, call);
        call.once('ended', () => this.#activeCalls.delete(info.callId));
        this.emit('callAnswered', call, info);
      })
      .catch(error => this.emit('answerError', error, info));
  }

  #handleEnded(info) {
    if (info?.callId) this.#activeCalls.delete(info.callId);
    this.emit('incomingCallEnded', info);
  }
}

export const createAstralenaV3VoipClient = config => new AstralenaV3VoipClient(config);

export { asBoolean as astralenaV3Boolean };
