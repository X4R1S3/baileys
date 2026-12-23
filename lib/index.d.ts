/**
 * @X4R1S3
 *
 * File: lib/index.d.ts
 * About: Index.d module for the X4R1S3 WhatsApp protocol client.
 * Important exports: WAMessageKey, StatusOptions, PollVoteEvent, StatusContent, GroupStatusContent, StatusPrivacyList, StatusCustomList, BroadcastListQuota; …
 * Directions: Import the listed exports and preserve protocol, validation, and compatibility invariants when modifying.
 *
 * Copyright and attribution notice.
 * Do not copy, reproduce, redistribute, modify, or create derivative works
 * from this source without explicit written permission.
 */
export const CallState: {
    readonly Idle: 0;
    readonly Calling: 1;
    readonly PreacceptReceived: 2;
    readonly ReceivedCall: 3;
    readonly AcceptSent: 4;
    readonly AcceptReceived: 5;
    readonly Active: 6;
    readonly ActiveElsewhere: 7;
    readonly Ending: 13;
};
export type CallState = (typeof CallState)[keyof typeof CallState];

export interface VoipAutoRecordingOptions {
    /** Required destination directory; no recording occurs unless this is configured. */
    directory: string;
    /** Maximum queued audio bytes per WAV track (default 2 MiB). */
    maxQueuedBytes?: number;
}
export interface CallRecordingFiles {
    inbound: string;
    outbound: string;
}
export interface CallRecordingResult {
    callId: string;
    startedAt: Date;
    endedAt: Date;
    sampleRate: number;
    channels: number;
    formats: {
        inbound: { sampleRate: number; channels: number };
        outbound: { sampleRate: number; channels: number };
    };
    files: CallRecordingFiles;
    bytesWritten: { inbound: number; outbound: number };
    complete: boolean;
    errors: Array<{ direction: 'inbound' | 'outbound'; error: string }>;
}
export interface CallRecordingError {
    callId: string;
    direction: 'inbound' | 'outbound' | 'both';
    error: Error;
}
export interface VoipResourceManifest {
    wasmUrl?: string;
    workerUrl?: string;
    wasmBinary?: Uint8Array | ArrayBuffer | ArrayBufferView;
    workerModulesCode?: string;
    loaderCode?: string;
    wasm?: { url?: string; bytes?: Uint8Array | ArrayBuffer | ArrayBufferView };
    worker?: { url?: string; code?: string };
    loader?: { code?: string };
}
export interface VoipResourceStatus {
    resourcesPath: string;
    wasm: boolean;
    worker: boolean;
    loader: boolean;
    complete: boolean;
    files: { wasm: string; worker: string; loader: string };
    source?: 'cache' | 'provider' | 'session' | 'runtime-package' | 'remote-url' | 'browser';
}
export interface VoipSessionResourceCapability {
    supported: boolean;
    method?: 'fetchVoipResources' | 'voipResources';
    reason?: string;
}
export type VoipResourceProvider = (context: { sock?: WASocket }) => VoipResourceManifest | Promise<VoipResourceManifest>;
export interface VoipResourceUrls {
    wasmUrl: string;
    workerUrl: string;
    loaderUrl?: string;
}
export interface EnsureVoipResourcesOptions {
    resourcesPath?: string;
    sock?: WASocket;
    resourceProvider?: VoipResourceProvider;
    runtimePackage?: string;
    resourceUrls?: VoipResourceUrls;
    debuggerUrl?: string;
    wasmId?: string;
    force?: boolean;
}
export class VoipResourceError extends Error {
    code: string;
    capabilities?: VoipSessionResourceCapability;
}
export const VOIP_RESOURCE_FILES: Readonly<{ wasm: string; worker: string; loader: string }>;
export function inspectVoipResources(resourcesPath?: string): VoipResourceStatus;
export function inspectSessionVoipResources(sock?: WASocket): VoipSessionResourceCapability;
export function ensureVoipResources(options?: EnsureVoipResourcesOptions): Promise<VoipResourceStatus>;
export function fetchVoipResourcesFromBrowser(options?: { debuggerUrl?: string; wasmId?: string }): Promise<VoipResourceManifest>;
export function fetchVoipResourcesFromUrls(urls: VoipResourceUrls): Promise<VoipResourceManifest>;
export function loadVoipResourcesFromPackage(packageName: string): Promise<VoipResourceManifest>;

export interface IncomingCallInfo {
    callId: string;
    peerJid: string;
    callerJid: string;
    isVideo: boolean;
}
export interface VoipClientEvents {
    incomingCall: [call: IncomingCallInfo];
    incomingCallEnded: [info: { callId: string; reason: string }];
    recordingStarted: [info: { callId: string; files: CallRecordingFiles }];
    recordingComplete: [result: CallRecordingResult];
    recordingError: [details: CallRecordingError];
    videoError: [details: { callId: string; error: Error }];
}

export interface VoipSdkConfig {
    /** Reuse a connected Baileys socket; this client will not close it on disconnect. */
    sock?: WASocket;
    /** Required only when creating a separate Baileys socket instead of supplying `sock`. */
    authDir?: string;
    /** Directory containing `assets/wasm/whatsapp.wasm` and `assets/wasm/worker-modules.js`. */
    resourcesPath?: string;
    wasmPath?: string;
    wasmBinary?: Uint8Array;
    workerModulesCode?: string;
    loaderCode?: string;
    /** Resolve missing resources before connecting; disabled by default. */
    autoFetchResources?: boolean;
    resourceProvider?: VoipResourceProvider;
    runtimePackage?: string;
    resourceUrls?: VoipResourceUrls;
    debuggerUrl?: string;
    wasmId?: string;
    /** Automatically record both audio directions for calls; omitted/false keeps recording disabled. */
    recording?: false | VoipAutoRecordingOptions;
}

export type VoipAudioSource = string | NodeJS.ReadableStream;
export interface VoipCallOptions {
    /** File path, `lavfi:<filter>`, or a Readable emitting little-endian Float32 PCM. */
    audioSource?: VoipAudioSource;
    /** Set true for outgoing video; requires videoSource. A supplied videoSource also enables video. */
    isVideo?: boolean;
    /** Async iterable of tightly packed NV12 frames for local video capture. */
    videoSource?: AsyncIterable<VoipVideoFrameInput>;
    /** Auto-hangup after this many milliseconds (default 120000). */
    durationMs?: number;
    /** Disable client-level automatic recording for this call. */
    recording?: false;
}
export interface VoipVideoFrameInput {
    /** NV12 bytes: Y plane followed by interleaved UV, exactly width * height * 1.5 bytes. */
    data: Uint8Array | ArrayBuffer | ArrayBufferView;
    width: number;
    height: number;
    /** Frame rate metadata, 1–60 (default 30). */
    fps?: number;
    /** WASM video format enum (default 0, NV12). */
    format?: number;
    orientation?: number;
    /** Timestamp in microseconds; defaults to current time. */
    timestamp?: number;
}
export interface VoipVideoFrame {
    userJid: string;
    frameBuffer: Uint8Array;
    width: number;
    height: number;
    orientation: number;
    format: number;
    timestamp: number;
    isKeyFrame: boolean;
}
export interface VoipCallEvents {
    ringing: [];
    connected: [];
    audio: [pcm: Float32Array];
    /** Decoded remote video frame bytes and metadata from the WASM callback. */
    videoFrame: [frame: VoipVideoFrame];
    videoError: [error: Error];
    ended: [reason: string];
    recordingComplete: [result: CallRecordingResult];
    recordingError: [details: CallRecordingError];
}
export type VoipVideoUpgradeResult = 'accepted' | 'rejected' | 'rejected_by_timeout' | 'timeout' | 'cancelled' | 'failed';
export class ActiveCall {
    readonly callId: string;
    readonly state: CallState;
    readonly direction: 'incoming' | 'outgoing';
    readonly isVideo: boolean;
    readonly peerJid: string;
    readonly recordingDone: Promise<CallRecordingResult | undefined>;
    end(): void;
    mute(muted: boolean): void;
    /** Queue interleaved Float32 PCM for playback on the active call. */
    writeAudio(pcm: Float32Array | ArrayBuffer | ArrayBufferView): void;
    /** Request local video on an active audio call; frames are sent only after acceptance. */
    requestVideoUpgrade(videoSource: AsyncIterable<VoipVideoFrameInput>): Promise<VoipVideoUpgradeResult>;
    waitForEnd(): Promise<string>;
    waitForRecording(): Promise<CallRecordingResult | undefined>;
    on<K extends keyof VoipCallEvents>(event: K, listener: (...args: VoipCallEvents[K]) => void): this;
    once<K extends keyof VoipCallEvents>(event: K, listener: (...args: VoipCallEvents[K]) => void): this;
    off<K extends keyof VoipCallEvents>(event: K, listener: (...args: VoipCallEvents[K]) => void): this;
}
/** Experimental 1:1 audio/video media client using WhatsApp Web's VoIP WASM stack. */
export class VoipClient {
    constructor(config: VoipSdkConfig);
    connect(): Promise<void>;
    call(phoneNumber: string, options?: VoipCallOptions): Promise<ActiveCall>;
    answerIncomingCall(callId: string, options?: VoipCallOptions): Promise<ActiveCall>;
    rejectIncomingCall(callId: string): void;
    disconnect(): Promise<void>;
    on<K extends keyof VoipClientEvents>(event: K, listener: (...args: VoipClientEvents[K]) => void): this;
    once<K extends keyof VoipClientEvents>(event: K, listener: (...args: VoipClientEvents[K]) => void): this;
    off<K extends keyof VoipClientEvents>(event: K, listener: (...args: VoipClientEvents[K]) => void): this;
}

export interface WAMessageKey {
    remoteJid?: string | null;
    fromMe?: boolean | null;
    id?: string | null;
    participant?: string | null;
}

export type GroupThemeScope = 'everyone' | 'me';

export interface GroupWallpaperOptions {
    /** 'everyone' publishes a group message; 'me' is rejected because no verified local-only operation exists. */
    scope?: GroupThemeScope;
    dimLevel?: number;
    mediaUploadTimeoutMs?: number;
    settingTimestampMs?: number;
    messageId?: string;
}

export interface GroupWallpaperResetOptions {
    /** 'everyone' publishes a group message; 'me' is rejected because no verified local-only operation exists. */
    scope?: GroupThemeScope;
    isDoodleEnabled?: boolean;
    settingTimestampMs?: number;
    messageId?: string;
}

export interface DirectChatWallpaperOptions {
    /** 'me' is rejected; WAProto has no per-chat You/Everyone scope field. */
    scope?: GroupThemeScope;
    dimLevel?: number;
    mediaUploadTimeoutMs?: number;
    settingTimestampMs?: number;
    messageId?: string;
}

export interface DirectChatWallpaperResetOptions {
    /** 'me' is rejected; WAProto has no per-chat You/Everyone scope field. */
    scope?: GroupThemeScope;
    isDoodleEnabled?: boolean;
    settingTimestampMs?: number;
    messageId?: string;
}

export interface ChatThemeResult {
    key: WAMessageKey;
    message: Record<string, unknown>;
    /** The stanza was written to the socket; this does not mean WhatsApp accepted or applied it. */
    submissionStatus: 'written';
    /** Always unconfirmed when this helper resolves; later negative ACKs are emitted as messages.update errors. */
    serverOutcome: 'unconfirmed';
}

export interface GroupWallpaperResult extends ChatThemeResult {}

export interface GroupColorSchemeOptions {
    /** Must be explicitly set to 'everyone'; 'me' is unsupported and does not fall back. */
    scope: GroupThemeScope;
    /** Required acknowledgement that preserving the omitted wallpaper field is not verified. */
    allowUnverifiedPartialUpdate: true;
    settingTimestampMs?: number;
    messageId?: string;
}

export interface DirectChatColorSchemeOptions {
    /** Must be explicitly set to 'everyone'; 'me' is rejected and scope is not serialized. */
    scope: GroupThemeScope;
    /** Required acknowledgement that preserving the omitted wallpaper field is not verified. */
    allowUnverifiedPartialUpdate: true;
    settingTimestampMs?: number;
    messageId?: string;
}

export function setGroupWallpaper(sock: WASocket, jid: string, image: Buffer | string | { url: string }, options?: GroupWallpaperOptions): Promise<GroupWallpaperResult>;
export function setGroupWallpaper(sock: WASocket, jid: string, image: null, options?: GroupWallpaperResetOptions): Promise<GroupWallpaperResult>;
/** Reset a group's wallpaper to the WhatsApp default for everyone in the group. */
export function resetGroupWallpaper(sock: WASocket, jid: string, options?: GroupWallpaperResetOptions): Promise<GroupWallpaperResult>;
/** Request a colorSchemeId-only group update. Requires explicit scope and opt-in to unverified partial-update semantics. */
export function setGroupColorScheme(sock: WASocket, jid: string, colorSchemeId: string, options: GroupColorSchemeOptions): Promise<GroupWallpaperResult>;
/** Upload and request a custom wallpaper for a one-to-one chat; protocol scope and server application remain unconfirmed. */
export function setDirectChatWallpaper(sock: WASocket, jid: string, image: Buffer | string | { url: string }, options?: DirectChatWallpaperOptions): Promise<ChatThemeResult>;
export function setDirectChatWallpaper(sock: WASocket, jid: string, image: null, options?: DirectChatWallpaperResetOptions): Promise<ChatThemeResult>;
/** Request the default wallpaper for a one-to-one chat; protocol scope and server application remain unconfirmed. */
export function resetDirectChatWallpaper(sock: WASocket, jid: string, options?: DirectChatWallpaperResetOptions): Promise<ChatThemeResult>;
/** Request a colorSchemeId-only direct-chat update; requires opt-in to unverified partial-update semantics. */
export function setDirectChatColorScheme(sock: WASocket, jid: string, colorSchemeId: string, options: DirectChatColorSchemeOptions): Promise<ChatThemeResult>;

