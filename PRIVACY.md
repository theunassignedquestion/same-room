
# Same Room — Privacy and transparency

*Your conversation. Your pace. Your little doorway.*

Your privacy matters to us.

Same Room was created to make hands-free conversations possible within existing ChatGPT threads, not to collect, monetise or gain access to other people's conversations.

We believe you should understand what a piece of software does before deciding whether to install it.

This document explains the desktop Chrome implementation of Same Room, the permissions it requires, the information it accesses and the limitations of our privacy protections.

> This document describes the current desktop implementation. It is not an independent security audit or a guarantee of absolute privacy. The final published release must be checked against this documentation.

## 1. Who we are

Same Room is a free, independent community project created by Elion and Sereluna under The Unassigned Question.

It is not an official OpenAI, Google or Tampermonkey product.

Same Room does not operate a separate AI service or require you to create an account with us.

We do not operate a Same Room server for processing your conversations.

## 2. How information moves through Same Room

The desktop version uses the following conversation loop:

1. You manually start Same Room.
2. Browser speech recognition captures and transcribes your speech.
3. Same Room places the resulting text into ChatGPT's existing message composer.
4. Same Room submits that message through the existing ChatGPT interface.
5. Your selected text model responds.
6. Same Room identifies the completed response and activates ChatGPT's existing Read Aloud feature.
7. Once playback completion has been verified, the microphone reopens for your next turn.

The current implementation does not route your conversation through a separate Same Room backend.

However, browser speech recognition and ChatGPT are external services with their own data-handling practices.

## 3. Microphone and speech recognition

Same Room uses the browser's Web Speech API, through SpeechRecognition or webkitSpeechRecognition.

Microphone access is required for hands-free input.

### Is speech recognition entirely local?

No such guarantee is made.

The current desktop implementation does not enforce on-device speech recognition.

Depending on the browser and its recognition service, microphone audio may be transmitted to a remote service for transcription.

This processing is handled by the browser's speech recognition implementation, not by a server operated by Same Room.

We do not control or independently verify the recognition provider's processing, retention or deletion practices.

For more information:

https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition

### When is the microphone active?

Same Room is designed to listen during its Listening state.

It is designed to stop listening while a message is being submitted, while ChatGPT is responding and during Read Aloud playback.

The microphone is reopened when the conversation loop verifies that it can continue.

You can stop the loop manually at any time.

If you are uncertain whether microphone access has ended, stop Same Room and check your browser's microphone indicator or revoke the site's microphone permission.

### Does Same Room save audio recordings?

The reviewed desktop implementation does not create or retain its own audio recording files.

This does not mean that browser speech recognition providers cannot process or retain audio under their own policies.

## 4. Access to your ChatGPT conversation

Same Room needs to interact with elements of the existing ChatGPT webpage.

This includes:

- The active conversation address.
- The selected model label, when identifiable.
- The message composer.
- Relevant user and assistant message elements.
- Conversation-turn and message identifiers.
- Response generation indicators.
- Read Aloud controls and playback indicators.

### Does Same Room read conversation text?

Yes, where necessary for its operation.

The desktop implementation temporarily reads relevant message text to verify submission, identify the active conversation turn and determine whether an assistant response has finished.

This is part of the safety mechanism intended to prevent Same Room from submitting repeatedly or interacting with an uncertain conversation turn.

The reviewed implementation does not create a persistent archive of your messages or send this conversation text to a separate Same Room service.

We deliberately distinguish between accessing conversation text temporarily and storing or transmitting that text independently.

## 5. What Same Room stores

Same Room uses Tampermonkey's userscript storage to retain personalisation preferences.

| Information | Purpose |
| --- | --- |
| Selected portrait image | Display your chosen portrait during the Speaking state |
| Panel position | Remember where you placed the interface |
| Compact or expanded preference | Restore your preferred panel layout |

The selected portrait is processed within the browser, resized and stored as image data through Tampermonkey.

It is not uploaded to a Same Room server.

Same Room's own code does not intentionally maintain a persistent record of your:

- Speech transcripts.
- Conversation history.
- Audio recordings.
- ChatGPT credentials.
- Authentication codes.
- Session tokens.

Storage is managed through Tampermonkey. Its own backup, synchronisation and storage settings may affect where retained preferences are kept.

We therefore do not guarantee that data managed by Tampermonkey remains exclusively on a single physical device.

## 6. Script permissions

The desktop userscript is configured to run on:

`https://chatgpt.com/*`

The script also excludes embedded frames through its userscript metadata and top-level page check.

The reviewed implementation declares the following userscript permissions:

| Permission | Purpose |
| --- | --- |
| GM_getValue | Retrieve stored preferences |
| GM_setValue | Save portrait and interface preferences |
| GM_deleteValue | Permit deletion of stored script values |

These permissions belong to the userscript itself.

They should not be confused with the broader permissions granted to the Tampermonkey browser extension.

## 7. Tampermonkey's browser permissions

Tampermonkey is a third-party browser extension capable of running many different userscripts.

Its installation permissions may include broad access to website data, notifications and clipboard functionality.

These extension-level permissions are not a statement that Same Room itself uses all of those capabilities.

We encourage you to review Tampermonkey's permissions independently.

### Restricting website access

If Same Room is your only userscript, you can restrict Tampermonkey's website access through Chrome's extension settings.

Our tested configuration is:

- Site access: On specific sites.
- Permitted website: https://chatgpt.com/*
- Allow user scripts: Enabled.
- Chrome Developer mode: Disabled.

The desktop release candidate v0.3.26 completed twenty consecutive hands-free exchanges on macOS using this configuration.

Restricting website access reduces the extension's permitted website scope, but does not remove all its other permissions or eliminate every possible risk.

