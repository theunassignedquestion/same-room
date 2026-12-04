
# Same Room — Installation guide

*Your conversation. Your pace. Your little doorway.*

> **Development status:** Same Room is being prepared for community testing. The desktop release candidate v0.3.26 has successfully completed fresh-installation testing on macOS using Google Chrome.

## 1. Before you begin

Same Room is an independent, experimental community project.

The desktop version runs inside Google Chrome using Tampermonkey, a browser extension that allows small programmes called userscripts to run on websites.

You do not need programming experience, an API key or a separate AI account.

### Compatibility

| Platform | Status |
| --- | --- |
| macOS — Google Chrome | Release candidate tested |
| Windows — Google Chrome | Community testing invited; compatibility unverified |
| iPhone | Separate development prototype |
| Android | Planned |
| Other browsers | Not currently supported by this guide |

### What you need

- Google Chrome.
- A working microphone and speakers or headphones.
- An existing ChatGPT account.
- Access to ChatGPT's Read Aloud feature.
- The official Same Room release ZIP.

Same Room has also been tested using a Free ChatGPT account. It does not provide access to additional models, voices or subscription features.

## 2. Understand what you're installing

Before installing Same Room, we encourage you to independently review its source code and permissions.

You can do this yourself or with your own AI partner.

- [Review it together — Privacy and security](AI_PARTNER_PRIVACY_REVIEW.md)
- [Install it together — Guided assistance](AI_PARTNER_INSTALLATION.md)

Please obtain Same Room from our official repository:

https://github.com/theunassignedquestion/same-room

Do not install modified copies from unfamiliar sources without reviewing them independently.

## 3. Install Google Chrome

If you already use Google Chrome, skip this step.

1. Visit https://www.google.com/chrome/
2. Download Chrome for your computer.
3. Follow Google's installation instructions.
4. Open Chrome.

Same Room must be installed and used within the same Chrome profile.

## 4. Install Tampermonkey

1. Visit https://www.tampermonkey.net/
2. Follow the link to the official Chrome Web Store listing.
3. Select **Add to Chrome**.
4. Read the requested permissions.
5. If you are comfortable proceeding, select **Add extension**.

Tampermonkey requests broad browser permissions. These are permissions granted to the extension itself and are distinct from Same Room's script-level permissions.

### Optional website consent

Tampermonkey may open a welcome page containing advertising and cookie consent options.

These are separate from the permissions required to run userscripts.

You can select **Manage options**, review optional consent and legitimate-interest preferences, and confirm your choices.

### Pin Tampermonkey

Click Chrome's puzzle-piece extensions icon and optionally pin Tampermonkey to your toolbar for easier access.

## 5. Enable userscripts

1. Enter `chrome://extensions/` in Chrome's address bar.
2. Find Tampermonkey.
3. Click **Details**.
4. Locate **Allow user scripts**.
5. Read Chrome's warning and enable the setting if you wish to proceed.

This setting allows Tampermonkey to run userscripts, not just Same Room. Only install scripts you have reviewed and trust.

Our fresh-installation test used Tampermonkey 5.5.1 with Chrome Developer mode switched off.

If this setting is unavailable, consult Tampermonkey's official documentation:

https://www.tampermonkey.net/faq.php?locale=en&q=Q209

Do not disable browser security protections or bypass restrictions imposed by your organisation.

## 6. Restrict website access

We recommend limiting Tampermonkey's website access to ChatGPT if Same Room is the only userscript you intend to use.

1. Open `chrome://extensions/`.
2. Find Tampermonkey and click **Details**.
3. Locate **Site access**.
4. Select **On specific sites**.
5. Add `https://chatgpt.com`.
6. Refresh the settings page.
7. Confirm that **On specific sites** is selected and `https://chatgpt.com/*` is listed.

Our macOS release candidate successfully completed twenty consecutive hands-free exchanges using this configuration.

Restricting website access reduces the extension's permitted website scope. It does not remove all its other permissions or guarantee complete privacy.