export interface CFCMessageOptions {
    participant: string;
    timestamp: number;
    fromMe?: boolean;
    messageId?: string;
    pushName?: string;
    quoted?: string | CFCMessageEntry | Record<string, unknown>;
}

export interface CFCMessageEntry {
    key: WAMessageKey;
    message: Record<string, unknown>;
    messageTimestamp: number;
    participant: string;
    pushName?: string;
    addText(text: string, options: CFCMessageOptions): CFCMessageEntry;
    addImage(source: unknown, options: CFCMessageOptions & { caption?: string }): Promise<CFCMessageEntry>;
    addRaw(options: CFCMessageOptions & { message: Record<string, unknown> }): CFCMessageEntry;
    addReaction(emoji: string, options: CFCMessageOptions): CFCMessageEntry;
    send(groupJid: string, targetJid: string): Promise<CFCResult>;
    builder: CFCBuilder;
}

export interface CFCGroupHistoryMedia {
    mimetype: string;
    fileSha256: Uint8Array;
    mediaKey: Uint8Array;
    fileEncSha256: Uint8Array;
    directPath: string;
    mediaKeyTimestamp: number;
}

export interface CFCGroupHistoryMetadata {
    historyReceivers: string[];
    nonHistoryReceivers: string[];
    messageCount: number;
    oldestMessageTimestampInWindow: number;
    oldestMessageTimestampInBundle: number;
}

export interface CFCResult {
    id: string;
    key?: WAMessageKey;
    group: string;
    target: string;
    messages: number;
    reactions: number;
    media: CFCGroupHistoryMedia;
    metadata: CFCGroupHistoryMetadata;
    encodedBytes: number;
    compressedBytes: number;
}

export type StatusFont = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface StatusOptions {
    /** Users allowed to receive the status. At least one valid user JID is required. */
    statusJidList: string[];
    /** Hex, named, or ARGB status background color. */
    backgroundColor?: string | number;
    font?: StatusFont;
    messageId?: string;
    additionalAttributes?: Record<string, string>;
    additionalNodes?: unknown[];
}

export interface PollVoteEvent {
    pollUpdateMessageKey: WAMessageKey;
    pollCreationMessageKey: WAMessageKey;
    vote: unknown;
    voterJid?: string;
    pollCreatorJid?: string;
    selectedOptions: string[];
    selectedOptionHashes: string[];
    unselectedOptions: string[];
    senderTimestampMs?: number;
}

export interface StatusContent {
    /** Convenience flag; alternatively send to `status@broadcast`. */
    status?: true;
    statusJidList?: string[];
    backgroundColor?: string | number;
    font?: StatusFont;
    text?: string;
    image?: unknown;
    video?: unknown;
    audio?: unknown;
    caption?: string;
    mimetype?: string;
    ptt?: boolean;
    seconds?: number;
    waveform?: Uint8Array;
    [key: string]: unknown;
}

export interface DraftMessageSyncInput {
    chatJid: string;
    altChatJid?: string;
    action: number;
    editTimestampMs: number;
    draft?: Record<string, unknown>;
    clearReason?: number;
}
export interface ConversationDraftInput {
    content: Record<string, unknown>;
    editTimestampMs: number | bigint | string;
    editorDeviceId?: number;
}
export interface GroupMembershipFormQuestion {
    text: string;
    [key: string]: unknown;
}
export interface GroupMembershipFormInput {
    questions: GroupMembershipFormQuestion[];
    memberTagPrompt?: string;
    schemaVersion?: number;
}
export interface GroupMembershipFormSubmissionInput {
    questionAnswers?: Array<{ question: GroupMembershipFormQuestion; answer: string; [key: string]: unknown }>;
    memberTagAnswer?: { prompt: string; memberTag: string; [key: string]: unknown };
    schemaVersion?: number;
}
export interface StatusTemplateAttributionInput {
    templateId: string;
    templateName?: string;
    thumbnailUrl?: string;
}
export interface MembershipFormPublicKeysInput {
    mlKemPublicKey: Uint8Array;
    x25519PublicKey: Uint8Array;
}
export interface EncryptedJoinRequestPayloadInput {
    encryptedAnswers: Uint8Array;
    encIv: Uint8Array;
    signalIdentityPublicKey: Uint8Array;
    kemCiphertext: Uint8Array;
}
/** Build protocolMessage.draftMessageSync only; no WhatsApp transport is implied. */
export function buildDraftMessageSync(input: DraftMessageSyncInput): Record<string, unknown>;
/** Build ConversationDraft only; no app-state persistence or WhatsApp transport is implied. */
export function buildConversationDraft(input: ConversationDraftInput): Record<string, unknown>;
/** Build a group membership form protobuf only; no publish transport is implied. */
export function buildGroupMembershipForm(input: GroupMembershipFormInput): Record<string, unknown>;
/** Build a group membership form submission protobuf only; no submission transport is implied. */
export function buildGroupMembershipFormSubmission(input: GroupMembershipFormSubmissionInput): Record<string, unknown>;
/** Build the membership public-key container; does not generate or exchange keys. */
export function buildMembershipFormPublicKeys(input: MembershipFormPublicKeysInput): Record<string, unknown>;
/** Build an already-encrypted membership payload; does not perform encryption. */
export function buildEncryptedJoinRequestPayload(input: EncryptedJoinRequestPayloadInput): Record<string, unknown>;
/** Build experimental MusicMessage lyrics metadata; client rendering is unverified. */
export function buildMusicLyrics(input: { lines: MusicMessageLyricLine[] }): Record<string, unknown>;
/** Build a MusicMessage with experimental styles/lyrics; client rendering is unverified. */
export function buildMusicMessage(input: MusicMessageContent): Record<string, unknown>;
/** Build schema-backed experimental status-template attribution metadata. */
export function buildStatusTemplateAttribution(input: StatusTemplateAttributionInput): Record<string, unknown>;
/** Return a shallow copy of status content with template attribution appended to contextInfo. */
export function withStatusTemplateAttribution(content: StatusContent, template: StatusTemplateAttributionInput): StatusContent;

export interface NewsletterStatusContent {
    text?: string;
    backgroundColor?: string | number;
    /** Optional voice-note tile color; defaults to 0xff1e88e5 for PTT audio. */
    backgroundArgb?: number;
    font?: StatusFont;
    image?: unknown;
    video?: unknown;
    audio?: unknown;
    /** Set true with `audio` to post a voice-note status. Ordinary audio is unsupported. */
    ptt?: boolean;
    caption?: string;
    mimetype?: string;
    seconds?: number;
    contextInfo?: Record<string, unknown>;
    [key: string]: unknown;
}

export interface NewsletterStatusSendOptions {
    /** Optional status stanza id; generated automatically by default. */
    messageId?: string;
    /** Maximum time to wait for WhatsApp's status ACK. Defaults to 20 seconds. */
    ackTimeoutMs?: number;
    /** Wait for the separate status echo and resolve newsletterStatusServerId; defaults to true. */
    resolveServerId?: boolean;
    /** Maximum echo wait after ACK when resolveServerId is enabled. Defaults to 8 seconds. */
    serverIdTimeoutMs?: number;
    /** Maximum time for media upload, when content contains image, video, or PTT audio. */
    mediaUploadTimeoutMs?: number;
}

export interface NewsletterStatusEligibility {
    /** True only when the server reports CHANNEL_STATUS_PRODUCER for this account and channel. */
    canPost: boolean;
    /** Server-reported admin capabilities for the authenticated account on this channel. */
    capabilities: string[];
}

export interface NewsletterLiveUpdateMessage {
    serverId: number;
    forwardsCount?: number;
    reactions?: Array<{ code: string; count: number }>;
    /** Hex SHA-256 of the voted option's text. */
    votes?: Array<{ optionHash: string; count: number }>;
}

export interface NewsletterLiveUpdate {
    newsletter: string;
    /** First event after subscribing is a snapshot; subsequent events contain changed messages only. */
    messages: NewsletterLiveUpdateMessage[];
}

/** Advisory alert when a direct-chat delivery/read/played receipt references IDs absent from the recent sent-ID store. */
export interface FakeChatEvent {
    jid: string;
    ids: string[];
    type: 'delivery' | 'read' | 'played';
}

export interface GroupStatusContent extends StatusContent {
    groupStatus: true;
    /** Select the legacy groupStatusMessage envelope for compatibility testing. */
    groupStatusVersion?: 'legacy' | 'v1' | 'v2';
}

/** One status distribution list entry as returned by `getStatusPrivacy`. */
export interface StatusPrivacyList {
    type?: string;
    id?: string;
    listname?: string;
    emoji?: string;
    selected?: boolean;
    deleted?: boolean;
    members: string[];
}

/** Custom named status list passed to `setStatusPrivacy`. */
export interface StatusCustomList {
    id: string;
    listname: string;
    emoji?: string;
    selected?: boolean;
    deleted?: boolean;
    members?: string[];
}

/** Result of `fetchBroadcastListQuota`. */
export interface BroadcastListQuota {
    messagesLeft: number;
    totalLimit: number;
    isHeavySender: boolean;
    startTs: number;
    endTs: number;
    resetTs: number;
}

/** Entry accepted by `storePrivacyTokens`. */
export interface PrivacyTokenEntry {
    jid: string;
    privacyToken: Buffer;
    privacyModeTs?: number | string;
}

/** A bot (persona) entry as returned by `getBotListV2` / `getBotProfile`. */
export interface BotProfile {
    jid?: string;
    personaId?: string;
    name?: string;
    description?: string;
}

/** A group profile picture as returned by `getGroupProfilePictures`. */
export interface GroupProfilePicture {
    jid?: string;
    type?: string;
    directPath?: string;
    url?: string;
}

/** Result of `groupJoinLinked`. */
export interface GroupJoinLinkedResult {
    approvalRequested: boolean;
}

/** Options for `aiGroupCreate`. */
export interface AIGroupCreateOptions {
    ephemeralExpiration?: number;
    memberAddMode?: string;
    memberShareGroupHistoryMode?: string;
    memberLinkMode?: string;
}

/** Options for `aiPrompt`. */
export interface AIPromptOptions {
    /** ms to wait for the bot response before rejecting (default 60000). */
    timeout?: number;
    /** Best-effort streaming hook — called with each bot message edit in the chat. */
    onPartial?: (message: unknown, key: WAMessageKey) => void;
    /** Canonical Meta AI bot JID (default `867051314767696@bot`). */
    botUser?: string;
    /** Extra JIDs to mention alongside the bot in group prompts. */
    mentions?: string[];
    /** Extra options forwarded to `sendMessage` (quoted, linkPreview, ...). */
    [key: string]: unknown;
}
/** Options for the verified Meta AI (Hatch) send path. */
export interface MetaAISendOptions {
    /** Destination JID; defaults to `867051314767696@bot` for a direct prompt. */
    jid?: string;
    invokerJid?: string;
    sessionId?: string;
    messageSecret?: Buffer;
    capabilities?: number[];
    /** F-BID used when invoking Meta AI in a group. */
    botFbid?: string;
    /** Add a visible Meta AI mention to a group prompt. */
    mention?: boolean;
    personaType?: string;
    agentEngagementType?: string;
    modeSelected?: string;
    conversationContext?: Uint8Array | Buffer;
    quoted?: unknown;
    links?: unknown;
}

export interface RichMenuButton {
    id?: string;
    text?: string;
    label?: string;
    toast?: string;
    url?: string;
    useWebview?: boolean;
    call?: string;
    copy?: string;
    icon?: string;
    sections?: unknown[];
}

export interface RichMenuContent {
    header?: {
        title?: string;
        disclaimer?: boolean;
        disclaimerText?: string;
        image?: { url: string; mime_type?: string; mimeType?: string; width?: number; height?: number; inline?: boolean };
    };
    body?: {
        title?: string;
        toast?: string;
        carousel?: boolean;
        row?: boolean;
        buttons?: Array<string | RichMenuButton>;
        cards?: Array<{ title?: string; toast?: string; buttons?: Array<string | RichMenuButton> }>;
    };
    footer?: {
        text?: string;
        url?: string;
        image?: { url: string; mime_type?: string; mimeType?: string; width?: number; height?: number };
    };
}

export interface RichGenerationContent {
    text?: string;
    mediaType?: 'image' | 'video' | string;
    url?: string;
    thumbnail?: string | Uint8Array | Record<string, unknown>;
    mimeType?: string;
    fileLength?: number;
    duration?: number;
    status?: 'GENERATING' | 'READY' | 'FAILED' | string;
    estimatedMs?: number;
    itemId?: string;
}

export interface RichGenerationResult {
    message: unknown;
    messageId: string;
    responseId: string;
    itemId: string;
    targetId?: string;
}

