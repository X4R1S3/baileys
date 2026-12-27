/**
 * @X4R1S3
 *
 * File: lib/Utils/sync-action-utils.js
 * About: Sync action utils module for the X4R1S3 WhatsApp protocol client.
 * Important exports: processContactAction, emitSyncActionResults
 * Directions: Import the listed exports and preserve protocol, validation, and compatibility invariants when modifying.
 *
 * Copyright and attribution notice.
 * Do not copy, reproduce, redistribute, modify, or create derivative works
 * from this source without explicit written permission.
 */
import { proto } from '../../WAProto/index.js';
import { isLidUser, isPnUser } from '../WABinary/index.js';
// X4R1S3 INNOVATIONS: contact birthday helpers.
const BIRTHDAY_RE = /^(\d{4}-(\d{2})-(\d{2})|--(\d{2})-(\d{2}))$/;

const daysInMonth = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();

export const normalizeContactBirthday = (value) => {
    if (value === null || value === undefined || value === '') {
        return null;
    }
    if (typeof value !== 'string') {
        throw new Error('invalid contact birthday: expected a string or null');
    }

    let match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
        const year = Number(match[1]);
        const month = Number(match[2]);
        const day = Number(match[3]);
        if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
            throw new Error('invalid contact birthday: date is out of range');
        }
        return `${String(year).padStart(4, '0')}-${match[2]}-${match[3]}`;
    }

    match = value.match(/^--(\d{2})-(\d{2})$/);
    if (match) {
        const month = Number(match[1]);
        const day = Number(match[2]);
        if (month < 1 || month > 12 || day < 1 || day > daysInMonth(2000, month)) {
            throw new Error('invalid contact birthday: date is out of range');
        }
        return `--${match[1]}-${match[2]}`;
    }

    
    match = value.match(/^(\d{2})-(\d{2})$/);
    if (match) {
        const month = Number(match[1]);
        const day = Number(match[2]);
        if (month < 1 || month > 12 || day < 1 || day > daysInMonth(2000, month)) {
            throw new Error('invalid contact birthday: date is out of range');
        }
        return `--${match[1]}-${match[2]}`;
    }

    throw new Error('invalid contact birthday: use YYYY-MM-DD or --MM-DD');
};

export const buildContactBirthdayAction = (birthday, contact = {}) => {
    const normalizedBirthday = normalizeContactBirthday(birthday);
    const action = {};

    const fullName = contact.fullName ?? contact.displayName ?? contact.name;
    if (fullName !== undefined) {
        action.fullName = fullName || '';
    }
    const firstName = contact.firstName ?? contact.givenName;
    if (firstName !== undefined) {
        action.firstName = firstName || '';
    }
    const lidJid = contact.lidJid ?? contact.lid;
    if (lidJid !== undefined) {
        action.lidJid = lidJid || undefined;
    }
    const pnJid = contact.pnJid ?? contact.phoneNumber;
    if (pnJid !== undefined) {
        action.pnJid = pnJid || undefined;
    }
    const username = contact.username;
    if (username !== undefined) {
        action.username = username || undefined;
    }
    if (contact.nonE2EeType !== undefined) {
        action.nonE2EeType = contact.nonE2EeType;
    }
    if (contact.saveOnPrimaryAddressbook !== undefined) {
        action.saveOnPrimaryAddressbook = !!contact.saveOnPrimaryAddressbook;
    }
    else {
        action.saveOnPrimaryAddressbook = true;
    }

    if (normalizedBirthday !== null) {
        action.birthday = normalizedBirthday;
    }

    return action;
};

/**
 * Process contactAction and return events to emit.
 * Pure function - no side effects.
 */
export const processContactAction = (action, id, logger) => {
    const results = [];
    if (!id) {
        logger?.warn({ hasFullName: !!action.fullName, hasLidJid: !!action.lidJid, hasPnJid: !!action.pnJid }, 'contactAction sync: missing id in index');
        return results;
    }
    const lidJid = action.lidJid;
    const idIsPn = isPnUser(id);
    // PN is in index[1], not in contactAction.pnJid which is usually null
    const phoneNumber = idIsPn ? id : action.pnJid || undefined;
    // Always emit contacts.upsert
    results.push({
        event: 'contacts.upsert',
        data: [
            {
                id,
                name: action.fullName || action.firstName || action.username || undefined,
                lid: lidJid || undefined,
                phoneNumber
            }
        ]
    });
    // Emit lid-mapping.update if we have valid LID-PN pair
    if (lidJid && isLidUser(lidJid) && idIsPn) {
        results.push({
            event: 'lid-mapping.update',
            data: { lid: lidJid, pn: id }
        });
    }
    return results;
};
export const emitSyncActionResults = (ev, results) => {
    for (const result of results) {
        if (result.event === 'contacts.upsert') {
            ev.emit('contacts.upsert', result.data);
        }
        else {
            ev.emit('lid-mapping.update', result.data);
        }
    }
};