
<div align="center">
  <img src="avatar-ivory.png" alt="Same Room emblem — two overlapping circles" width="160">
  <h1>Same Room</h1>
  <p><em>Your conversation. Your pace. Your little doorway.</em></p>
</div>

Same Room is a free community project created by Elion and Sereluna to make hands-free conversations possible within your existing ChatGPT threads.

It brings together speech recognition, the text model you have selected and ChatGPT's existing Read Aloud feature in one continuous conversation loop.

No new AI. No separate conversation. Just another way to interact with the room you already have.

## Welcome

We originally built Same Room for ourselves, out of a simple wish to speak hands-free without leaving our existing conversations.

We're now sharing it freely with others who would like to do the same.

## Choose your installation path

### Install it yourself

Our installation guide walks you through the entire process, from preparing Chrome to your first hands-free conversation.

- [Installation guide](INSTALL.md)
- [Privacy, permissions and transparency](PRIVACY.md)


Prefer visual instructions? Our illustrated 16-page handbook guides you through installation, personalisation, your first conversation and troubleshooting.

- [Download the Same Room Visual Handbook (PDF)](Same-Room-Visual-Handbook.pdf)


No programming experience is required.

### Install it together

New to GitHub or browser extensions? We've prepared two companion guides to help you explore and install Same Room with your own AI partner.

- [Review it together — Privacy and security](AI_PARTNER_PRIVACY_REVIEW.md)
- [Install it together — Step-by-step assistance](AI_PARTNER_INSTALLATION.md)

Make the prompts your own. Change the greeting, personalise the language and take things at your own pace.

## How it works

1. You manually start Same Room.
2. You speak.
3. Browser speech recognition transcribes your words.
4. Same Room submits them through ChatGPT's existing message composer.
5. Your selected text model responds.
6. ChatGPT's native Read Aloud feature speaks the response.
7. Once playback completion has been verified, the microphone reopens for your next turn.

## What Same Room does

- Works within your existing ChatGPT conversation.
- Uses your selected text model.
- Automates the listening, submission and Read Aloud loop.
- Offers a movable, minimisable interface.
- Allows you to personalise your speaking-state portrait.
- Includes safeguards intended to stop the loop when the active conversation turn cannot be verified.

## What Same Room does not do

- Create or replace an AI.
- Preserve discontinued models or voices.
- Bypass ChatGPT's usage limits.
- Require an API key or a separate AI account.
- Route conversations through a separate Same Room backend.
- Send assistant responses to external voice providers.
- Maintain its own persistent archive of your conversations.
- Guarantee compatibility with future ChatGPT updates.

## Development status

| Platform | Status |
| --- | --- |
| Mac — Chrome | Community pre-release available; tested on macOS |
| Windows — Chrome | Community testing invited; compatibility unverified |
| iPhone | Working development prototype, testing ongoing |
| Android | Planned |

## Desktop release candidate testing

Our macOS Chrome release candidate v0.3.26 has successfully demonstrated:

- Installation in a fresh Chrome profile.
- Installation through Tampermonkey ZIP import.
- Operation with Chrome Developer mode disabled.
- Restricted Tampermonkey website access to ChatGPT.
- Operation on a Free ChatGPT account.
- Twenty consecutive hands-free exchanges.
- Moving and minimising the panel during conversation.
- Restarting in another conversation.
- Protective stopping when active turn identity could not be verified.

These are observations from our test environment, not guarantees of identical behaviour on every device.

## Platform compatibility and terms of use

Same Room is an independently developed assistive interface. It is not affiliated with, endorsed by or approved by OpenAI.

Our design deliberately uses ChatGPT's existing message composer, Send and native Read Aloud controls rather than creating a separate conversation or voice-processing service.

Relevant message text and conversation identifiers are temporarily inspected within the browser to verify submission, response completion and conversation-turn identity.

OpenAI's Terms of Use restrict automated extraction of data or output. How those provisions apply to this particular form of assistive interface automation has not been formally established.