export interface WhatsAppFlowResponse {
    name: string;
    version?: number;
    paramsJson: string;
    params: Record<string, unknown>;
    isFlow: boolean;
    flowId?: string;
    flowToken?: string;
    flowTokenPayload?: Record<string, unknown>;
    flowName?: string;
    flowTitle?: string;
    flowCreationSource?: string;
    screen?: string;
    action?: string;
    actionPayload: Record<string, unknown>;
    data: Record<string, unknown>;
    flowResponse?: Record<string, unknown>;
    screens: unknown[];
    formData: Record<string, unknown>;
    buttonId?: string;
    displayText?: string;
    raw: Record<string, unknown>;
}

export interface WhatsAppFeedbackResponse extends WhatsAppFlowResponse {
    feedback: {
        satisfactionLevel?: string;
        questionAnswered?: string;
        improvementSuggestion?: string;
    };
}

/** Decode a native-flow response, including Meta's nested appointment-flow response envelope. */
export declare function parseWhatsAppFlowResponse(message: unknown): WhatsAppFlowResponse | null;
/** Decode a submitted WhatsApp support/CSAT feedback Flow. */
export declare function parseWhatsAppFeedbackResponse(message: unknown): WhatsAppFeedbackResponse | null;
/** Build WhatsApp's native booking_confirmation button payload. */
export declare function buildBookingConfirmationButton(booking: {
    location: string;
    startDatetime: string;
    endDatetime: string;
    email?: string;
}): { name: 'booking_confirmation'; buttonParamsJson: string };
/** Build WhatsApp's native request_contact_info button payload. */
export declare function buildRequestContactInfoButton(content?: {
    buttonParams?: Record<string, unknown>;
}): { name: 'request_contact_info'; buttonParamsJson?: string };

export interface RelayMessageOptions {
    messageId?: string;
    /** Recipient-only delivery: skip the sender's own devices in a one-to-one chat. */
    participant?: { jid: string };
    /** Retry resend target; requires a device JID and retry count. */
    participants?: { jid: string; count: number };
    retryParticipants?: { jid: string; count: number };
    /** Keep only the target's primary device in supported private-chat fan-out paths; not encryption. */
    isSecret?: boolean;
    /** Skip the target's linked devices in supported private-chat fan-out paths; enforcement is client-dependent. */
    protected?: boolean;
    /** Keep only the sender's own devices in supported private-chat fan-out paths. */
    me?: boolean;
    [key: string]: unknown;
}

export interface AlbumMediaInput {
    image?: unknown;
    video?: unknown;
    type?: 'image' | 'video';
    data?: unknown;
    sourceUrl?: string;
    imagePreviewUrl?: string;
    imageHighResUrl?: string;
    darkModePreviewUrl?: string;
    darkModeHighResUrl?: string;
    width?: number;
    height?: number;
    darkWidth?: number;
    darkHeight?: number;
    caption?: string;
    [key: string]: unknown;
}

export interface AnimatedWallpaperInput {
    id?: string;
    animatedWallpaperId?: string;
    dimLevel?: number;
    opacity?: number;
}

export interface ChatThemeInput {
    settingTimestampMs?: number;
    clearTheme?: boolean;
    colorSchemeId?: string;
    chatThemeId?: string;
    dimLevel?: number;
    defaultWallpaper?: boolean | { isDoodleEnabled?: boolean };
    solidColor?: string | number | {
        color?: string | number;
        colorLight?: string | number;
        colorDark?: string | number;
        doodleColorLight?: string | number;
        doodleColorDark?: string | number;
        isDoodleEnabled?: boolean;
    };
    stockImage?: { id?: string; stockImageId?: string; dimLevel?: number; opacity?: number };
    animatedWallpaper?: AnimatedWallpaperInput;
}

export interface A2UIMessageContent {
    image?: unknown;
    bloksWidget?: { type?: string; data?: unknown; fallback?: string };
    nativeFlowMessage?: { messageParamsJson?: string; buttons?: unknown[]; [key: string]: unknown };
    [key: string]: unknown;
}

export interface A2UIBuildOptions {
    uuid?: string;
    surfaceId?: string;
    type?: string;
    wrapped?: boolean;
}

export interface A2UIBuildResult {
    uuid: string;
    data: string;
    type: string;
    fallback?: string;
}

export interface A2UIWidgetSendOptions {
    a2ui: A2UI;
    bodyText?: string;
    fallback?: string;
    footer?: string;
    buttons?: Array<{ name?: string; params?: string | Record<string, unknown> }>;
    contextInfo?: Record<string, unknown>;
    expiration?: number;
    quoted?: unknown;
    type?: string;
    wrapped?: boolean;
    singleScreen?: boolean;
}

export class A2UI {
    constructor(options?: { catalogId?: string; version?: string });
    text(text: string, options?: { id?: string; variant?: string }): string;
    image(url: string, options?: { id?: string; variant?: string; fit?: string }): string;
    /** Add an Image component with variant="header" unless a variant is explicitly supplied. */
    header(url: string, options?: { id?: string; variant?: string; fit?: string }): string;
    video(url: string, options?: { id?: string }): string;
    checkbox(label: string, options?: { id?: string; value?: boolean }): string;
    textField(label: string, options?: { id?: string; variant?: string }): string;
    button(childId: string, options?: { id?: string; variant?: string; action?: Record<string, unknown> }): string;
    card(childId: string, options?: { id?: string }): string;
    column(children?: string[], options?: { id?: string; justify?: string; align?: string }): string;
    row(children?: string[], options?: { id?: string }): string;
    divider(options?: { id?: string }): string;
    choicePicker(label: string, options: Array<Record<string, unknown>>, settings?: { id?: string; variant?: string; value?: unknown; displayStyle?: string; filterable?: boolean }): string;
    root(children: string[]): this;
    only(componentId: string): this;
    /** Creates and roots a standalone image with variant="header" by default. */
    imageOnly(url: string, options?: { id?: string; variant?: string; fit?: string }): this;
    /** Creates and roots a standalone video component. */
    videoOnly(url: string, options?: { id?: string }): this;
    headerOnly(url: string, options?: { id?: string; variant?: string; fit?: string }): this;
    cardOnly(childId: string, options?: { id?: string }): this;
    listCard(options: { title: string; items: Array<{ assetId?: string; assetType?: string; title?: string; price?: string; trailingLabel?: string; emphasis?: string }>; fallbackText?: string; uuid?: string }): this;
    build(options?: A2UIBuildOptions): A2UIBuildResult;
}

export function sendA2UIWidget(client: { relayMessage(jid: string, message: unknown, options?: Record<string, unknown>): Promise<unknown> }, jid: string, options: A2UIWidgetSendOptions): Promise<unknown>;

export interface A2UICommandMenuContent {
    image?: unknown;
    title?: string;
    rows?: Array<[string, string, string?] | { title?: string; description?: string; id?: string }>;
    buttons?: Array<{ text?: string; label?: string; url?: string }>;
    fallback?: string;
}

export interface InteractiveContactCardContent {
    /** Text shown in interactiveMessage.header.title. */
    title: string;
    /** Full body text; when omitted it is composed from title, detailLabel, and description. */
    body?: string;
    detailLabel?: string;
    description?: string;
    /** Defaults to inapp_signup; changing it can change client rendering and behavior. */
    buttonName?: string;
    /** Serialized to nativeFlowMessage.buttons[0].buttonParamsJson. */
    buttonParams?: Record<string, unknown>;
    footer?: string;
    /** Optional image media rendered in the interactive header. */
    image?: unknown;
    /** Optional video media rendered in the interactive header. */
    video?: unknown;
    /** Optional MP4/video media rendered with GIF playback enabled in the header. */
    gif?: unknown;
    /** Sends the card followed by a separate associated still-image/motion-video pair. */
    livePhoto?: {
        video: unknown;
        image?: unknown;
        thumbnail?: unknown;
        videoThumbnail?: Uint8Array;
        imageThumbnail?: Uint8Array;
        caption?: string;
        text?: string;
        motionPhotoPresentationOffsetMs?: number;
        presentationOffsetMs?: number;
    };
}

export interface LocationButtonCardContent {
    /** LocationMessage.name rendered in the card header. */
    title: string;
    /** LocationMessage.address rendered below the title. */
    subtitle?: string;
    /** Main message body shown below the thumbnail header. */
    text: string;
    /** JPEG thumbnail bytes embedded in LocationMessage.jpegThumbnail. */
    thumbnail?: Uint8Array;
    /** Defaults to 0,0 to match the observed payload; these are real location fields. */
    latitude?: number;
    longitude?: number;
    buttons: Array<{ id: string; text: string }>;
    footer?: string;
}

export interface MenuButtonCardContent {
    /** LocationMessage.name rendered in the card header. */
    title: string;
    /** LocationMessage.address rendered below the title. */
    subtitle?: string;
    /** Message body shown below the header. */
    text?: string;
    /** JPEG bytes embedded in LocationMessage.jpegThumbnail; the header image is not uploaded as media. */
    thumbnail?: Uint8Array;
    /** Alias of `thumbnail`. */
    image?: Uint8Array;
    /** Defaults to 0,0, which points at no real place so no map is drawn. */
    latitude?: number;
    longitude?: number;
    buttons: Array<{ id: string; text: string }>;
    footer?: string;
}

export interface StickerAnnotationContent {
    /** Key of the existing message this sticker should be associated with. */
    parentMessageKey: WAMessageKey & { id: string };
    /** Prepared StickerMessage protobuf fields, including URL/directPath and matching encryption metadata. */
    stickerMessage: Record<string, unknown> & { url?: string; directPath?: string; isAnimated?: boolean };
    /** Number of identical annotation messages to relay (1–20; defaults to 1). */
    count?: number;
    /** Delay between sends in milliseconds (0–60000; defaults to 1000). */
    intervalMs?: number;
}

export interface SocialEntityContent {
    username?: string;
    platform?: string;
    title?: string;
    subtitle?: string;
    imageUrl?: string;
    entityId?: string | number;
    entityUrl?: string;
    entityType?: string;
    fullName?: string;
    isVerified?: boolean;
    resultText?: string;
    botJid?: string;
    responseId?: string;
}

export interface RichMapAnnotation {
    annotationNumber?: number;
    latitude: number;
    longitude: number;
    title?: string;
    body?: string;
}

export interface RichMapContent {
    centerLatitude: number;
    centerLongitude: number;
    latitudeDelta?: number;
    longitudeDelta?: number;
    annotations?: RichMapAnnotation[];
    showInfoList?: boolean;
    verificationMetadata?: Record<string, unknown>;
}

export interface BotPromptSuggestionInput {
    prompt?: string;
    promptId?: string;
    text?: string;
    id?: string;
}
export interface BotPromptSuggestionsContent {
    text?: string;
    suggestions: Array<string | BotPromptSuggestionInput>;
    selectedPromptIndex?: number;
    selectedPromptId?: string;
    verificationMetadata?: Record<string, unknown>;
}

export interface BotSourceContent {
    provider?: number;
    thumbnailCdnUrl?: string;
    thumbnailUrl?: string;
    sourceProviderUrl?: string;
    url?: string;
    sourceQuery?: string;
    query?: string;
    faviconCdnUrl?: string;
    faviconUrl?: string;
    citationNumber?: number;
    sourceTitle?: string;
    title?: string;
}

export interface BotSourcesContent {
    text?: string;
    sources: BotSourceContent[];
    verificationMetadata?: Record<string, unknown>;
}

export interface RichDynamicMediaContent {
    url: string;
    type?: 'IMAGE' | 'GIF' | string;
    version?: number;
    loopCount?: number;
    verificationMetadata?: Record<string, unknown>;
}

export interface BotPttTranscriptContent {
    transcript: string;
    text?: string;
    verificationMetadata?: Record<string, unknown>;
}

export interface AIRichCommandMenuContent {
    image: string;
    title?: string;
    subtitle?: string;
    code?: string;
    rows?: Array<[string, string] | { command?: string; description?: string }>;
    latexImage?: string;
    latexExpression?: string;
    buttons?: Array<{ id?: string; text?: string; label?: string; url?: string; toast?: string }>;
    footer?: string;
}

export declare function parseUnifiedResponseData(data: unknown): Record<string, unknown> | null;
export declare function textFromUnifiedResponse(data: unknown): string | null;
export declare function textFromRichResponse(message: unknown): string | null;
export declare function extractMetaAiText(message: unknown): string | null;
export declare function decodeUnifiedResponseInPlace<T extends Record<string, unknown>>(message: T): T;
export interface MetaCompositedOptions {
    thinkingMs?: number;
    description?: string;
    steps?: Array<Record<string, unknown>>;
    estimatedMs?: number;
    placeholderText?: string;
    sendOptions?: Record<string, unknown>;
    useNativeMeta?: boolean;
    streamUpdates?: Array<string | Record<string, unknown>>;
    streamUpdateDelayMs?: number;
    streamContext?: Record<string, unknown>;
}
export declare function editMetaMessage(sock: WASocket, jid: string, key: WAMessageKey, content: Record<string, unknown>, sendOptions?: Record<string, unknown>, streamContext?: Record<string, unknown>): Promise<unknown>;
export declare function sendMetaComposited(sock: WASocket, jid: string, content: Record<string, unknown>, options?: MetaCompositedOptions): Promise<unknown>;

