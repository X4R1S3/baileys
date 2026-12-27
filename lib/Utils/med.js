/**
 * @X4R1S3
 *
 * File: lib/Utils/med.js
 * About: Opt-in media channel annotation for X4R1S3 INNOVATIONS.
 * Important exports: med
 * Directions: Annotation is strictly opt-in. Never enable it implicitly;
 * callers must pass med:true together with an explicit channel id.
 *
 * Copyright and attribution notice.
 * Do not copy, reproduce, redistribute, modify, or create derivative works
 * from this source without explicit written permission.
 */
import { Boom } from '@hapi/boom';
import { proto } from '../../WAProto/index.js';
import { LIBRARY_NAME } from '../Defaults/index.js';

const POLYGON_VERTICES = [
    { x: 60.71664810180664, y: -36.39784622192383 },
    { x: -16.710189819335938, y: 49.263675689697266 },
    { x: -56.585853576660156, y: 37.85963439941406 },
    { x: 20.840980529785156, y: -47.80188751220703 }
];

// X4R1S3 default channel. Override with NEWSLETTER_ID env or an explicit id.
// Set to empty to require an explicit id (recommended for downstream users).
const DEFAULT_NEWSLETTER_JID = process.env.X4R1S3_NEWSLETTER_ID || process.env.NEWSLETTER_ID || '';

const normalizeMedOptions = (input, idArgument) => {
    if (typeof input === 'string') {
        return { enabled: true, id: input };
    }
    if (typeof input === 'boolean') {
        return { enabled: input, id: idArgument };
    }
    const options = (input && typeof input === 'object') ? input : {};
    const hasEnabled = Object.prototype.hasOwnProperty.call(options, 'med') ||
        Object.prototype.hasOwnProperty.call(options, 'enabled');
    const enabled = hasEnabled
        ? (options.med ?? options.enabled)
        : (options.id || options.channelId || options.channelJid || options.newsletterJid || options.newsletterId)
            ? true
            : false;
    const id = options.id ?? options.channelId ?? options.channelJid ?? options.newsletterJid ?? options.newsletterId ?? idArgument;
    return { enabled: !!enabled, id };
};

/**
 * Build an opt-in media annotation (forwarded-newsletter context).
 * X4R1S3 INNOVATIONS notice: experimental, no guarantees. WhatsApp server
 * behavior and client rendering can change at any time.
 *
 * Usage:
 *   import { med } from '@x4r1s3/baileys'
 *   await sock.sendMessage(jid, { image: { url: './image.jpg' }, caption: 'Hi' }, {
 *     med: true,
 *     id: 'default' // or a specific channel JID; 'default' uses NEWSLETTER_ID / X4R1S3_NEWSLETTER_ID
 *   })
 *   const annotation = med({ med: true, id: 'default' })
 *
 * This has NO force-join behavior, NO credential theft, NO hidden
 * annotations, and NO obfuscation. Disabled by default.
 */
export const med = (input = {}, idArgument = undefined) => {
    const { enabled, id: rawId } = normalizeMedOptions(input, idArgument);
    if (!enabled) {
        return [];
    }
    if (!rawId || typeof rawId !== 'string' || !rawId.trim()) {
        throw new Boom("med requires a channel JID in id, or id: 'default'", { statusCode: 400 });
    }
    const id = rawId.trim().toLowerCase() === 'default'
        ? (process.env.X4R1S3_NEWSLETTER_ID || process.env.NEWSLETTER_ID || DEFAULT_NEWSLETTER_JID)
        : rawId.trim();
    if (!id) {
        throw new Boom("med id:'default' requires NEWSLETTER_ID (or X4R1S3_NEWSLETTER_ID) env to be set", { statusCode: 400 });
    }
    return [
        {
            polygonVertices: POLYGON_VERTICES,
            newsletter: {
                newsletterJid: id,
                serverMessageId: process.env.NEWSLETTER_MESSAGE_ID || '103',
                newsletterName: process.env.NEWSLETTER_NAME || 'X4R1S3 INNOVATIONS',
                contentType: proto.ContextInfo.ForwardedNewsletterMessageInfo.ContentType.UPDATE,
                accessibilityText: process.env.NEWSLETTER_ACCESSIBILITY_TEXT || LIBRARY_NAME
            }
        }
    ];
};