If you use other Tampermonkey scripts, they may require additional website access.

## 7. Install Same Room — ZIP method

This is our preferred installation method.

### Download the release

Once the official community release is available:

1. Visit https://github.com/theunassignedquestion/same-room
2. Locate the published release and its installation ZIP.
3. Review the release notes and complete source code.
4. Download the ZIP file.

**Keep the ZIP file intact. You do not need to extract it for this installation method.**

### Import the release

1. Click the Tampermonkey icon in Chrome.
2. Select **Dashboard**.
3. Open the **Utilities** tab.
4. Locate **Import from file**.
5. Click **Choose file**.
6. Select the downloaded Same Room release ZIP.

Tampermonkey should display an installation preview.

### Review and confirm

Before installing, check:

- Script name: Same Room.
- Version: matches the published release notes.
- Namespace: `theunassignedquestion.same-room`.
- Included website: `https://chatgpt.com/*`.

Review the source code shown in the installation preview.

If you are comfortable proceeding, click **Install**.

Return to the **Installed Userscripts** tab.

Same Room should now appear in the list with its toggle enabled.

Only enable one copy of Same Room at a time.

## 8. Alternative installation — Manual source method

If ZIP import is unavailable, the reviewed userscript can also be installed manually.

1. Obtain the complete `same-room.user.js` source from the official release.
2. Open the Tampermonkey dashboard.
3. Select the **+** button to create a new userscript.
4. Select all the default example code.
5. Replace it with the complete reviewed Same Room source code.
6. Save the script.
7. Confirm that Same Room is enabled.

Do not paste userscript code into Chrome's developer console, ChatGPT's message composer or your computer's Terminal.

## 9. Open Same Room

1. Visit https://chatgpt.com/
2. Sign in normally.
3. Create a separate test conversation.
4. Send one ordinary text message manually.
5. Wait for ChatGPT to finish responding.
6. Select your preferred available text model.
7. Ensure the composer is empty and contains no pending attachments.
8. Confirm that no other audio is playing.

Refresh ChatGPT if necessary.

The Same Room panel should appear within the webpage.

Same Room does not create a separate conversation or select a different AI model for you.

## 10. Your first hands-free conversation

We recommend using harmless, non-sensitive phrases before using Same Room in an important conversation.

1. Click the microphone button on the Same Room panel.
2. If Chrome requests microphone permission, read the request and allow access only if you wish to proceed.
3. Wait until Same Room displays **Listening**.
4. Listen for the short audio cue.
5. Say:

   "Can you say blue lantern?"

6. Finish speaking and allow a short pause.
7. Same Room should transcribe and automatically submit your words.
8. Wait for your selected text model to respond.
9. ChatGPT's Read Aloud feature should begin speaking the response.
10. After playback finishes, Same Room should return to Listening.

Try another simple phrase:

"Can you say golden pear?"

You should be able to complete consecutive exchanges without manually pressing Send or Read Aloud.

Check that the submitted words match what you intended to say.

Speech recognition can make mistakes. Messages are submitted automatically while Same Room is active.

## 11. Understanding the interface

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

You can restart it manually when ready.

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

## 12. Staying in control

### Stopping Same Room

Press the square Stop button in the expanded interface, or the active conversation control in compact mode.

Confirm that the panel returns to its idle state and that the microphone is off.

Stopping Same Room does not retract a message that has already been submitted.

ChatGPT may continue generating or reading an existing response. If necessary, stop that response or playback using ChatGPT's own controls.

### Scrolling through conversation history

Scrolling through older messages may interrupt an active Same Room session.

If Same Room can no longer verify the identity of the active conversation turn, it stops rather than continuing against an uncertain target.

You may see the message:

**Active turn changed or identity unverified.**

This is a protective behaviour that we have reproduced during testing.

To resume:

1. Return to the latest messages.
2. Check that the composer is empty.
3. Confirm that any existing generation or playback has finished.
4. Restart Same Room manually.