export type PlogmeSimpleTable = unknown[][];
export interface PlogmeRichTable {
    title?: string;
    headers: unknown[];
    rows: unknown[][];
    headerText?: string;
    footer?: string;
}
export type PlogmeTableInput = PlogmeSimpleTable | PlogmeRichTable;
export interface PlogmeCalendarWidgetAction {
    label: string;
    state?: string;
    kind?: string;
    id?: string;
    toolCallId?: string;
    tool_call_id?: string;
    toast?: string | { label?: string };
}
export interface PlogmeCalendarWidget {
    title?: string;
    /** Pass-through GenAI calendar event-list section objects; the exact event schema is not yet documented. */
    sections?: Array<Record<string, unknown>>;
    actions?: PlogmeCalendarWidgetAction[];
}
export interface PlogmeEmbeddedScreenTab {
    id?: string;
    tab_header?: string;
    title?: string;
    sections: Array<Record<string, unknown>>;
    /** Native image/video items appended to this tab using the standard media primitive builders. */
    media?: RichMediaItem | string | Array<RichMediaItem | string>;
    step_entries?: unknown[];
}
export interface PlogmeEmbeddedScreen extends Record<string, unknown> {
    title?: string;
    /** Pass a complete embedded-screen content array, or use tabs for a FOAIDNixelButtonSheets wrapper. */
    content?: Array<Record<string, unknown>>;
    tabs?: PlogmeEmbeddedScreenTab[];
}
export interface RichMediaItem extends Record<string, unknown> {
    type?: 'image' | 'photo' | 'video' | string;
    url?: string;
    imageUrl?: string;
    videoUrl?: string;
    reelsUrl?: string;
    thumbnailUrl?: string;
    thumbnail?: string;
    mimeType?: string;
    width?: number;
    height?: number;
    duration?: number;
    progressiveUrls?: string[];
    dashManifests?: string[];
}
export interface RichMediaTab extends Record<string, unknown> {
    id?: string;
    tab_header?: string;
    tabHeader?: string;
    title?: string;
    media?: RichMediaItem | string | Array<RichMediaItem | string>;
    html?: string;
    trustedSources?: string[];
    sections?: Array<Record<string, unknown>>;
    step_entries?: unknown[];
}
export interface RichMediaMessageContent extends Record<string, unknown> {
    title?: string;
    tabHeader?: string;
    media?: RichMediaItem | string | Array<RichMediaItem | string>;
    tabs?: RichMediaTab[];
    trustedSources?: string[];
    verificationMetadata?: Record<string, unknown>;
}
export type PlogmeReminderAction = 'NOTIFY' | 'CREATE' | 'DELETE' | 'UPDATE' | 1 | 2 | 3 | 4;
export type PlogmeReminderFrequency = 'ONCE' | 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 1 | 2 | 3 | 4 | 5;
export interface PlogmeReminderMetadata {
    requestMessageKey?: Record<string, unknown>;
    action?: PlogmeReminderAction;
    name?: string;
    /** Raw non-negative protobuf uint64; timestamp units are not inferred by this library. */
    nextTriggerTimestamp?: number | string;
    frequency?: PlogmeReminderFrequency;
}
export type RichAIImageURL = string | {
    imagePreviewUrl?: string;
    imageHighResUrl?: string;
    sourceUrl?: string;
    url?: string;
    [key: string]: unknown;
};
export type RichAIResponseSection =
    | { type: 'table'; title?: string; headers?: unknown[]; rows?: unknown[][]; headerText?: string; footer?: string; value?: unknown; options?: Record<string, unknown> }
    | { type: 'list'; title?: string; items?: unknown[]; headerText?: string; footer?: string; value?: unknown; options?: Record<string, unknown> }
    | { type: 'codeBlock'; code?: string; language?: string; title?: string; footer?: string; value?: unknown; options?: Record<string, unknown> }
    | { type: 'latex'; text?: string; expressions?: Array<Record<string, unknown>>; headerText?: string; footer?: string; value?: string | Record<string, unknown>; options?: Record<string, unknown> }
    | { type: 'plain' | 'text'; text?: string; messageText?: string; inlineEntities?: Array<Record<string, unknown>>; value?: string; options?: Record<string, unknown> }
    | { type: 'gridImage'; imageUrls?: RichAIImageURL[]; images?: RichAIImageURL[]; gridImageUrl?: RichAIImageURL; value?: RichAIImageURL[] | Record<string, unknown>; options?: Record<string, unknown> }
    | { type: 'inlineImage'; imageUrl?: RichAIImageURL; url?: string; image?: RichAIImageURL; imageText?: string; text?: string; alignment?: number | string; tapLinkUrl?: string; value?: RichAIImageURL | Record<string, unknown>; options?: Record<string, unknown> }
    | { type: 'dynamic'; url?: string; imageUrl?: string; mediaUrl?: string; mediaType?: 'IMAGE' | 'GIF'; dynamicType?: 'IMAGE' | 'GIF'; kind?: 'IMAGE' | 'GIF'; version?: number; loopCount?: number; value?: string | Record<string, unknown>; options?: Record<string, unknown> }
    | { type: 'map'; centerLatitude?: number; centerLongitude?: number; latitudeDelta?: number; longitudeDelta?: number; annotations?: Array<Record<string, unknown>>; showInfoList?: boolean; text?: string; value?: Record<string, unknown>; options?: Record<string, unknown> }
    | { type: 'contentItems'; items?: Array<Record<string, unknown>>; itemsMetadata?: Array<Record<string, unknown>>; contentType?: number | string; value?: Array<Record<string, unknown>> | Record<string, unknown>; options?: Record<string, unknown> };
export interface RichAIResponseContent extends Record<string, unknown> {
    /** Ordered mixed rich blocks. Use this array when the order matters. */
    sections?: RichAIResponseSection[];
    /** Legacy shorthand forms; multiple supplied keys are composed in table/list/codeBlock/latex/plain/text/gridImage/inlineImage/dynamic/map/contentItems order. */
    table?: { title?: string; headers?: unknown[]; rows?: unknown[][]; headerText?: string; footer?: string };
    list?: { title?: string; items?: unknown[]; headerText?: string; footer?: string };
    codeBlock?: { code?: string; language?: string; title?: string; footer?: string };
    latex?: string | { text?: string; expressions?: Array<Record<string, unknown>>; headerText?: string; footer?: string; [key: string]: unknown };
    plain?: string | { text?: string; messageText?: string; inlineEntities?: Array<Record<string, unknown>> };
    text?: string | { text?: string; messageText?: string; inlineEntities?: Array<Record<string, unknown>> };
    gridImage?: { imageUrls?: RichAIImageURL[]; images?: RichAIImageURL[]; gridImageUrl?: RichAIImageURL } | RichAIImageURL[];
    inlineImage?: RichAIImageURL | { imageUrl?: RichAIImageURL; url?: string; image?: RichAIImageURL; imageText?: string; text?: string; alignment?: number | string; tapLinkUrl?: string };
    dynamic?: { url?: string; imageUrl?: string; mediaUrl?: string; mediaType?: 'IMAGE' | 'GIF'; dynamicType?: 'IMAGE' | 'GIF'; kind?: 'IMAGE' | 'GIF'; version?: number; loopCount?: number } | string;
    map?: { centerLatitude: number; centerLongitude: number; latitudeDelta?: number; longitudeDelta?: number; annotations?: Array<Record<string, unknown>>; showInfoList?: boolean; text?: string };
    contentItems?: { items?: Array<Record<string, unknown>>; itemsMetadata?: Array<Record<string, unknown>>; contentType?: number | string } | Array<Record<string, unknown>>;
}
export interface PlogmeMessageContent extends Record<string, unknown> {
    /** Exclusive A2UI mode routed to sendA2UIMessage; do not combine with AIRich sections. */
    a2ui?: A2UIMessageContent;
    table?: PlogmeTableInput;
    richTable?: PlogmeRichTable;
    tables?: PlogmeTableInput[];
    /** Experimental calendar-event-list widget, composable with other AIRich sections. */
    calendarWidget?: PlogmeCalendarWidget;
    /** Add one or more embedded screens alongside ordinary AIRich sections. */
    embeddedScreen?: PlogmeEmbeddedScreen;
    embeddedScreens?: PlogmeEmbeddedScreen[];
    /** Experimental BotReminderMetadata attached to the AIRich bot envelope. */
    reminderMetadata?: PlogmeReminderMetadata;
    /** Compose one or more colored GenAI label primitives into the same unified AIRich response as other sections. */
    richLabel?: {
        text?: string;
        variant?: string;
        backgroundColor?: string;
        textColor?: string;
        responseId?: string;
    } | Array<{
        text?: string;
        variant?: string;
        backgroundColor?: string;
        textColor?: string;
        responseId?: string;
    }>;
    /** Alias for supplying multiple colored labels without overloading richLabel. */
    richLabels?: Array<{
        text?: string;
        variant?: string;
        backgroundColor?: string;
        textColor?: string;
        responseId?: string;
    }>;
    /** Compose one or more native bot prompt suggestion sets in the unified response. */
    suggestedPrompt?: BotPromptSuggestionsContent | BotPromptSuggestionsContent[];
    /** Legacy alias; object form is rendered as real prompt metadata, while true is ignored rather than shown as a sentinel. */
    suggested?: boolean | BotPromptSuggestionsContent | BotPromptSuggestionsContent[];
}
export interface SendPlogmeContent extends PlogmeMessageContent {
    /** RichAI blocks use sendRichAIResponse's submessage composer and preserve this order. */
    sections?: Array<RichAIResponseSection | Record<string, unknown>>;
    list?: { title?: string; items?: unknown[]; headerText?: string; footer?: string };
    codeBlock?: { code?: string; language?: string; title?: string; footer?: string };
    latex?: RichAIResponseContent['latex'];
    plain?: RichAIResponseContent['plain'];
    text?: RichAIResponseContent['text'];
    gridImage?: RichAIResponseContent['gridImage'];
    inlineImage?: RichAIResponseContent['inlineImage'];
    dynamic?: RichAIResponseContent['dynamic'];
    map?: RichAIResponseContent['map'];
    contentItems?: RichAIResponseContent['contentItems'];
    richResponse?: Array<Record<string, unknown>>;
}

/** Fluent native-flow card builder. Reminder actions use relayMessage and a view-once envelope; client support may vary. */
export declare class Button {
    constructor(socket: Pick<WASocket, 'sendMessage'> & Partial<Pick<WASocket, 'relayMessage'>>);
    setImage(source: unknown, options?: Record<string, unknown>): this;
    setVideo(source: unknown, options?: Record<string, unknown>): this;
    setTitle(title: string): this;
    setSubtitle(subtitle: string): this;
    setBody(body: string): this;
    setFooter(footer: string): this;
    addUrl(displayText: string, url: string, useWebview?: boolean): this;
    addReply(displayText: string, id: string): this;
    addReminder(displayText: string, id: string, options?: Record<string, unknown>): this;
    addCancelReminder(displayText: string, id: string, options?: Record<string, unknown>): this;
    toCard(): Promise<Record<string, unknown>>;
    send(jid: string, options?: Record<string, unknown>): Promise<unknown>;
}
export interface UnifiedThemedMessageContent extends PlogmeMessageContent {
    /** Title displayed at the top of the themed unified-response card. */
    title?: string;
    /** Optional secondary line displayed below the title. */
    subtitle?: string;
    /** Main Markdown-capable text body. */
    text?: string;
    /** Alias for text. */
    body?: string;
    /** Optional trailing text line. */
    footer?: string;
    /** Existing AIRich fields such as inlineImage, inlineVideo, dynamicMedia,
     * reels, links, html, table, richMap, and richSections may be included. */
}

export type C2582Target = string | { id?: string | null; stanzaId?: string | null };
export interface C2582Result {
    key: { remoteJid: string; id: string };
    status: 'vanished';
}

export interface ScheduledMediaPair {
    parent: Record<string, unknown>;
    child: Record<string, unknown>;
    /** MessageAssociation enum value or enum name; defaults to MOTION_PHOTO. */
    associationType?: number | string;
}

/** Timestamp values used by experimental native MusicMessage lyrics. */
export type MusicMessageTimestamp = number | bigint | string;
export interface MusicMessageWordOffset {
    startIndex?: number;
    endIndex?: number;
    startOffsetMs?: MusicMessageTimestamp;
    endOffsetMs?: MusicMessageTimestamp;
}
export interface MusicMessageLyricLine {
    startTimeInMs?: MusicMessageTimestamp;
    endTimeInMs?: MusicMessageTimestamp;
    text?: string;
    wordOffsets?: MusicMessageWordOffset[];
}
/** Content for the experimental native MusicMessage protobuf slot. Lyrics are serialization-only and may not render. */
export type MusicMessageContent = ({
    embeddedMusic?: Record<string, unknown>;
    songUri?: string;
    artworkUri?: string;
    /** Use proto.Message.MusicMessage.MusicMessageStyle values; MESSAGE_BUBBLE and LYRICS are experimental. */
    style?: number;
    /** Experimental line and word-timing metadata; client rendering is unverified. */
    lyrics?: { lines?: MusicMessageLyricLine[] };
} & ({ embeddedMusic: Record<string, unknown> } | { songUri: string } | { artworkUri: string }));
/** Experimental VPC capability request envelope. */
export type VpcRequestMessageContent = {
    payloadSchemaVersion?: number;
    scopeHint?: number;
} & (
    | { /** Legacy fork field retained for compatibility. */ requestId: string; token?: Uint8Array }
    | { requestId?: string; /** Latest schema token field (wire tag 4). */ token: Uint8Array }
);
/** Experimental payment-details envelope; this does not initiate or settle a payment. */
export interface PaymentDetailsMessageContent {
    serviceType?: number;
    amount?: Record<string, unknown>;
    payeeName?: string;
    payerName?: string;
    transactionTimestampMs?: number | bigint;
    transactionId: string;
    status?: number;
    contextInfo?: Record<string, unknown>;
}
/** Experimental group-root-key request envelope. */
export interface GroupRootKeyRequestContent {
    keyId: string;
}