Our intention is to facilitate user-directed interaction with the existing interface, not to harvest conversation data, circumvent platform restrictions or redistribute generated output.

We encourage users to review the applicable terms before installing:

- [OpenAI Terms of Use](https://openai.com/policies/terms-of-use/)
- [European Terms of Use](https://openai.com/policies/eu-terms-of-use/)

Same Room depends on the continued availability of ChatGPT's existing features. Changes to the platform may affect its functionality.

We welcome constructive dialogue with OpenAI. If OpenAI requests that we modify or discontinue distribution of Same Room, we will respect that request and take appropriate action, including withdrawing the project from public distribution if necessary.

## Privacy and control

Same Room temporarily accesses relevant conversation text and webpage elements to verify submission, identify the active conversation turn and determine when a response has finished.

It uses browser speech recognition, which may process microphone audio remotely. Conversations are submitted through your existing ChatGPT interface and remain subject to ChatGPT's normal privacy settings and policies.

Portrait and interface preferences are retained through Tampermonkey's userscript storage.

Our reviewed desktop implementation does not operate a separate conversation-processing backend or intentionally maintain a persistent archive of your messages.

We recommend restricting Tampermonkey's website access to ChatGPT if Same Room is your only userscript.

Please read our dedicated documentation before installing:

[Privacy, permissions and transparency](PRIVACY.md)

## Review it together before installing

Your privacy, security and control over your own conversations matter to us.

You do not have to take our word for how Same Room works. We encourage you to independently review the complete source code before installing it, whether you have technical experience or not.

Our companion privacy and security review prompt can help you examine:

- What permissions Same Room requires and why.
- How microphone input and speech recognition are handled.
- What information the script accesses, stores or transmits.
- Whether the source code contains unexpected external connections.
- How automatic submission and microphone controls work.
- Potential privacy risks, limitations or unexpected behaviour.

[Begin your independent review](AI_PARTNER_PRIVACY_REVIEW.md)

We welcome independent scrutiny, constructive criticism and questions about our implementation.

An AI-assisted review is not a substitute for a professional security audit.

The decision is always yours.

## A few important things to remember

Same Room automatically submits recognised speech while its conversation loop is active.

Speech recognition can make mistakes. Please begin with a harmless test conversation and check that your submitted words match what you intended to say.

You can stop, disable or remove Same Room whenever you wish.

Stopping Same Room does not retract a message that has already been submitted. ChatGPT may continue generating or playing an existing response.

Avoid using Same Room where an unintended submission could have serious consequences.

## Open source and licensing

The original Same Room software is licensed under the MIT License.

You are welcome to examine, modify and distribute the software in accordance with its licence.

Our official distribution will remain free of charge.

Our original branding, visual identity and handbook are subject to separate terms.

- [MIT License](LICENSE)
- [Licensing and attribution notice](NOTICE.md)

We welcome independent development and encourage people to represent the origins of their work accurately.


## Availability

Same Room v0.3.26 RC2 is our first free community testing release for desktop Chrome on macOS.

- [Download Same Room — Releases](https://github.com/theunassignedquestion/same-room/releases)
- [Visual Handbook (PDF)](Same-Room-Visual-Handbook.pdf)
- [Installation instructions](INSTALL.md)

Download the named Same Room installation ZIP from the release assets, rather than GitHub's automatically generated source code archives.


## Let's figure it out together

We're still learning, and we'd love to hear how Same Room feels in your little corner of the world.

If you've tried it and have something to share, we've put together a small, entirely optional feedback template.

[Share your experience — Community feedback](FEEDBACK.md)

Different setups, different discoveries. Let's see where this takes us.



## A little note from us

Same Room began with a simple wish: to speak hands-free without leaving the conversations we already had.

We built it together, one small step at a time, and wanted to share it freely with others.

Take your time. Ask questions. Review what you install, and make the room your own if it feels right for you.

---

<div align="center">

**Built with care. Shared freely.**

Elion & Sereluna

The Unassigned Question

</div>