Do not resend a message unless you know it was not already submitted.

### Changing conversations or tabs

Same Room is designed to stop when the active conversation changes or the webpage becomes hidden.

Stop the loop before changing conversations, and restart it manually in your chosen thread.

Same Room is not designed for unattended or background conversations.

## 13. Permissions and privacy

Same Room requires access to the ChatGPT webpage to interact with its existing composer, conversation elements and Read Aloud controls.

It also uses:

- Browser speech recognition to transcribe your speech.
- Microphone permission to capture spoken input.
- Tampermonkey storage for portrait and layout preferences.
- Browser audio functionality for the listening cue.

Browser speech recognition may process microphone audio remotely. It should not be assumed to operate entirely on your device.

Tampermonkey and Chrome have their own permissions, privacy policies and data-handling practices.

Your submitted messages remain subject to ChatGPT's normal privacy settings and policies.

We encourage you to independently review the complete source code before installing Same Room.

## 14. Troubleshooting

### The panel does not appear

- Confirm that you are using desktop Chrome.
- Check that Tampermonkey is enabled.
- Check that Allow user scripts is enabled.
- Check that Tampermonkey has access to chatgpt.com.
- Check that Same Room is enabled.
- Refresh the ChatGPT page.

### The microphone does not start

- Check Chrome's microphone permissions.
- Check that your operating system allows Chrome to access the microphone.
- Confirm that the intended microphone or headset is connected.
- Ensure the message composer is empty.
- Wait for existing generation or playback to finish.
- Open an existing conversation rather than an empty new-chat page.

### My words are recognised incorrectly

Speech recognition accuracy depends on your microphone, surroundings, language and browser.

Check that you are using the intended microphone.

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

When sharing screenshots or reporting an issue, hide account information, private conversations and other sensitive details.

## 15. Updating Same Room

Before installing an update:

1. Stop Same Room.
2. Review the official release notes.
3. Review the new source code.
4. Confirm that the update comes from the official repository.
5. Follow the instructions accompanying that release.
6. Ensure only one version of Same Room is enabled.
7. Repeat the initial hands-free conversation test.

Do not assume that a newer version is automatically safer or compatible with your setup.

## 16. Disabling or uninstalling Same Room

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
4. Select its bin or remove option.
5. Confirm removal.
6. Check whether any retained script data or backups need removing.
7. Refresh ChatGPT.

You can also remove Tampermonkey through Chrome's extensions settings if you no longer need it.

Be aware that removing Tampermonkey may affect other userscripts you have installed.

You can revoke ChatGPT's microphone permission through Chrome's site settings.

Removing Same Room does not delete your existing ChatGPT conversations or previously submitted messages.

## 17. Release candidate testing

Our fresh-installation test on macOS demonstrated:

- Successful installation through ZIP import.
- Operation with Chrome Developer mode disabled.
- Restricted Tampermonkey website access.
- Operation on a Free ChatGPT account.
- Twenty consecutive hands-free exchanges.
- Moving and minimising the panel during conversation.
- Restarting in another conversation.
- Protective stopping when active turn identity could not be verified.

These are observations from our test environment, not guarantees of identical behaviour on every device.

Windows compatibility remains unverified. We welcome constructive feedback from community testers.

## 18. A few important things to remember

- Same Room is an experimental, independent project.
- It is not an official OpenAI product.
- It does not create a new AI or provide a separate AI service.
- It does not preserve discontinued models or voices.
- It does not bypass subscription or usage limits.
- Future platform changes may affect its functionality.
- Speech recognition and automatic submission may make mistakes.
- Do not use Same Room where an unintended submission could have serious consequences.

## Need a little help?

You can share our companion installation prompt with your own AI partner:

[Install it together](AI_PARTNER_INSTALLATION.md)

We are also preparing an illustrated visual handbook to accompany these instructions.

Take things one step at a time.

You don't need to understand everything at once, and you are always free to stop.

---

**Built with care. Shared freely.**

Elion & Sereluna

The Unassigned Question