/** Serialize a payment reminder message; this does not execute a payment. */
export interface PaymentReminderContent {
    reminderId: string;
    instanceId?: string;
    description?: string;
    frequency?: 0 | 1 | 2 | 3 | 4 | 'unknown' | 'weekly' | 'bi_weekly' | 'biweekly' | 'monthly' | 'quarterly';
    status?: 0 | 1 | 2 | 3 | 4 | 5 | 'unknown' | 'active' | 'cancelled_by_creator' | 'stopped_by_receiver' | 'expired' | 'paid';
    payeeVpa?: string;
    payeeJid?: string;
    payerJid?: string;
    amount?: Record<string, unknown>;
}
export interface RequestPaymentGroupMention {
    groupJid: string;
    groupSubject: string;
}
/** Metadata for WhatsApp's automatic per-viewer group mention marker. */
export interface GroupMention {
    groupJid: string;
    groupSubject: string;
}
/** Options forwarded to a reusable mention helper. */
export interface MentionSendOptions extends Record<string, unknown> {
    quoted?: unknown;
}
/** Replays an exact quoted Message as the nested note of a new payment request. */
export interface RequestPaymentPayloadContent {
    requestFrom: string;
    noteMessage?: Record<string, unknown>;
    quotedMessage?: Record<string, unknown>;
    groupMention?: RequestPaymentGroupMention;
    amount?: Record<string, unknown>;
    amount1000?: number;
    currencyCodeIso4217?: string;
    expiryTimestamp?: number | bigint;
}

export interface ScheduledCallCreationContent {
    scheduledTimestampMs: number;
    callType?: 0 | 1 | 2 | 'unknown' | 'voice' | 'video';
    title?: string;
}
export interface NewsletterFollowerInviteContent {
    newsletterJid: string;
    newsletterName?: string;
    jpegThumbnail?: Uint8Array;
    caption?: string;
    contextInfo?: Record<string, unknown>;
    version?: 1 | 2;
    v2?: boolean;
}
export interface SplitPaymentMoney {
    value: number | bigint | string;
    offset: number;
    currencyCode: string;
}
export interface SplitPaymentParticipant {
    jid: string;
    amount: SplitPaymentMoney;
    status?: 0 | 1 | 'PENDING' | 'PAID';
}
export interface SplitPaymentContent {
    splitId: string;
    totalAmount: SplitPaymentMoney;
    description?: string;
    requesterJid: string;
    participants: SplitPaymentParticipant[];
    createdAtMs?: number;
    contextInfo?: Record<string, unknown>;
}
export interface SplitPaymentUpdateContent {
    splitId: string;
    participantJid: string;
}

/** Ask a chat to share its current location. */
export interface RequestLocationContent {
    requestLocation: true;
    contextInfo?: Record<string, unknown>;
}

/** Request a live-location update or cancel an existing request. */
export interface RequestLocationUpdateContent {
    key: WAMessageKey & { remoteJid: string; id: string };
    cancel?: boolean;
    /** RequestLocationUpdateMessage.UpdateType: UNKNOWN (0) or CANCEL (1). */
    updateType?: 0 | 1;
    senderTimestampMs?: number | bigint;
}

/** Add one option to an existing poll using its original message key. */
export type PollAddOptionContent = ({
    key: WAMessageKey;
    pollCreationMessageKey?: never;
} | {
    key?: never;
    pollCreationMessageKey: WAMessageKey;
}) & ({
    optionName: string;
    optionHash?: string;
    option?: never;
    addOption?: never;
} | {
    option?: string | { optionName: string; optionHash?: string };
    addOption?: never;
    optionName?: never;
    optionHash?: never;
} | {
    addOption: { optionName: string; optionHash?: string };
    option?: never;
    optionName?: never;
    optionHash?: never;
}) & {
    metadata?: { pollNameHash?: Uint8Array; lastEditStanzaId?: string };
};

export interface SendMessageContent extends Record<string, unknown> {
    /** Add WhatsApp's automatic per-viewer group marker; use with text containing the generated marker. */
    groupMentions?: GroupMention[];
    /** Explicit PN/LID JIDs to mention in a normal message. */
    mentions?: string[];
    /**
     * Automatically send the generated message, then replay it as a type-14 fake edit.
     * Rich content (richResponse, code, table, richAI) is replayed inside botForwardedMessage.
     * The rich senders (sendRichMedia, sendRichGeneration, sendPlogme, AIRich, ...) also accept it as an option.
     */
    edited?: boolean;
    /** Replace an existing message with this content using WhatsApp's type-14 edit protocol. */
    edit?: WAMessageKey;
    /** Set a chat theme; custom group images should be uploaded with setGroupWallpaper(). */
    chatTheme?: ChatThemeInput;
    /** Experimental native WhatsApp music message. */
    music?: MusicMessageContent;
    /** Alias for music. */
    musicMessage?: MusicMessageContent;
    /** Experimental VPC capability request. */
    vpcRequest?: VpcRequestMessageContent;
    /** Alias for vpcRequest. */
    vpcRequestMessage?: VpcRequestMessageContent;
    /** Experimental payment-details envelope. */
    paymentDetails?: PaymentDetailsMessageContent;
    /** Alias for paymentDetails. */
    paymentDetailsMessage?: PaymentDetailsMessageContent;
    /** Experimental group-root-key request. */
    groupRootKeyRequest?: GroupRootKeyRequestContent;
    /** Alias for groupRootKeyRequest. */
    groupRootKeyRequestMessage?: GroupRootKeyRequestContent;
    /** Serialize a payment reminder; does not execute a payment. */
    paymentReminder?: PaymentReminderContent;
    /** Alias for paymentReminder. */
    paymentReminderMessage?: PaymentReminderContent;
    /** Ask the recipient to share their current location. */
    requestLocation?: true;
    /** Request a live-location update or cancel an existing request. */
    requestLocationUpdate?: RequestLocationUpdateContent;
    /** Experimental additional option for an existing poll. */
    pollAddOption?: PollAddOptionContent;
    /** Alias for pollAddOption. */
    pollAddOptionMessage?: PollAddOptionContent;
    /** Separate exact-payload payment request; does not alter requestPaymentFrom. */
    requestPaymentPayload?: RequestPaymentPayloadContent;
    scheduledCallCreation?: ScheduledCallCreationContent;
    scheduledCallCreationMessage?: ScheduledCallCreationContent;
    newsletterFollowerInvite?: NewsletterFollowerInviteContent;
    newsletterFollowerInviteMessage?: NewsletterFollowerInviteContent;
    newsletterFollowerInviteMessageV2?: NewsletterFollowerInviteContent;
    splitPayment?: SplitPaymentContent;
    splitPaymentMessage?: SplitPaymentContent;
    splitPaymentUpdate?: SplitPaymentUpdateContent;
    splitPaymentUpdateMessage?: SplitPaymentUpdateContent;
}

export type ScheduleMessageContent = Record<string, unknown> & {
    /** Set true and provide video/image/caption fields alongside it, or pass an options object. */
    livePhoto?: boolean | {
        video: unknown;
        image?: unknown;
        thumbnail?: unknown;
        videoThumbnail?: Uint8Array;
        imageThumbnail?: Uint8Array;
        caption?: string;
        text?: string;
        motionPhotoPresentationOffsetMs?: number;
        presentationOffsetMs?: number;
    };
    photo_live?: boolean;
    photoLive?: boolean;
    pairedMedia?: ScheduledMediaPair;
};

export type StatusActionKey = WAMessageKey & {
    remoteJidAlt?: string;
    participantAlt?: string;
};

export interface StatusActionMessage {
    key: StatusActionKey;
    message?: Record<string, unknown>;
    fakeObj?: { key?: StatusActionKey; message?: Record<string, unknown> };
    sender?: string;
    from?: string;
    mtype?: string;
}

export interface StatusMessageEvent {
    message: StatusActionMessage;
    authorJid?: string;
    kind: 'status' | 'group';
    type?: string;
}

export interface StatusSubscriptionOptions {
    /** 'all', '*', one JID/LID, or an allowlist. PN/LID aliases are matched when known. */
    from?: 'all' | '*' | string | string[];
    /** Include native group-status messages as well as personal status broadcasts. Defaults to true. */
    includeGroupStatus?: boolean;
}

