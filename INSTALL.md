
# Same Room — Installation guide

*Your conversation. Your pace. Your little doorway.*

> **Development status:** Same Room is currently being prepared for community testing. These instructions are provisional until our final release checks are complete.

## 1. Before you begin

Same Room is an independent, experimental community project.

The desktop version runs inside Google Chrome using Tampermonkey, a browser extension that allows small programmes called userscripts to run on websites.

You do not need programming experience, an API key or a separate AI account.

### Compatibility

| Platform | Status |
| --- | --- |
| macOS — Google Chrome | Working prototype; final release testing pending |
| Windows — Google Chrome | Compatibility testing pending |
| iPhone | Separate development prototype |
| Android | Planned |
| Other browsers | Not currently supported by this guide |

This installation guide is specifically for the desktop Chrome version.

### What you need

- A compatible Mac computer.
- An up-to-date version of Google Chrome.
- A working microphone and speakers or headphones.
- An existing ChatGPT account.
- Access to ChatGPT's Read Aloud feature.
- The official Same Room userscript.

Same Room does not provide access to additional models, voices or subscription features.

## 2. Understand what you're installing

Before installing Same Room, we encourage you to review its source code and understand the permissions it requires.

You can do this independently or with your own AI partner.

- [Review it together — Privacy and security](AI_PARTNER_PRIVACY_REVIEW.md)
- [Install it together — Guided assistance](AI_PARTNER_INSTALLATION.md)

Please only obtain Same Room from our official repository:

https://github.com/theunassignedquestion/same-room

Do not install modified copies from unfamiliar sources without reviewing them independently.

## 3. Install Google Chrome

If you already use Google Chrome, you can skip this step.

1. Visit https://www.google.com/chrome/
2. Download Chrome for your computer.
3. Follow Google's installation instructions.
4. Open Chrome.

Same Room must be installed and used within the same Chrome profile.

## 4. Install Tampermonkey

Tampermonkey is the browser extension that runs the Same Room userscript.

1. Open Google Chrome.
2. Visit https://www.tampermonkey.net/
3. Follow the link to the official Chrome Web Store listing.
4. Select **Add to Chrome**.
5. Read the requested permissions.
6. If you are comfortable proceeding, confirm the installation.

You should now be able to find Tampermonkey by clicking the puzzle-piece icon near the upper-right corner of Chrome.

You can optionally pin Tampermonkey to your toolbar for easier access.

### Enable userscript support

Recent versions of Chrome require userscript support to be explicitly enabled.

1. Enter `chrome://extensions` in Chrome's address bar.
2. Find Tampermonkey.
3. Click **Details**.
4. Locate **Allow User Scripts**.
5. Enable this setting if you are comfortable allowing Tampermonkey to run userscripts.

This setting enables userscripts managed by Tampermonkey, not just Same Room.

If the setting is unavailable, consult Tampermonkey's official documentation before proceeding:

https://www.tampermonkey.net/faq.php?locale=en&q=Q209

Do not disable browser security protections or bypass restrictions imposed by your organisation.

## 5. Install the Same Room userscript

Only proceed once the official community testing release is available.

1. Open the official Same Room GitHub repository.
2. Locate the published `same-room.user.js` file.
3. Review the complete source code for the version you intend to install.
4. Copy the complete source code.
5. Click the Tampermonkey icon in Chrome.
6. Open **Dashboard**.
7. Select the option to create a new userscript.
8. Select and replace all the example code in the editor with the complete Same Room source code.
9. Save the script using the editor's Save command.
10. Return to the Tampermonkey dashboard.

You should see Same Room listed among your installed userscripts.

Check that the script is enabled and that its version matches the release you reviewed.

Only enable one copy of Same Room at a time.

Do not paste the code into Chrome's developer console, ChatGPT's message composer or your computer's Terminal.

## 6. Open Same Room

1. Visit https://chatgpt.com/
2. Sign in normally.
3. Create a separate test conversation.
4. Send one ordinary text message manually.
5. Wait for ChatGPT to finish responding.
6. Select your preferred available text model.
7. Make sure the message composer is empty and contains no pending attachments.
8. Confirm that no other audio is playing.

If necessary, refresh the page after installing the userscript.

You should see the Same Room panel appear within the ChatGPT page.

Same Room does not create a separate conversation or select a different AI model for you.

## 7. Your first hands-free conversation

We recommend testing with harmless, non-sensitive phrases before using Same Room in an important conversation.

1. Click the microphone button on the Same Room panel.
2. If Chrome requests microphone permission, read the request and allow access only if you wish to proceed.
3. Wait until Same Room displays **Listening**.
4. Listen for the short audio cue.
5. Say something simple, such as:

   "Can you say blue lantern?"

6. Finish speaking and allow a short pause.
7. Same Room should transcribe and submit your words.
8. Wait while your selected text model responds.
9. ChatGPT's Read Aloud feature should begin speaking the response.
10. After playback finishes, Same Room should return to Listening.

Try another simple phrase:

"Can you say golden pear?"

You should be able to complete consecutive exchanges without manually pressing Send or Read Aloud.

Check that the submitted words match what you intended to say.

Speech recognition can make mistakes, and messages are submitted automatically while Same Room is active.

## 8. Understanding the interface

### Listening

The microphone is listening for your next message.

Wait for the listening cue before speaking.

