/**
 * @X4R1S3
 *
 * File: lib/Utils/native-flow.js
 * About: Native flow module for the X4R1S3 WhatsApp protocol client.
 * Important exports: parseNativeFlowResponse, parseWhatsAppFlowResponse, buildWhatsAppFlowButton, makeWhatsAppFlowButton
 * Directions: Import the listed exports and preserve protocol, validation, and compatibility invariants when modifying.
 *
 * Copyright and attribution notice.
 * Do not copy, reproduce, redistribute, modify, or create derivative works
 * from this source without explicit written permission.
 */
const parseJsonObject = (value) => {
    if (!value) {
        return {};
    }
    if (typeof value === 'object') {
        return value;
    }
    try {
        const parsed = JSON.parse(value);
        return parsed && typeof parsed === 'object' ? parsed : {};
    }
    catch {
        return {};
    }
};

/**
 * Extracts a native-flow response from an incoming WhatsApp message.
 * Supports ordinary quick replies, single-select responses, and WhatsApp Flow
 * form responses carried by nativeFlowResponseMessage.paramsJson.
 */
export const parseNativeFlowResponse = (message) => {
    const content = message?.message || message;
    const response = content?.interactiveResponseMessage?.nativeFlowResponseMessage ||
        content?.nativeFlowResponseMessage;
    if (!response) {
        return null;
    }
    const params = parseJsonObject(response.paramsJson);
    const actionPayload = params.flow_action_payload || params.flowActionPayload || {};
    const data = params.data || params.response || params.form_data || params.formData || actionPayload.data || {};
    return {
        name: response.name || '',
        version: response.version,
        paramsJson: response.paramsJson || '',
        params,
        isFlow: response.name === 'galaxy_message' || response.name === 'flow' ||
            !!(params.flow_id || params.flow_token || params.flow_message_version),
        flowId: params.flow_id || params.flowId,
        flowToken: params.flow_token || params.flowToken,
        screen: params.screen || actionPayload.screen,
        action: params.flow_action || params.flowAction || actionPayload.action,
        actionPayload,
        data,
        buttonId: params.id || params.button_id || params.buttonId,
        displayText: params.display_text || params.displayText,
        raw: response
    };
};

/**
 * Extracts only completed or navigated WhatsApp Flow data from a message.
 * Returns null for ordinary native-flow buttons.
 */
export const parseWhatsAppFlowResponse = (message) => {
    const response = parseNativeFlowResponse(message);
    if (!response?.isFlow) {
        return null;
    }
    return response;
};

/**
 * Builds the native-flow button payload used to launch a published WhatsApp Flow.
 * The caller must own the Flow ID/token and publish the Flow through Meta's
 * WhatsApp Flows API or Flow Builder.
 */
export const buildWhatsAppFlowButton = ({
    flowId,
    flowToken,
    cta = 'Open form',
    action = 'navigate',
    actionPayload,
    mode = 'published',
    flowMessageVersion = '3',
    metadata,
    name = 'galaxy_message'
} = {}) => {
    if (!flowId) {
        throw new TypeError('flowId is required to launch a WhatsApp Flow');
    }
    if (!flowToken) {
        throw new TypeError('flowToken is required to launch a WhatsApp Flow');
    }
    return {
        name,
        flow_message_version: String(flowMessageVersion),
        flow_token: String(flowToken),
        flow_id: String(flowId),
        flow_cta: String(cta),
        flow_action: action,
        ...(actionPayload ? { flow_action_payload: actionPayload } : {}),
        ...(metadata ? { flow_metadata: metadata } : {})
    };
};

export const makeWhatsAppFlowButton = (flow) => ({
    name: flow?.nativeFlowName || 'galaxy_message',
    buttonParamsJson: JSON.stringify(buildWhatsAppFlowButton(flow))
});

/** Decode a submitted WhatsApp support/CSAT feedback Flow. */
export const parseWhatsAppFeedbackResponse = (message) => {
    const response = parseWhatsAppFlowResponse(message);
    if (!response) return null;
    const { satisfaction_level, question_answered, improvement_suggestion } = response.data || {};
    if (satisfaction_level === undefined && question_answered === undefined && improvement_suggestion === undefined) return null;
    return {
        ...response,
        feedback: {
            satisfactionLevel: satisfaction_level,
            questionAnswered: question_answered,
            improvementSuggestion: improvement_suggestion
        }
    };
};

/** Build WhatsApp's native appointment-booking confirmation button. */
export const buildBookingConfirmationButton = ({ location, startDatetime, endDatetime, email } = {}) => {
    if (typeof location !== 'string' || !location.trim()) throw new TypeError('location is required for a booking confirmation');
    for (const [name, value] of [['startDatetime', startDatetime], ['endDatetime', endDatetime]]) {
        if (typeof value !== 'string' || !value.trim() || Number.isNaN(Date.parse(value)) || !/(Z|[+-]\d{2}:\d{2})$/i.test(value)) {
            throw new TypeError(`${name} must be a valid ISO-8601 datetime with an explicit timezone`);
        }
    }
    if (Date.parse(endDatetime) <= Date.parse(startDatetime)) throw new TypeError('endDatetime must be later than startDatetime');
    if (email !== undefined && typeof email !== 'string') throw new TypeError('email must be a string when provided');
    return {
        name: 'booking_confirmation',
        buttonParamsJson: JSON.stringify({ location, start_datetime: startDatetime, end_datetime: endDatetime, ...(email ? { email } : {}) })
    };
};

/** Build WhatsApp's native request_contact_info button payload. */
export const buildRequestContactInfoButton = ({ buttonParams } = {}) => {
    if (buttonParams === undefined) {
        return { name: 'request_contact_info' };
    }
    if (!buttonParams || typeof buttonParams !== 'object' || Array.isArray(buttonParams)) {
        throw new TypeError('buttonParams must be an object when provided');
    }
    const serialized = JSON.stringify(buttonParams);
    return serialized === '{}'
        ? { name: 'request_contact_info' }
        : { name: 'request_contact_info', buttonParamsJson: serialized };
};