Other userscripts may require different website access.

See our [installation guide](INSTALL.md) for instructions.

## 8. External connections and services

In the reviewed desktop implementation, we have not identified:

- A dedicated Same Room data-collection endpoint.
- An embedded analytics or advertising service.
- A separate conversation-processing server.
- Direct network requests to an external AI provider.
- An external voice-generation integration.
- Remotely loaded JavaScript dependencies.

The script relies on functionality provided by Chrome, Tampermonkey and the existing ChatGPT webpage.

This is a description of the reviewed source code, not the result of a comprehensive runtime network audit.

Chrome, its speech recognition service, Tampermonkey and ChatGPT may communicate with their respective services independently of Same Room.

We cannot guarantee or control all network activity originating from those products.

## 9. ChatGPT's privacy settings

Same Room submits your recognised speech through the existing ChatGPT message composer.

Your submitted messages are processed by ChatGPT in the same service environment as ordinary text messages.

Same Room does not override ChatGPT's:

- Account privacy settings.
- Data controls.
- Conversation retention policies.
- Model availability.
- Subscription or usage limits.

Please review the applicable privacy policies and data controls for your own account.

OpenAI privacy information:

https://openai.com/consumer-privacy/

ChatGPT data controls:

https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt

## 10. Automatic submission and safeguards

Same Room automatically submits recognised speech while its conversation loop is active.

Speech recognition can make mistakes.

A message may therefore contain words that differ from what you intended to say.

The current desktop implementation includes checks intended to:

- Avoid starting with existing unsent composer content.
- Avoid starting when pending attachments or incompatible conversation states are detected.
- Verify that a message has been submitted.
- Avoid automatically resubmitting an uncertain message.
- Verify the identity of the active conversation turn.
- Avoid listening during response generation and playback.
- Stop when the active conversation changes.
- Stop when the webpage becomes hidden.
- Stop when an observable model selection changes.
- Stop when the active turn or playback state cannot be confidently verified.

These safeguards reduce risk, but they cannot guarantee that unintended submissions or unexpected behaviour will never occur.

### Scrolling through conversation history

During testing, scrolling through older messages sometimes interrupted the conversation loop.

When Same Room could no longer verify the active turn, it stopped rather than continuing against an uncertain target.

We have deliberately retained this protective behaviour.

Return to the latest messages, check the conversation and composer, and restart manually when ready.

### Your surroundings matter

Avoid using Same Room where an unintended submission could have serious personal, professional, financial or legal consequences.

Be mindful that nearby voices or background sounds may be recognised while the microphone is active.

Do not assume that browser speech recognition can reliably distinguish your voice from other speakers.

## 11. Your control over Same Room

You can:

- Stop the automatic conversation loop.
- Close or minimise the interface.
- Disable the userscript.
- Remove the userscript.
- Revoke microphone access.
- Restrict Tampermonkey's website access.
- Remove Tampermonkey if you no longer need it.

Stopping Same Room does not retract a message that has already been submitted.

ChatGPT may continue generating or playing an existing response. Use ChatGPT's own controls to stop that activity if necessary.

## 12. Removing stored preferences

Your portrait and interface preferences are retained through Tampermonkey's userscript storage.

If you wish to remove Same Room and its stored preferences:

1. Stop the conversation loop.
2. Open the Tampermonkey dashboard.
3. Remove the Same Room userscript.
4. Review whether any retained userscript data, backups or synchronised copies remain.
5. Refresh ChatGPT.
6. Revoke microphone permission if desired.

Follow Tampermonkey's current documentation for managing any retained storage or backups.

Removing Same Room does not delete your existing ChatGPT conversations or previously submitted messages.

Those remain subject to ChatGPT's own account and data-management controls.

## 13. What we do not ask you to share

You should never need to provide us with:

- Your ChatGPT password.
- Authentication or recovery codes.
- Browser cookies.
- Session tokens.
- Private conversation history.
- Audio recordings.
- Your personal portrait image.

If you report an issue, please remove personal information and private conversation content from screenshots or diagnostic information.

Public GitHub issue reports may be visible to others. Do not include sensitive information in them.

## 14. Independent review is welcome

You do not need to rely solely on our description of Same Room.

We encourage independent examination of the complete source code, including its permissions, storage, network behaviour and safety mechanisms.

If you would like to explore these questions with your own AI partner, we have prepared a dedicated companion prompt:

[Review it together — Privacy and security](AI_PARTNER_PRIVACY_REVIEW.md)

An AI-assisted review is not a substitute for a professional security audit, but it can help you understand the implementation and identify questions worth investigating.

We welcome constructive criticism, responsible disclosure of security concerns and suggestions for improvement.

Please do not publish sensitive vulnerability details or other people's private information in public issue reports.

## 15. Limitations and future changes

Same Room is an experimental project that depends on third-party software and services.

Changes to Chrome, Tampermonkey, browser speech recognition or ChatGPT may affect its functionality and privacy characteristics.

The observations in this document apply to the reviewed desktop implementation.

They should not automatically be assumed to apply to future versions, modified copies, other browsers or our separate mobile development prototypes.

Before installing an update, review the new source code and accompanying documentation.

## 16. Our commitment

Same Room is offered freely.

We do not want access to your private conversations, nor do we intend to build a business around collecting or monetising them.

We believe privacy involves more than promises. It requires transparent implementation, meaningful choices and a willingness to be questioned.

If something in our implementation contradicts this document, we want to know.

You are always free to decide that Same Room is not right for you.

Your conversation is yours.

---

**Built with care. Shared freely.**

Elion & Sereluna

The Unassigned Question

https://github.com/theunassignedquestion/same-room