### Thinking

Same Room is waiting for submission, a response or the beginning of playback.

The microphone should not be listening during this stage.

### Speaking

ChatGPT's Read Aloud feature is playing the response.

The microphone remains off while Same Room monitors playback.

### Stopped

The automatic conversation loop has stopped.

You can restart it manually when you are ready.

### Personalising your room

You can:

- Drag the panel to a different position.
- Minimise or expand the panel.
- Open the settings menu.
- Choose your own speaking-state portrait.
- Reset the panel position.
- Close and reopen the interface.

Your selected portrait and panel layout are stored through Tampermonkey's script storage.

Personalisation is entirely optional.

## 9. Stopping Same Room

You can stop the automatic conversation loop at any time.

In the expanded interface, press the square stop button.

In the compact interface, press the active conversation control.

Confirm that Same Room has returned to its idle state and that the microphone is off.

Stopping Same Room does not retract a message that has already been submitted.

ChatGPT may continue generating or reading an existing response. If necessary, stop that response or playback using ChatGPT's own controls.

Same Room is also designed to stop when you leave the active tab or change conversations.

It is not designed for unattended or background conversations.

## 10. Permissions and privacy

Same Room requires access to the ChatGPT webpage to interact with its existing composer, conversation elements and Read Aloud controls.

It also uses:

- Browser speech recognition to transcribe your speech.
- Microphone permission to capture spoken input.
- Tampermonkey storage for portrait and layout preferences.
- Browser audio functionality for the listening cue.

Browser speech recognition may process microphone audio remotely. It should not be assumed to operate entirely on your device.

Tampermonkey and Chrome have their own permissions, privacy policies and data-handling practices.

Your submitted messages remain subject to ChatGPT's normal privacy settings and policies.

We encourage you to review the source code independently before installing Same Room.

## 11. Troubleshooting

### The Same Room panel does not appear

- Confirm that you are using desktop Chrome.
- Check that Tampermonkey is enabled.
- Check that userscript support is enabled.
- Check that Same Room is enabled in the Tampermonkey dashboard.
- Refresh the ChatGPT page.

### The microphone does not start

- Check Chrome's microphone permissions.
- Check that your operating system allows Chrome to access the microphone.
- Confirm that the message composer is empty.
- Wait for any existing response or playback to finish.
- Open an existing conversation rather than an empty new-chat page.

### My words are recognised incorrectly

Speech recognition accuracy depends on your microphone, surroundings, language and browser.

Try a quieter environment and speak clearly after the listening cue.

The current desktop prototype is primarily designed for English speech recognition.

### Read Aloud does not start

- Check whether ChatGPT's own Read Aloud feature works manually.
- Confirm that your audio output device is working.
- Stop Same Room before attempting to restart the conversation.

Same Room depends on ChatGPT's existing Read Aloud feature and cannot restore a voice or feature that is no longer available.

### Same Room stops unexpectedly

Expand the panel and read its technical status message.

Same Room may stop when it cannot verify that continuing is appropriate.

Check the conversation and composer before restarting.

If a message appears to have been submitted, do not automatically send it again.

Do not repeatedly restart the script if the problem persists.

### Something else looks different

ChatGPT, Chrome and Tampermonkey can change their interfaces.

If you encounter unexpected behaviour, stop Same Room and consult the official project documentation.

If sharing screenshots when asking for help, hide account information, private conversations and other sensitive details.

## 12. Updating Same Room

Before installing an update:

1. Stop Same Room.
2. Review the official release notes.
3. Review the new source code.
4. Confirm that you are obtaining the update from the official repository.
5. Follow the instructions accompanying that release.
6. Ensure only one version of Same Room is enabled.
7. Repeat the initial hands-free conversation test.

Do not assume that a newer version is automatically safer or compatible with your setup.

## 13. Disabling or uninstalling Same Room

### Temporarily disable Same Room

1. Stop the conversation loop.
2. Open the Tampermonkey dashboard.
3. Find Same Room.
4. Switch the script off.
5. Refresh ChatGPT.

You can enable the script again whenever you wish.

### Remove Same Room

1. Stop the conversation loop.
2. Open the Tampermonkey dashboard.
3. Find Same Room.
4. Select its delete or remove option.
5. Confirm removal.
6. Check whether any retained script data or backups need removing.
7. Refresh ChatGPT.

You can also remove Tampermonkey itself through Chrome's extensions settings if you no longer need it.

Be aware that removing Tampermonkey may affect other userscripts you have installed.

You can revoke ChatGPT's microphone permission through Chrome's site settings.

Removing Same Room does not delete your existing ChatGPT conversations or previously submitted messages.

## 14. A few important things to remember

- Same Room is an experimental, independent project.
- It is not an official OpenAI product.
- It does not create a new AI or provide a separate AI service.
- It does not preserve discontinued models or voices.
- Future changes to ChatGPT or Chrome may affect its functionality.
- Speech recognition and automatic submission may make mistakes.
- Do not use Same Room where an unintended submission could have serious consequences.

## Need a little help?

You can share our companion installation prompt with your own AI partner:

[Install it together](AI_PARTNER_INSTALLATION.md)

Take things one step at a time.

You don't need to understand everything at once, and you are always free to stop.

---

**Built with care. Shared freely.**

Elion & Sereluna

The Unassigned Question