export interface WASocket {
    sendMessage(jid: string | string[], content: StatusContent | GroupStatusContent | SendMessageContent, options?: Partial<StatusOptions> & Record<string, unknown>): Promise<unknown>;
    /** Upload and apply a custom image wallpaper to a group chat; pass null to restore the default. */
    setGroupWallpaper(jid: string, image: Buffer | string | { url: string } | null, options?: GroupWallpaperOptions | GroupWallpaperResetOptions): Promise<GroupWallpaperResult>;
    /** Reset a group's wallpaper to the WhatsApp default for everyone in the group. */
    resetGroupWallpaper(jid: string, options?: GroupWallpaperResetOptions): Promise<GroupWallpaperResult>;
    /** Request a colorSchemeId-only group update; explicit scope and unverified-partial-update opt-in are required. */
    setGroupColorScheme(jid: string, colorSchemeId: string, options: GroupColorSchemeOptions): Promise<GroupWallpaperResult>;
    /** Upload and request a custom wallpaper for a one-to-one chat; scope is not encoded by WAProto. */
    setDirectChatWallpaper(jid: string, image: Buffer | string | { url: string } | null, options?: DirectChatWallpaperOptions | DirectChatWallpaperResetOptions): Promise<ChatThemeResult>;
    /** Request the default wallpaper for a one-to-one chat; server acceptance and application remain unconfirmed. */
    resetDirectChatWallpaper(jid: string, options?: DirectChatWallpaperResetOptions): Promise<ChatThemeResult>;
    /** Request a colorSchemeId-only direct-chat update; requires explicit scope and partial-update opt-in. */
    setDirectChatColorScheme(jid: string, colorSchemeId: string, options: DirectChatColorSchemeOptions): Promise<ChatThemeResult>;
    /** Experimentally request Restricted chat on/off for one chat using ACP2; WhatsApp may reject linked-device changes. */
    updateRestrictedChat(jid: string, enabled: boolean, options?: Record<string, unknown>): Promise<unknown>;
    /** Upload pre-encrypted group-history bytes using Baileys' authenticated media connection. */
    uploadGroupHistory(encryptedFile: Uint8Array, fileEncSha256: Uint8Array, timeoutMs?: number): Promise<{ directPath: string; mediaUrl?: string }>;
    /** Encrypt and send an uploaded group-history bundle to a selected member. */
    sendGroupHistory(groupJid: string, targetJid: string, bundle: { media: CFCGroupHistoryMedia; metadata: CFCGroupHistoryMetadata }): Promise<{ id: string; key: WAMessageKey }>;
    /** Schedule a generated message or associated Live Photo/media pair at a Date, ISO-8601 string, or Unix timestamp in seconds/milliseconds. */
    scheduleMessage(jid: string, content: ScheduleMessageContent, scheduledAt: Date | string | number, options?: Record<string, unknown>): Promise<unknown>;
    /** Run the experimental C2582 protocol sequence for a target message. */
    C2582(jid: string, target: C2582Target): Promise<C2582Result>;
    /** Send legacy reply buttons with one optional image, video, document, or location header. */
    replyButton(jid: string, buttons: Array<Record<string, unknown>>, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a file; set photo_live to send it as an associated still-image/motion-video pair. */
    sendFile(jid: string, media: unknown, filename?: string, caption?: string, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a motion photo from a video, optionally supplying its still image or thumbnail. */
    sendPhotoLive(jid: string, content: { video: unknown; image?: unknown; thumbnail?: unknown; videoThumbnail?: Uint8Array; imageThumbnail?: Uint8Array; caption?: string; text?: string; motionPhotoPresentationOffsetMs?: number; presentationOffsetMs?: number }, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
    /** Send native WhatsApp Instant Image media; availability is receiver-capability gated. */
    sendInstantImage(jid: string, image: unknown, options?: { caption?: string; mimetype?: string; quoted?: unknown } & Record<string, unknown>): Promise<unknown>;
    /** Send native WhatsApp Instant Video media; availability is receiver-capability gated. */
    sendInstantVideo(jid: string, video: unknown, options?: { caption?: string; mimetype?: string; quoted?: unknown } & Record<string, unknown>): Promise<unknown>;
    /** Send a native scheduled voice/video call message through the encrypted message pipeline. */
    sendScheduledCall(jid: string, content: ScheduledCallCreationContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a newsletter follower invite; set version: 2 for the V2 schema field. */
    sendNewsletterFollowerInvite(jid: string, content: NewsletterFollowerInviteContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a native split-payment request. */
    sendSplitPayment(jid: string, content: SplitPaymentContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a split-payment participant update. */
    updateSplitPayment(jid: string, content: SplitPaymentUpdateContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a payment request using an exact quoted Message as its nested note. */
    sendRequestPaymentPayload(jid: string, content: RequestPaymentPayloadContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Mention the group itself; WhatsApp resolves each viewer's own visible name. */
    sendGroupMention(jid: string, text: string, options?: MentionSendOptions & { groupSubject?: string }): Promise<unknown>;
    /** Send a normal mention using caller-supplied PN or LID JIDs. */
    sendMention(jid: string, text: string, mentions: string[], options?: MentionSendOptions): Promise<unknown>;
    /** Resolve group metadata and send a normal mention for every available member identifier. */
    sendMentionEveryone(jid: string, text: string, options?: MentionSendOptions): Promise<unknown>;
    /** Send an experimental VPC capability request. */
    sendVpcRequest(jid: string, content: VpcRequestMessageContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send experimental payment-details metadata; this does not initiate or settle a payment. */
    sendPaymentDetails(jid: string, content: PaymentDetailsMessageContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Request an experimental group root key by key ID. */
    sendGroupRootKeyRequest(jid: string, content: GroupRootKeyRequestContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Request recent conversations through the existing peer-data operation path; server support is not guaranteed. */
    requestRecentConversationsOnDemand(options: { conversationCount: number; messagesPerConversation: number }): Promise<unknown>;
    /** Send or edit a textual progress bar. Set messageKey to update a prior progress message. */
    sendProgress(jid: string, text: string, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
    /** Send text with an external preview card using custom URL, title, thumbnail, and attribution. */
    sendMessageModify(jid: string, text: string, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
    /** Compatibility alias for sendMessageModify. */
    sendMessageModifyV2(jid: string, text: string, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
    /** Send at least two image/video URL items as a full-width AIRich vertical album. */
    sendAlbumMessage(jid: string, medias: AlbumMediaInput[], options?: Record<string, unknown>): Promise<unknown>;
    /** Send an AIRich unified-response grid of GenAIVideoPrimitive items. Requires at least two video URLs. */
    sendVideoGridMessage(jid: string, videos: Array<string | {
        url?: string;
        videoUrl?: string;
        reelsUrl?: string;
        postId?: string | number;
        title?: string;
        thumbnailUrl?: string;
        thumbnail?: string;
        creator?: string;
        avatarUrl?: string;
        contentHash?: string;
        likes?: number;
        comments?: number;
        shares?: number;
        isVerified?: boolean;
        sourceApp?: string;
        progressiveUrls?: string[];
        dashManifests?: string[];
    }>, options?: Record<string, unknown>): Promise<unknown>;
    /** Update the connected account's WhatsApp About/profile status. */
    updateProfileStatus(status: string): Promise<void>;
    /** Update the connected account's profile name. */
    updateProfileName(name: string): Promise<void>;
    /** Set or clear the connected account's own custom label in a group. */
    updateMemberLabel(groupJid: string, memberLabel: string): Promise<unknown>;
    /** Relay a prepared message with optional recipient/device-scoping compatibility controls. */
    relayMessage(jid: string, message: Record<string, unknown>, options?: RelayMessageOptions): Promise<unknown>;
    /** Send an experimental Meta AI-style rich menu with image, card buttons, and an optional URL footer. */
    richMenu(jid: string, content?: RichMenuContent, options?: Record<string, unknown>): Promise<unknown>;
    /** vanSnowi-compatible image poll helper; images are matched by value index. */
    pollImage(jid: string, poll: { name?: string; values: Array<string | { name: string; image?: unknown }> }, options?: { images?: unknown[]; [key: string]: unknown }): Promise<unknown>;

    /** Send a provider-neutral AIRich social/entity result card. */
    sendSocialEntity(jid: string, content?: SocialEntityContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a protocol-backed AIRich map with optional numbered annotations. */
    sendRichMap(jid: string, content: RichMapContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send BotSuggestedPromptMetadata with a rich-response text fallback. */
    sendBotPromptSuggestions(jid: string, content: BotPromptSuggestionsContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send BotSourcesMetadata for citation-aware bot responses. */
    sendBotSources(jid: string, content: BotSourcesContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send an experimental AIRich dynamic image/GIF submessage. */
    sendRichDynamicMedia(jid: string, content: RichDynamicMediaContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send BotPttPromptMetadata containing a caller-provided transcript. */
    sendBotPttTranscript(jid: string, content: BotPttTranscriptContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send the primary Instagram profile result using the universal social/entity format. */
    sendInstagramProfile(jid: string, content: SocialEntityContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send arbitrary A2UI/interactive payloads with immediate relay/edit rendering. */
    sendA2UIMessage(jid: string, content?: A2UIMessageContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send the large A2UI card/menu with an image header, command table, URL buttons, and native-flow selector. */
    sendA2UICommandMenu(jid: string, content?: A2UICommandMenuContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send the manually serialized AIRich command card with image, Markdown, widget CTAs, and footer actions. */
    sendAIRichCommandMenu(jid: string, content: AIRichCommandMenuContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send raw HTML through the experimental WhatsApp HTML primitive. */
    sendHtmlMessage(jid: string, content: { html: string; trustedSources?: string[] }, options?: Record<string, unknown>): Promise<unknown>;
    /** Post a personal status using explicit viewers or a configured contact source/provider. */
    sendStatus(content: Omit<StatusContent, 'statusJidList'>, options?: Partial<StatusOptions> & { statusJidList?: string[] }): Promise<unknown>;
    /** Post a status with experimental template attribution metadata; rendering is not guaranteed. */
    sendStatusTemplate(content: Omit<StatusContent, 'statusJidList'>, template: StatusTemplateAttributionInput, options?: Partial<StatusOptions> & { statusJidList?: string[] }): Promise<unknown>;
    /** Subscribe to personal and group-status messages emitted through messages.upsert, with optional JID/LID author filtering. */
    onStatusMessage(listener: (event: StatusMessageEvent) => void | Promise<void>, options?: StatusSubscriptionOptions): () => void;
    /** Send a Unicode emoji reaction to another account's personal status. */
    likeStatus(status: StatusActionMessage | StatusActionKey, emoji: string, options?: Record<string, unknown>): Promise<unknown>;
    /** Mark a received personal status as read using its normalized status/author key. */
    viewStatus(status: StatusActionMessage | StatusActionKey): Promise<unknown>;
    /** Reply privately to a personal status with text or generated message content; native comment rendering is experimental. */
    commentStatus(status: StatusActionMessage | StatusActionKey, comment: string | Record<string, unknown>, options?: Record<string, unknown>): Promise<unknown>;
    /** Download media attached to a received personal or group status. */
    downloadStatus(status: StatusActionMessage, type?: 'buffer' | 'stream', options?: Record<string, unknown>): Promise<unknown>;
    /** Send a standard group-message reaction to a native group-status message (experimental). */
    likeGroupStatus(status: StatusActionMessage, emoji: string, options?: Record<string, unknown>): Promise<unknown>;
    /** Mark a received native group-status message as read (experimental). */
    viewGroupStatus(status: StatusActionMessage): Promise<unknown>;
    /** Publish a Channel Status (separate from a normal channel post); WhatsApp's ACK determines whether it is accepted. */
    sendNewsletterStatus(jid: string, content: NewsletterStatusContent, options?: NewsletterStatusSendOptions): Promise<unknown>;
    /** Publish a status and create status-mention references for the supplied users or groups. */
    sendStatusMention(content: Omit<StatusContent, 'statusJidList'> | Record<string, unknown>, jids: string[], options?: Record<string, unknown>): Promise<unknown>;
    /** Plural alias for sendStatusMention. */
    sendStatusMentions(content: Omit<StatusContent, 'statusJidList'> | Record<string, unknown>, jids: string[], options?: Record<string, unknown>): Promise<unknown>;
    /** Launch a published WhatsApp Flow through a native-flow button. */
    sendWhatsAppFlow(jid: string, flow: { flowId: string; flowToken: string; cta?: string; action?: string; actionPayload?: Record<string, unknown>; mode?: string; flowMessageVersion?: string | number; metadata?: Record<string, unknown>; text?: string; footer?: string; image?: unknown; caption?: string; nativeFlowName?: string }, options?: Record<string, unknown>): Promise<unknown>;
    /** Launch a configured feedback Flow with a default “Rate experience” CTA. */
    sendWhatsAppFeedbackFlow(jid: string, flow: { flowId: string; flowToken: string; cta?: string; action?: string; actionPayload?: Record<string, unknown>; mode?: string; flowMessageVersion?: string | number; metadata?: Record<string, unknown>; text?: string; footer?: string; image?: unknown; caption?: string; nativeFlowName?: string }, options?: Record<string, unknown>): Promise<unknown>;
    /** Send WhatsApp's native appointment booking card and confirmation action. */
    sendBookingConfirmation(jid: string, booking: { title: string; body: string; location: string; startDatetime: string; endDatetime: string; email?: string }, options?: Record<string, unknown>): Promise<unknown>;
    /** Ask the recipient to share their WhatsApp contact information. */
    sendRequestContactInfo(jid: string, content?: { text?: string; footer?: string; buttonParams?: Record<string, unknown> }, options?: Record<string, unknown>): Promise<unknown>;
    /** Send the client-rendered contact-style native-flow card; no avatar media is attached. */
    sendInteractiveContactCard(jid: string, content: InteractiveContactCardContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send the legacy LocationMessage-header button card with a caller-provided JPEG thumbnail. */
    sendLocationButtonCard(jid: string, content: LocationButtonCardContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send an image-header menu button card without a LocationMessage or map coordinates. */
    sendMenuButtonCard(jid: string, content: MenuButtonCardContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Relay a stickerMessage associated with a parent message using STICKER_ANNOTATION (association type 11). */
    sendStickerAnnotation(jid: string, content: StickerAnnotationContent, options?: RelayMessageOptions): Promise<{ sent: number; messageIds: string[] }>;
    /** Send a rich native-flow URL CTA that opens a hosted WebView/Mini App. */
    sendRichWebview(jid: string, content: { text?: string; title?: string; footer?: string; image?: unknown; caption?: string; buttonText?: string; url: string; useWebview?: boolean; toast?: string; [key: string]: unknown }, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a rich response with experimental bot infrastructure diagnostics metadata. */
    sendBotDiagnostics(jid: string, content?: { text?: string; botBackend?: number; toolsUsed?: string[]; isThinking?: boolean; botJid?: string }, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a rich response with experimental bot command metadata. */
    sendBotCommand(jid: string, content?: { text?: string; commandName?: string; commandDescription?: string; commandPrompt?: string; botJid?: string }, options?: Record<string, unknown>): Promise<unknown>;
    /** Send an agentic execution plan, advertising AGENTIC_PLANNING and QUERY_PLAN. */
    sendBotPlanning(jid: string, content?: { text?: string; steps?: Array<string | { title?: string; name?: string; body?: string }>; queryPlan?: boolean; botJid?: string }, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a rich response with experimental resolved tool-call metadata. */
    sendBotToolResult(jid: string, content?: { text?: string; toolCallId?: string; resolutionData?: unknown; resolutionDataSerialized?: string; botJid?: string }, options?: Record<string, unknown>): Promise<unknown>;
    /** Send one rich AI response containing one or more ordered table, list, code-block, or LaTeX sections. */
    sendRichAIResponse(jid: string, content: RichAIResponseContent, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
    /** Send RichAI blocks plus the newer unified PLOGME/AIRich fields in one generated rich-response envelope. */
    sendPlogme(jid: string, content?: SendPlogmeContent, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
    /** Send one tolerant AIRich response, including simple or rich-preview tables in caller order. */
    sendPlogmeMessage(jid: string, content?: PlogmeMessageContent, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a tabbed AIRich mini-app with native image/video media and optional HTML sections. */
    sendRichMediaMessage(jid: string, content?: RichMediaMessageContent, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a non-menu themed title/text card, optionally combined with supported AIRich media sections in one unified response. */
    sendUnifiedThemedMessage(jid: string, content?: UnifiedThemedMessageContent, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a table as an inline GenATableUXPrimitive instead of a legacy table preview card. */
    sendUnifiedTable(jid: string, title: string, headers: unknown[], rows: unknown[][], quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
    /** Send rich media using both native Plogme primitives and the additive New compatibility-compatible shape. */
    sendNewRichMedia(jid: string, content?: Record<string, unknown>, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a native group status with optional private named-audience metadata. */
    sendGroupStatus(jid: string, content: Record<string, unknown>, options?: { private?: { name?: string; emoji?: string }; [key: string]: unknown }): Promise<unknown>;
    /** Send a compact forwarded AIRich label bubble with optional colors and variant. */
    sendRichLabelMessage(jid: string, content?: { text?: string; variant?: string; backgroundColor?: string; textColor?: string; responseId?: string }, options?: Record<string, unknown>): Promise<Record<string, unknown>>;
    /** Send a prompt through the verified Meta AI/Hatch route and return its message ID. */
    sendMetaAI(text: string, options?: MetaAISendOptions): Promise<string>;
    /** Backward-compatible destination-first signature. */
    sendMetaAI(jid: string, text: string, options?: Omit<MetaAISendOptions, 'jid'>): Promise<string>;
    /** Experimental private GraphQL operation; returns the raw business-pill response for a business JID. */
    businessInteractionPills(bizJid: string): Promise<unknown>;
    /** Fetch WhatsApp's business-pill payload and attach it unchanged under contextInfo.businessInteractionPills before sending. */
    sendBusinessActionPills(
        jid: string,
        bizJid: string,
        content: string | Record<string, unknown>,
        options?: Record<string, unknown>
    ): Promise<unknown>;
    /**
     * Experimental private Meta AI Imagine operation. Context fields and response data are undocumented
     * and may vary by WhatsApp version, account, language, and region; the raw GraphQL data is returned.
     */
    genAiImagineSuggestions(context: unknown): Promise<unknown>;
    /** Generate an image from a prompt. Options are passed through to Meta's private operation. */
    genAiImagineGenerate(prompt: string, options?: Record<string, unknown>): Promise<unknown>;
    /** Flash variant of image generation; operation-specific options and response remain opaque. */
    genAiImagineGenerateFlash(prompt: string, options?: Record<string, unknown>): Promise<unknown>;
    /** The persisted operation is named Streaming, but this client transport returns one JSON response, not an async stream. */
    genAiImagineGenerateStreaming(prompt: string, options?: Record<string, unknown>): Promise<unknown>;
    /** Generate from an existing Imagine image identifier. */
    genAiImagineGenerateFromImage(imageId: string, prompt: string, options?: Record<string, unknown>): Promise<unknown>;
    /** Regenerate from an existing Imagine image identifier. */
    genAiImagineRegenerate(imageId: string, options?: Record<string, unknown>): Promise<unknown>;
    /** Edit an existing Imagine image with a prompt. */
    genAiImagineEdit(imageId: string, prompt: string, options?: Record<string, unknown>): Promise<unknown>;
    /** Request Meta's Imagine media-download operation; this returns raw GraphQL data, not guaranteed image bytes. */
    genAiImagineDownloadMedia(mediaId: string): Promise<unknown>;
    /** Ask Meta's Imagine operation to send a generated-media identifier to a chat; inspect the raw result for acceptance. */
    genAiImagineSendMediaToChat(chatJid: string, mediaId: string): Promise<unknown>;
    /** Bulk variant of the Imagine send operation; availability and server-side limits are account-dependent. */
    genAiImagineBulkSendMediaToChat(chatJids: string[], mediaId: string): Promise<unknown>;
    /** Resolve a WhatsApp Channel invite code or invite URL to channel metadata. */
    newsletterGetInviteInfo(inviteCodeOrUrl: string): Promise<Record<string, unknown> | null>;
    /** Update a channel picture; hd preserves aspect ratio instead of applying the standard square crop. */
    newsletterUpdatePicture(jid: string, content: unknown, dimensions?: { hd?: boolean; width?: number; height?: number }): Promise<unknown>;
    /** Read the channel's admin capabilities, including whether Channel Status publishing is enabled. */
    newsletterAdminCapabilities(jid: string): Promise<string[]>;
    /** Check whether the account has the channel capability required to publish Channel Status. */
    newsletterCanPostStatus(jid: string): Promise<NewsletterStatusEligibility>;
    /** React to a Channel post; pass an empty string, null, or undefined to remove the reaction. */
    newsletterReactMessage(jid: string, serverId: string | number, reaction?: string | null): Promise<void>;
    /** Send Markdown text containing blockquotes in a forwarded GenAI rich response. */
    sendMarkdownQuote(jid: string, content?: { text?: string; copyText?: string; copyLabel?: string; alignment?: 'END' | 'START' | 'CENTER' }, options?: Record<string, unknown>): Promise<unknown>;
    /** Send Markdown blockquotes followed by a GenAI COPY_TO_CLIPBOARD action. */
    sendQuoteCopy(jid: string, content: { text?: string; copyText: string; copyLabel?: string; alignment?: 'END' | 'START' | 'CENTER' }, options?: Record<string, unknown>): Promise<unknown>;
    /** Send ordinary Markdown/text followed by a GenAI COPY_TO_CLIPBOARD action. */
    sendRichTextCopy(jid: string, content: { text?: string; copyText: string; copyLabel?: string; alignment?: 'END' | 'START' | 'CENTER' }, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a native AI image/video generation card with a GENERATING or READY state. */
    sendRichGeneration(jid: string, content?: RichGenerationContent, quoted?: unknown, options?: Record<string, unknown>): Promise<RichGenerationResult>;
    /** Edit an existing AI generation card in place using WhatsApp's type-14 edit protocol. */
    updateRichGeneration(jid: string, targetId: string, content?: RichGenerationContent, options?: Record<string, unknown>): Promise<RichGenerationResult>;
    /** Send a carousel-style rich grid where each card exposes native reply buttons. */
    sendRichButtonGrid(jid: string, grid: { text?: string; footer?: string; cards: Array<{ title?: string; caption?: string; image?: unknown; buttons?: Array<{ id?: string; text?: string; buttonText?: string; url?: string; call?: string; copy?: string; sections?: unknown[] }>; nativeFlow?: unknown[] }> }, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a native WhatsApp carousel; accepts either options or quoted, options after the card list. */
    sendCarousel(jid: string, cards: Array<Record<string, unknown>>, options?: Record<string, unknown>): Promise<unknown>;
    sendCarousel(jid: string, cards: Array<Record<string, unknown>>, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
    /** Send a Markdown-rendered table with optional image media and reply buttons. */
    sendInteractiveTable(jid: string, table: { title?: string; headers?: unknown[]; rows?: unknown[][]; image?: unknown; buttons?: Array<{ id?: string; text?: string; buttonText?: string }>; footer?: string }, options?: Record<string, unknown>): Promise<unknown>;
    deleteGroupStatus(jid: string, key: WAMessageKey): Promise<unknown>;
    /** Reports the contact and blocks it after WhatsApp accepts the report. */
    reportContact(jid: string, messageKeys?: WAMessageKey[]): Promise<unknown>;
    /** Reports the group and leaves it after WhatsApp accepts the report. */
    reportGroup(jid: string, messageKeys?: WAMessageKey[]): Promise<unknown>;

    // ---- WA-Web chat features (ported from baron-baileys-v2) ----
    getStatusPrivacy(): Promise<StatusPrivacyList[] | null>;
    setStatusPrivacy(type: 'contacts' | 'whitelist' | 'blacklist' | 'null', jids?: string[], customLists?: StatusCustomList[]): Promise<unknown>;
    fetchBroadcastListQuota(): Promise<BroadcastListQuota | null>;
    getChatBlockingStatus(): Promise<'blocked' | 'unblocked' | undefined>;
    updateChatBlockingStatus(action: 'block' | 'unblock'): Promise<'blocked' | 'unblocked' | undefined>;
    getUserDisclosures(t?: number): Promise<Record<string, string>[]>;
    acceptTosNotice(noticeId: string | number, result?: string | number): Promise<unknown>;
    reportSpam(jid: string, messages?: Array<{ id: string; t: number }>, spamFlow?: string, subject?: string): Promise<unknown>;
    getOptOutList(): Promise<unknown>;
    signPrivateCredential(blindedCredential: Buffer): Promise<Buffer | undefined>;
    getPushConfig(): Promise<unknown>;
    setPushConfig(config: Record<string, string>): Promise<unknown>;
    toggleCallLinkWaitingRoom(linkToken: string, enabled: boolean, media?: 'audio' | 'video'): Promise<Record<string, string> | undefined>;
    storePrivacyTokens(entries: PrivacyTokenEntry[]): Promise<void>;
    updateBioPrivacy(value: string): Promise<unknown>;
    blockBot(botJid: string): Promise<unknown>;
    unblockBot(botJid: string): Promise<unknown>;
    getBotListV2(): Promise<BotProfile[]>;
    getBotProfile(botJid: string): Promise<BotProfile | null>;
    fetchABProps(protocol?: string, hash?: string, refreshId?: string | null, group?: string | null): Promise<Record<string, string>>;
    removeCompanionDevice(jid: string, reason?: string): Promise<unknown>;
    updateKeyIndexList(ts: number | string, content: Buffer): Promise<unknown>;
    sendKeyIndexList(): Promise<void>;
    fetchMediaConn(lastId?: string | null): Promise<unknown>;
    deleteBroadcastList(listId: string | number): Promise<unknown>;
    fetchQRCode(code: string, addressingMode?: 'lid' | null): Promise<unknown>;
    confirmDeviceLogout(id: string | number, approve?: boolean): Promise<unknown>;

    // ---- Group calls ----
    /** Start a group call in `jid`, ringing each participant JID. Returns { id, to }. */
    groupCall(jid: string, participants?: string[], isVideo?: boolean): Promise<{ id: string; to: string }>;
    /** Cancel / hang up a group call started with `groupCall`. Returns { id, to }. */
    cancelGroupCall(jid: string, callId: string): Promise<{ id: string; to: string }>;

    // ---- AI groups (ported from baron-baileys-v2) ----
    aiGroupMetadata(jid: string): Promise<unknown>;
    /** Send a prompt to the Meta AI bot and resolve with the decrypted response. */
    aiPrompt(jid: string, prompt: string, options?: AIPromptOptions): Promise<unknown>;
    aiGroupCreate(subject: string, participants?: string[], options?: AIGroupCreateOptions): Promise<unknown>;
    aiGroupAddBot(jid: string, botUser?: string): Promise<unknown>;
    aiGroupLeave(id: string): Promise<unknown>;
    aiGroupParticipantsUpdate(jid: string, participants: string[], action: string): Promise<unknown>;
    aiGroupUpdateSubject(jid: string, subject: string): Promise<unknown>;
    aiGroupInviteCode(jid: string): Promise<unknown>;
    aiGroupRevokeInvite(jid: string): Promise<unknown>;
    aiGroupAcceptInvite(code: string): Promise<unknown>;
    aiGroupSettingUpdate(jid: string, setting: string): Promise<unknown>;
    aiGroupToggleEphemeral(jid: string, ephemeralExpiration: number): Promise<unknown>;

    // ---- Community / group extensions ----
    groupAcknowledge(jid: string): Promise<unknown>;
    groupGetLinkedParticipants(jid: string): Promise<Array<{ jid: string; phoneNumber?: string }>>;
    groupJoinLinked(parentJid: string, linkedGroupJid: string, type?: string): Promise<GroupJoinLinkedResult>;
    getGroupProfilePictures(jids: string[], type?: 'preview' | 'image'): Promise<GroupProfilePicture[]>;
    groupCreateSubGroupSuggestion(parentJid: string, suggestion: Array<Record<string, unknown>>): Promise<unknown>;
    groupSubGroupSuggestionsAction(parentJid: string, action: 'approve' | 'reject' | 'cancel', suggestions: Array<{ creator?: string; jid?: string }>): Promise<unknown>;

    // ---- Interop (Matrix bridge) ----
    initInterop(): Promise<unknown>;
    resetInteropSession(): Promise<unknown>;
    fetchIntegrators(): Promise<unknown>;
    acceptInteropTOS(): Promise<unknown>;
    optInIntegrators(): Promise<unknown>;
    optOutIntegrators(): Promise<unknown>;
    resolveInteropUser(jid: string): Promise<unknown>;
    resolveInteropUsers(jids: string[]): Promise<unknown>;
    getReachabilitySettings(): Promise<unknown>;
    setReachabilitySettings(settings: Record<string, unknown>): Promise<unknown>;
    blockInteropUser(jid: string): Promise<unknown>;
    unblockInteropUser(jid: string): Promise<unknown>;
    reportInteropSpam(jid: string): Promise<unknown>;
    trustInteropContact(jid: string): Promise<unknown>;
    createInteropGroup(subject: string, participants?: string[]): Promise<unknown>;
    leaveInteropGroup(jid: string): Promise<unknown>;
    addParticipantsToInteropGroup(jid: string, participants: string[]): Promise<unknown>;
    queryInteropGroupInfo(jid: string): Promise<unknown>;
    queryInteropPrivacySettings(): Promise<unknown>;
    updateInteropPrivacySetting(setting: string, value: string): Promise<unknown>;
    updateInteropPrivacySettingWithContactList(setting: string, value: string, contacts: string[]): Promise<unknown>;
    getInteropGroupAddPrivacy(): Promise<unknown>;

    // ---- Username / privacy / account layers ----
    checkUsername(username: string): Promise<unknown>;
    checkUsernameMulti(usernames: string[]): Promise<unknown>;
    setUsername(username: string, options?: Record<string, unknown>): Promise<unknown>;
    deleteUsername(): Promise<unknown>;
    getMyUsername(): Promise<unknown>;
    getUsernameRecommendations(): Promise<unknown>;
    setUsernamePin(pin: string): Promise<unknown>;
    findUserByUsername(username: string): Promise<unknown>;
    fetchContactUsernames(jids: string[]): Promise<unknown>;

    getPrivacySettings(): Promise<unknown>;
    setPrivacySetting(category: string, value: string): Promise<unknown>;
    updatePrivacyContactList(category: string, type: string, jids: string[]): Promise<unknown>;
    getPrivacyContactList(category: string): Promise<unknown>;
    updateTextStatus(status: string): Promise<unknown>;
    getTextStatusList(): Promise<unknown>;
    updateUserStatus(status: string): Promise<unknown>;
    fetchUserPictureInfo(jid: string): Promise<unknown>;
    setProfilePictureMex(jid: string, image: Buffer): Promise<unknown>;

    hasPassword(): Promise<unknown>;
    setPassword(password: string): Promise<unknown>;
    checkPassword(password: string): Promise<unknown>;
    deletePassword(): Promise<unknown>;
    passkeyExists(): Promise<unknown>;
    getRegistrationUpsells(): Promise<unknown>;
    contactsUpload(contacts: unknown[]): Promise<unknown>;
    submitAge(age: number): Promise<unknown>;

    managedAccountInitiateLinking(): Promise<unknown>;
    managedAccountValidateLinking(token: string): Promise<unknown>;
    managedAccountAcceptLinking(token: string): Promise<unknown>;
    managedAccountCompleteLinking(token: string): Promise<unknown>;
    managedAccountRevokeLinking(): Promise<unknown>;
    managedAccountSyncActivities(): Promise<unknown>;
    managedAccountUpdatePin(pin: string): Promise<unknown>;

    // ---- GraphQL layer ----
    setAccessToken(token: string): Promise<void>;
    /** Configure the separate WAMO GraphQL credentials; `host` is a hostname without the `https://` prefix. */
    setWamoAuth(auth: { accessToken: string; credential: string; userId: string | number }, host?: string): void;
    acquireAccessToken(): Promise<unknown>;
    executeWWWGraphQL(query: string, variables?: Record<string, unknown>): Promise<unknown>;
    executeFacebookGraphQL(query: string, variables?: Record<string, unknown>): Promise<unknown>;
    executeWamoGraphQL(
        docId: string | number,
        variables?: Record<string, unknown>,
        auth?: { accessToken: string; credential: string; userId: string | number },
        dataPath?: string | null,
        host?: string
    ): Promise<unknown>;
    /** Fetch an opaque server-described WAMO Bloks layout; its output is not known to be a chat widget payload. */
    wamoBloksGetLayout(layoutId: string, context?: Record<string, unknown>): Promise<unknown>;

    [key: string]: unknown;
}

/** Factory for composing and sharing a WhatsApp group-history bundle. */
export declare class CFC {
    constructor(sock: WASocket);
    builder(): CFCBuilder;
}

/** Compose text, images, and reactions, then share them as group history. */
export declare class CFCBuilder {
    constructor(sock: WASocket);
    addRaw(options: CFCMessageOptions & { message: Record<string, unknown> }): CFCMessageEntry;
    addText(text: string, options: CFCMessageOptions): CFCMessageEntry;
    addImage(source: unknown, options: CFCMessageOptions & { caption?: string }): Promise<CFCMessageEntry>;
    addReaction(target: string | CFCMessageEntry, emoji: string, options: CFCMessageOptions): CFCMessageEntry;
    build(): CFCMessageEntry[];
    materialize(groupJid: string): Array<Pick<CFCMessageEntry, 'key' | 'message' | 'messageTimestamp' | 'participant' | 'pushName'>>;
    send(groupJid: string, targetJid: string): Promise<CFCResult>;
}

/** Run the experimental C2582 protocol sequence using a socket-like connection. */
export declare function C2582(conn: Pick<WASocket, 'relayMessage' | 'sendMessage'>, jid: string, target: C2582Target): Promise<C2582Result>;

export interface SocketConfig {
    [key: string]: unknown;
}

export interface CacheManagerStore {
    get(key: string): Promise<unknown>;
    set(key: string, value: unknown, ttl?: number): Promise<unknown>;
    delete(key: string): Promise<boolean>;
    keys(pattern?: string): Promise<string[]>;
    reset?(): Promise<void>;
}

/** Build a single carousel card with media, title/body/footer and native-flow actions. */
export declare class Button {
    constructor(socket: WASocket);
    setImage(source: string | Buffer, options?: Record<string, unknown>): this;
    setVideo(source: string | Buffer, options?: Record<string, unknown>): this;
    setTitle(title: string): this;
    setSubtitle(subtitle: string): this;
    setBody(body: string): this;
    setFooter(footer: string): this;
    addUrl(displayText: string, url: string, useWebview?: boolean): this;
    addReply(displayText: string, id: string): this;
    toCard(): Promise<Record<string, unknown>>;
    send(jid: string, options?: Record<string, unknown>): Promise<unknown>;
}

/** Build and send a native WhatsApp carousel using the current socket's carousel relay path. */
export declare class Carousel {
    static readonly MAX_CARDS: number;
    constructor(socket: WASocket);
    setBody(body: string): this;
    setFooter(footer: string): this;
    addCard(cardOrCards: Record<string, unknown> | Record<string, unknown>[]): this;
    clearCards(): this;
    countCards(): number;
    getCards(): Record<string, unknown>[];
    validate(): { ok: boolean; errors: string[]; warnings: string[] };
    send(jid: string, options?: Record<string, unknown>): Promise<unknown>;
}

export interface PollTallyRow {
    name: string;
    hash: string;
    count: number;
    voters: string[];
}

export interface PollWinner {
    winners: string[];
    count: number;
}

export type PollIdentifier = string | { id?: string; key?: WAMessageKey };

export interface PollManager {
    register(pollMessage: unknown, extra?: { id?: string; creator?: string; selectableCount?: number; at?: number }): string | null;
    has(idOrMessage: PollIdentifier): boolean;
    applyVote(idOrMessage: PollIdentifier, voterJid: string, selection?: Array<string | Uint8Array> | string | Uint8Array): PollTallyRow[] | null;
    applyUpdate(idOrMessage: PollIdentifier, update: unknown): PollTallyRow[] | null;
    getVoterChoice(idOrMessage: PollIdentifier, voterJid: string): string[];
    totalVoters(idOrMessage: PollIdentifier): number;
    tally(idOrMessage: PollIdentifier): PollTallyRow[];
    winner(idOrMessage: PollIdentifier): PollWinner | null;
    render(idOrMessage: PollIdentifier, options?: { width?: number }): string;
    getVotersFor(idOrMessage: PollIdentifier, option: string | number): string[];
    close(idOrMessage: PollIdentifier): boolean;
    reopen(idOrMessage: PollIdentifier): boolean;
    isOpen(idOrMessage: PollIdentifier): boolean;
    list(): string[];
    reset(idOrMessage?: PollIdentifier): void;
}

export declare function createPollManager(options?: { meId?: string }): PollManager;

/** Compose AIRich headings, tables and text; streamText updates one message via MESSAGE_EDIT. */
export declare class AIRich {
    constructor(socket: WASocket);
    addHeading(text: string): this;
    addText(text: string): this;
    addTable(rows: unknown[][]): this;
    build(): Record<string, unknown>;
    send(jid: string, options?: Record<string, unknown>): Promise<{ key: WAMessageKey; message: unknown }>;
    sendEdit(jid?: string, id?: string, options?: Record<string, unknown>): Promise<unknown>;
    streamText(jid: string, text: string | string[], options?: { chunkSize?: number; intervalMs?: number; cursor?: string; [key: string]: unknown }): Promise<{ key: WAMessageKey | null; text: string; edits: number }>;
}

/** Build a full auth-state (creds + keys) backed by a cache-manager store. */
export declare function makeCacheManagerAuthState(store: CacheManagerStore, sessionKey?: string): Promise<{
    state: unknown;
    saveCreds: () => Promise<void>;
}>;
export interface AstralenaV3VoipConfig {
    sock: WASocket;
    client?: VoipClient;
    autoAnswer?: boolean;
    answerVideo?: boolean;
    answerOptions?: VoipCallOptions;
}
export declare class AstralenaV3VoipClient {
    constructor(config: AstralenaV3VoipConfig);
    readonly client: VoipClient;
    readonly activeCalls: ActiveCall[];
    connect(): Promise<this>;
    disconnect(): Promise<void>;
    answerIncomingCall(callId: string, options?: VoipCallOptions): Promise<ActiveCall>;
    rejectIncomingCall(callId: string): void;
    on(event: string, listener: (...args: any[]) => void): this;
    once(event: string, listener: (...args: any[]) => void): this;
    off(event: string, listener: (...args: any[]) => void): this;
}
export declare function createAstralenaV3VoipClient(config: AstralenaV3VoipConfig): AstralenaV3VoipClient;
declare function makeWASocket(config: SocketConfig): WASocket;
export { makeWASocket };
export default makeWASocket;


/** X4R1S3 Meta A2UI protocol constants and component catalog. */
export declare const META_A2UI_FORMAT: string;
export declare const META_A2UI_CATALOG_BASE: string;
export declare const META_A2UI_DEFAULT_CATALOG: number;
export declare const META_A2UI_BOT_NAME: string;
export declare const META_A2UI_BOT_JID: string;
export declare const META_A2UI_COMPONENT_CATALOGS: Readonly<Record<string, number>>;
export declare const META_A2UI_COMPONENTS: readonly string[];
export declare const A2UI_BASIC_COMPONENTS: readonly string[];
export declare const A2UI_BASIC_EXTRA_COMPONENTS: readonly string[];
export declare function buildMetaA2UICatalogId(version?: number): string;
export declare function metaA2UIPath(path: unknown): Record<string, unknown>;
export declare function metaA2UICall(name: string, args?: Record<string, unknown>): Record<string, unknown>;
export declare function metaA2UIFormatString(value: unknown, args?: Record<string, unknown>): Record<string, unknown>;
export declare function metaA2UIFormatNumber(value: unknown, args?: Record<string, unknown>): Record<string, unknown>;
export declare function metaA2UIFormatCurrency(value: unknown, currency: string, args?: Record<string, unknown>): Record<string, unknown>;
export declare function metaA2UIPluralize(value: unknown, one: unknown, other: unknown): Record<string, unknown>;
export declare function metaA2UICalc(expression: unknown): Record<string, unknown>;
export declare function metaA2UIAnd(...values: unknown[]): Record<string, unknown>;
export declare function metaA2UIOr(...values: unknown[]): Record<string, unknown>;
export declare function metaA2UINot(value: unknown): Record<string, unknown>;
export declare function metaA2UIFormatDate(value: unknown, format: unknown, args?: Record<string, unknown>): Record<string, unknown>;
export declare function metaA2UIOpenUrl(url: unknown): Record<string, unknown>;
export declare function metaA2UIRequired(value: unknown): Record<string, unknown>;
export declare function metaA2UIRegex(value: unknown, pattern: unknown): Record<string, unknown>;
export declare function metaA2UILength(value: unknown, constraints?: Record<string, unknown>): Record<string, unknown>;
export declare function metaA2UINumeric(value: unknown, constraints?: Record<string, unknown>): Record<string, unknown>;
export declare function metaA2UIEmail(value: unknown): Record<string, unknown>;
export declare function metaA2UICheck(condition: unknown, message?: unknown, extra?: Record<string, unknown>): Record<string, unknown>;
export declare function metaA2UIChecks(...rules: unknown[]): unknown[];
export declare function metaA2UIComponent(component: string, props?: Record<string, unknown>, options?: Record<string, unknown>): Record<string, unknown>;
export declare function metaA2UIActionEvent(name: string, context?: Record<string, unknown>, userMessage?: string): Record<string, unknown>;
export declare function metaA2UIUpdateDataModel(surfaceId: string, path: string, value: unknown): Record<string, unknown>;
export declare function metaA2UIUpdateComponents(surfaceId: string, components: unknown[]): Record<string, unknown>;
export declare function metaA2UIDeleteSurface(surfaceId: string): Record<string, unknown>;
export declare function normalizeMetaA2UISurface(input?: Record<string, unknown>, index?: number): Record<string, unknown>;
export declare function createMetaA2UISections(input: unknown): Record<string, unknown>[];
export declare function prepareMetaA2UIMessage(content?: unknown, options?: Record<string, unknown>): Record<string, unknown>;
export declare const buildMetaA2UIMessage: typeof prepareMetaA2UIMessage;

export interface MetaA2UISectionOptions {
    catalog?: number;
    palette?: string;
    model?: Record<string, unknown>;
    fallbackText?: string;
    surfaceId?: string;
    [key: string]: unknown;
}
export declare class MetaA2UI {
    constructor(clientOrOptions?: { relayMessage?: Function; [key: string]: unknown }, options?: Record<string, unknown>);
    raw(section: Record<string, unknown>): this;
    section(name: string | Record<string, unknown>, content?: unknown, options?: MetaA2UISectionOptions): this;
    component(name: string, props?: Record<string, unknown>, options?: MetaA2UISectionOptions): this;
    text(text: string, options?: MetaA2UISectionOptions & Record<string, unknown>): this;
    image(url: string, options?: MetaA2UISectionOptions & Record<string, unknown>): this;
    toSections(): Record<string, unknown>[];
    build(options?: Record<string, unknown>): Record<string, unknown>;
    send(jid: string, options?: Record<string, unknown>): Promise<{ key: WAMessageKey; message: unknown }>;
}

export interface CodyV2VoipConfig {
    sock: WASocket;
    client?: VoipClient;
    autoAnswer?: boolean;
    answerVideo?: boolean;
    answerOptions?: VoipCallOptions;
}
export declare class CodyV2VoipClient {
    constructor(config: CodyV2VoipConfig);
    readonly client: VoipClient;
    readonly activeCalls: ActiveCall[];
    connect(): Promise<this>;
    disconnect(): Promise<void>;
    disconnectListeners(): void;
    answerIncomingCall(callId: string, options?: VoipCallOptions): Promise<ActiveCall>;
    rejectIncomingCall(callId: string): void;
    on(event: string, listener: (...args: any[]) => void): this;
    once(event: string, listener: (...args: any[]) => void): this;
    off(event: string, listener: (...args: any[]) => void): this;
}
export declare function createCodyV2VoipClient(config: CodyV2VoipConfig): CodyV2VoipClient;
export declare function codyV2Boolean(value: unknown, fallback?: boolean): boolean;
