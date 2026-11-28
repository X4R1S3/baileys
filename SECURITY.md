# Security Policy

## Scope

`@x4r1s3/baileys` is a Node.js and TypeScript protocol toolkit that can be configured to access WhatsApp accounts, authentication state, contacts, messages, media, groups, newsletters, and business features. Treat all credentials, session files, private keys, phone numbers, message content, media, and exported databases as sensitive.

This policy covers the source code and package artifacts maintained in the X4R1S3/baileys repository. It does not make any security or compliance promise for an application, deployment, integration, dependency, account, or infrastructure built on top of the package.

## Supported versions

Security fixes are considered for the latest source on the `main` branch and the latest published package version when practical. Because WhatsApp protocol behavior and third-party dependencies can change independently, users should pin versions, review changes before upgrading, and test with a non-production account.

## Reporting a vulnerability

Please use the developer contact banner below to report suspected vulnerabilities privately. Include:

[![Developer X4R1S3 | x4r1s3@gmail.com](https://img.shields.io/badge/Developer-X4R1S3%20%7C%20x4r1s3%40gmail.com-B88CFF?style=for-the-badge&labelColor=07111F)](mailto:x4r1s3@gmail.com)



- the affected version or commit;
- a concise description of the security impact;
- reproducible steps or a minimal proof of concept;
- relevant runtime, operating-system, and dependency details; and
- a safe contact method for follow-up.

Do not include live session files, access tokens, private keys, personal data, phone numbers, or other secrets. Redact sensitive values before sending a report. Do not publicly disclose an exploitable issue until the maintainers have had a reasonable opportunity to review it.

Reports are reviewed in good faith, but the project does not guarantee a response time, a fix, a backport, a bounty, or continued support for any version.

## Deployment baseline

Operators are responsible for securing their own environments. At minimum:

- keep authentication directories and private keys outside public repositories and public logs;
- use least-privilege users, filesystem permissions, network policies, and secret stores;
- validate webhooks, media, URLs, native-flow input, commands, and other untrusted data;
- restrict automation to authorized accounts and consented recipients;
- use conservative rate limits, opt-out handling, duplicate suppression, and audit logs;
- review install scripts, optional dependencies, and generated protocol changes; and
- rotate credentials and investigate possible exposure immediately.

## Responsible use

Do not use this project to facilitate spam, harassment, phishing, credential theft, malware, unlawful surveillance, unauthorized account enumeration, private-data exfiltration, impersonation, platform-enforcement evasion, rate-limit bypassing, or other harmful or unlawful activity. Developers and operators are solely responsible for their applications, content, recipients, authorization, consent, compliance, and all consequences of their deployments.

This project is independent of WhatsApp LLC and Meta Platforms, Inc. It does not guarantee account standing, message delivery, protocol compatibility, uninterrupted availability, or compliance with WhatsApp’s terms or applicable law.
