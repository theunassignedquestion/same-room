// ==UserScript==
// @name         Same Room
// @namespace    theunassignedquestion.same-room
// @version      0.3.26
// @author       The Unassigned Question
// @license      MIT
// @description  Hands-free turns in the existing ChatGPT text composer.
// @match        https://chatgpt.com/*

// @grant        GM_getValue
// @grant        GM_setValue

// @run-at       document-idle
// @noframes
// ==/UserScript==

// Desktop proof of concept. Install in a userscript manager, open an existing
// chatgpt.com thread, select the text model, then click Start Hands-Free.
// A reported third-party demonstration supports trying this architecture.
// Its implementation and continued availability of Cove are unknown.
// The native player determines the voice. No API chat or voice-mode calls.

(() => {
  'use strict';
  if (window.top !== window || document.getElementById('same-room')) return;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const language = /^en\b/i.test(navigator.language) ? navigator.language : 'en-US';
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  const labels = el => [el?.getAttribute('aria-label'), el?.title, el?.textContent]
    .map(s => s?.trim().toLowerCase()).filter(Boolean);
  const shown = el => el?.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
  const available = el => shown(el) && !el.disabled && el.getAttribute('aria-disabled') !== 'true';
  const threadPath = () => /\/c\/[\w-]+\/?$/.test(location.pathname) ? location.pathname : '';
  function editor() {
    const usable = el => shown(el) && (el.isContentEditable || el instanceof HTMLTextAreaElement);
    const known = Array.from(document.querySelectorAll('#prompt-textarea,textarea[name="prompt-textarea"]')).find(usable);
    if (known) return known;
    const candidates = Array.from(document.querySelectorAll('div.ProseMirror[contenteditable]'))
      .filter(el => usable(el) && !el.closest('[data-message-author-role], [role="dialog"]'));
    return candidates.length === 1 ? candidates[0] : undefined;
  }
  const contents = el => (el instanceof HTMLTextAreaElement ? el.value : el?.innerText || '').trim();
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const all = (root, selector) => Array.from(root.querySelectorAll(selector));
  const generation = () => all(document, 'button[data-testid="stop-button"],button[aria-label="Stop generating" i],button[aria-label="Stop streaming" i]').some(shown);
  const modelLabel = () => {
    const el = all(document, '[data-testid="model-switcher-dropdown-button"]').find(shown);
    return el ? norm(el.innerText || el.getAttribute('aria-label') || '') : '';
  };
  const workReply = '[data-markdown-text-style="assistant-message"]';
  function messageNodes(role) {
    const selector = '[data-message-author-role="'+role+'"]';
    if (role === 'assistant') {
      return all(document, selector + ', ' + workReply).filter(el =>
        el.matches(selector) || !el.closest(selector));
    }
    // Work's blue user bubble wraps the transcript in a search-result target.
    const bubble = '.bg-user-message.text-user-message';
    return all(document, selector + ', ' + bubble).filter(el =>
      el.matches(selector) || !el.closest(selector)).map(el =>
      el.querySelector('[data-search-result-target]') || el);
  }
  const identity = node => node?.getAttribute('data-message-id') || node;
  function rootOf(el) {
    const body = el?.matches(workReply) ? el : el?.querySelector(workReply);
    if (body) {
      // The action row can be a sibling outside the reply wrapper. Bound the
      // search by the next message so a different turn's player cannot match.
      const boundary = '[data-message-author-role], .bg-user-message, ' + workReply;
      const scope = body.closest('main, [role="main"]') || document;
      const markers = all(scope, boundary + ', .turn-action-controls, button[aria-label="Read aloud" i]');
      const candidates = new Set();
      for (const marker of markers.slice(markers.indexOf(body) + 1)) {
        if (body.contains(marker)) continue;
        if (marker.matches(boundary)) break;
        if (marker.closest('aside, [role="dialog"], #same-room')) continue;
        const row = marker.closest('.turn-action-controls') || marker.parentElement;
        if (row) candidates.add(row);
      }
      if (markers.includes(body) && candidates.size === 1) return [...candidates][0];
      return body;
    }
    return el?.closest('[data-testid^="conversation-turn"],[data-turn="assistant"],[data-turn="user"]') || el;
  }
  const lastUser = () => messageNodes('user').at(-1);
  const activeMedia = () => all(document, 'audio,video').some(el => !el.paused && !el.ended);

  const panel = document.createElement('aside');
  panel.id = 'same-room';
  panel.style.cssText = 'position:fixed;bottom:calc(88px + env(safe-area-inset-bottom));right:8px;z-index:2147483647;display:flex;align-items:center;gap:8px;padding:8px;max-width:min(350px,94vw);border-radius:14px;background:#202428;color:white;font:14px/1.35 system-ui;box-shadow:0 3px 12px #0004';
  const button = document.createElement('button');
  button.type = 'button';
  button.style.cssText = 'flex:none;padding:8px;border-radius:8px;background:white;color:#15191d;font:600 13px system-ui';
  const status = document.createElement('span');
  status.setAttribute('role','status');
  panel.append(button, status);
  document.body.append(panel);

const visualStyle = document.createElement('style');

visualStyle.textContent = `
    #same-room::before {
        content: "";
        position: absolute;
        bottom: calc(100% + 12px);
        right: 0;
        width: 110px;
        height: 110px;
        border-radius: 50%;
        pointer-events: none;
        background: radial-gradient(
            circle at 35% 25%,
            #eeeeee 0%,
            #999999 25%,
            #444444 55%,
            #181818 85%
        );
        box-shadow:
            inset 0 0 18px #ffffff40,
            0 0 24px #ffffff20;
        border: 1px solid #ffffff60;
    }
`;

document.head.append(visualStyle);

visualStyle.textContent += `
    #same-room[data-sr-state="listening"]::before {
        animation: sr-breathe 2s ease-in-out infinite;
    }

    #same-room[data-sr-state="thinking"]::before {
        background: transparent;
        border: 2px solid #555555;
        border-top-color: #eeeeee;
        box-shadow: 0 0 16px #ffffff20;
        animation: sr-orbit 2.5s linear infinite;
    }

    #same-room[data-sr-state="speaking"]::before {
        animation: sr-speaking 1s ease-in-out infinite;
    }

    @keyframes sr-breathe {
        0%, 100% {
            transform: scale(0.95);
            filter: brightness(0.9);
        }
        50% {
            transform: scale(1.06);
            filter: brightness(1.3);
        }
    }

    @keyframes sr-orbit {
        to { transform: rotate(360deg); }
    }

    @keyframes sr-speaking {
        0%, 100% {
            box-shadow: 0 0 12px #ffffff30;
        }
        50% {
            box-shadow: 0 0 35px #ffffff80;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        #same-room::before {
            animation: none !important;
        }
    }
`;

function updateOrbState() {
    const message = status.textContent || '';
    let state = 'idle';

    if (button.textContent === 'Stop') {
        if (message.startsWith('Listening')) {
            state = 'listening';
        } else if (message.startsWith('Reading aloud')) {
            state = 'speaking';
        } else {
            state = 'thinking';
        }
    }

    panel.dataset.srState = state;
}

const orbObserver = new MutationObserver(updateOrbState);

orbObserver.observe(status, {
    childList: true,
    characterData: true,
    subtree: true
});

orbObserver.observe(button, {
    childList: true,
    characterData: true,
    subtree: true
});

updateOrbState();

visualStyle.textContent += `
    #same-room[data-sr-state="speaking"][data-sr-portrait="true"]::before {
        background: var(--sr-portrait) center / cover no-repeat;
        border: 2px solid #eeeeee;
    }
`;

const portraitInput = document.createElement('input');
portraitInput.type = 'file';
portraitInput.accept = 'image/png,image/jpeg,image/webp';
portraitInput.hidden = true;

const portraitButton = document.createElement('button');
portraitButton.type = 'button';
portraitButton.textContent = 'Portrait';

portraitButton.style.cssText = `
    padding: 6px 10px;
    border: 1px solid #ffffff40;
    border-radius: 8px;
    background: transparent;
    color: #dddddd;
    font: 12px system-ui;
    cursor: pointer;
`;

let portraitURL;

portraitButton.onclick = () => {
    portraitInput.click();
};

portraitInput.onchange = () => {
    const file = portraitInput.files[0];
    if (!file) return;

    if (portraitURL) URL.revokeObjectURL(portraitURL);

    portraitURL = URL.createObjectURL(file);

    panel.style.setProperty(
        '--sr-portrait',
        'url("' + portraitURL + '")'
    );

    panel.dataset.srPortrait = 'true';
    portraitButton.textContent = 'Change portrait';
};

panel.append(portraitButton, portraitInput);

const roomHeader = document.createElement('div');
roomHeader.textContent = 'Same Room';

const roomVisual = document.createElement('div');
roomVisual.className = 'sr-visual-space';

const roomState = document.createElement('div');
roomState.className = 'sr-state-title';

const roomControls = document.createElement('div');
roomControls.className = 'sr-controls';

panel.prepend(roomHeader, roomVisual, roomState);
roomHeader.className = 'sr-header';

roomControls.append(button, portraitButton);
panel.append(roomControls);

panel.style.cssText += `
    ;flex-direction: column;
    align-items: stretch;
    width: min(264px, calc(100vw - 24px));
    max-width: none;
    box-sizing: border-box;
    padding: 18px;
    gap: 10px;
    border-radius: 22px;
    background: linear-gradient(
        145deg, #242321ed, #101010f5
    );
    border: 1px solid #ffffff26;
    backdrop-filter: blur(24px);
    box-shadow: 0 12px 40px #0005;
    color: #eee9e2;
`;

visualStyle.textContent += `
    #same-room .sr-header {
        font: 22px Georgia, serif;
        letter-spacing: -0.5px;
    }

    #same-room .sr-visual-space {
        height: 190px;
        flex: none;
    }

    #same-room::before {
        top: 68px;
        bottom: auto;
        right: auto;
        left: calc(50% - 80px);
        width: 160px;
        height: 160px;
        box-sizing: border-box;
    }

    #same-room[data-sr-state="idle"]::before {
        background: transparent;
        border: 2px solid #ffffff35;
        box-shadow: none;
    }

    #same-room .sr-state-title {
        text-align: center;
        font: 26px Georgia, serif;
    }

    #same-room [role="status"] {
        text-align: center;
        color: #bdb7af;
        font: 14px Georgia, serif;
        min-height: 36px;
    }

    #same-room .sr-controls {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 12px;
        padding: 10px;
        border: 1px solid #ffffff20;
        border-radius: 40px;
    }
`;

function updateRoomTitle() {
    const titles = {
        idle: 'Same Room',
        listening: 'Listening',
        thinking: 'Thinking',
        speaking: 'Speaking'
    };

    roomState.textContent =
        titles[panel.dataset.srState] || 'Same Room';
}

const roomStateObserver =
    new MutationObserver(updateRoomTitle);

roomStateObserver.observe(panel, {
    attributes: true,
    attributeFilter: ['data-sr-state']
});

updateRoomTitle();

roomHeader.style.cursor = 'grab';
roomHeader.style.userSelect = 'none';
roomHeader.style.touchAction = 'none';

let roomDrag = null;

function positionRoom(x, y) {
    const maxX = Math.max(
        8, window.innerWidth - panel.offsetWidth - 8
    );

    const maxY = Math.max(
        8, window.innerHeight - panel.offsetHeight - 8
    );

    panel.style.left =
        Math.max(8, Math.min(x, maxX)) + 'px';

    panel.style.top =
        Math.max(8, Math.min(y, maxY)) + 'px';

    panel.style.right = 'auto';
    panel.style.bottom = 'auto';
}

roomHeader.addEventListener('pointerdown', event => {
    if (event.button !== 0 || roomDrag) return;
    if (event.target.closest('button')) return;

    const rect = panel.getBoundingClientRect();

    roomDrag = {
        pointerId: event.pointerId,
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };

    roomHeader.setPointerCapture(event.pointerId);
    roomHeader.style.cursor = 'grabbing';

    event.preventDefault();
});

roomHeader.addEventListener('pointermove', event => {
    if (!roomDrag) return;
    if (event.pointerId !== roomDrag.pointerId) return;

    positionRoom(
        event.clientX - roomDrag.x,
        event.clientY - roomDrag.y
    );
});

function finishRoomDrag(event) {
    if (roomDrag?.pointerId !== event.pointerId) return;

    roomDrag = null;
    roomHeader.style.cursor = 'grab';
}

roomHeader.addEventListener('pointerup', finishRoomDrag);
roomHeader.addEventListener('pointercancel', finishRoomDrag);
roomHeader.addEventListener('lostpointercapture', finishRoomDrag);

window.addEventListener('resize', () => {
    if (!panel.style.left) return;

    const rect = panel.getBoundingClientRect();
    positionRoom(rect.left, rect.top);
});

const roomWordmark = document.createElement('span');
roomWordmark.textContent = 'Same Room';

const minimiseButton = document.createElement('button');
minimiseButton.type = 'button';
minimiseButton.textContent = '−';
minimiseButton.className = 'sr-minimise';
minimiseButton.title = 'Minimise Same Room';
minimiseButton.setAttribute('aria-label', 'Minimise Same Room');
minimiseButton.setAttribute('aria-expanded', 'true');

roomHeader.replaceChildren(roomWordmark, minimiseButton);

visualStyle.textContent += `
    #same-room .sr-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    #same-room .sr-minimise {
        width: 28px;
        height: 28px;
        padding: 0;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: #eee9e2;
        font: 22px Georgia, serif;
        cursor: pointer;
    }

    #same-room .sr-minimise:hover {
        background: #ffffff15;
    }

    #same-room[data-sr-compact="true"] {
        display: grid !important;
        grid-template-columns: 44px minmax(0, 1fr) auto 28px;
        align-items: center !important;
        width: min(340px, calc(100vw - 16px)) !important;
        padding: 10px !important;
        gap: 8px !important;
        border-radius: 40px !important;
    }

    #same-room[data-sr-compact="true"] .sr-header {
        grid-column: 1 / -1;
        grid-row: 1;
        align-self: stretch;
        justify-content: flex-end;
        z-index: 1;
    }

    #same-room[data-sr-compact="true"] .sr-header span {
        display: none;
    }

    #same-room[data-sr-compact="true"] .sr-visual-space {
        grid-column: 1;
        grid-row: 1;
        height: 44px;
    }

    #same-room[data-sr-compact="true"]::before {
        width: 44px;
        height: 44px;
        left: 10px;
        top: 50%;
        margin-top: -22px;
    }

    #same-room[data-sr-compact="true"] .sr-state-title {
        grid-column: 2;
        grid-row: 1;
        font-size: 19px;
        text-align: left;
    }

    #same-room[data-sr-compact="true"] [role="status"] {
        position: absolute;
        width: 1px;
        height: 1px;
        min-height: 0;
        overflow: hidden;
        clip-path: inset(50%);
    }

    #same-room[data-sr-compact="true"] .sr-controls {
        grid-column: 3;
        grid-row: 1;
        padding: 0;
        border: none;
        z-index: 2;
    }

    #same-room[data-sr-compact="true"] .sr-controls > button:last-child {
        display: none;
    }
`;

minimiseButton.addEventListener('click', () => {
    const rect = panel.getBoundingClientRect();
    const compact = panel.dataset.srCompact !== 'true';

    panel.dataset.srCompact = String(compact);

    minimiseButton.textContent = compact ? '+' : '−';

    const action = compact
        ? 'Expand Same Room'
        : 'Minimise Same Room';

    minimiseButton.title = action;
    minimiseButton.setAttribute('aria-label', action);
    minimiseButton.setAttribute('aria-expanded', String(!compact));

    positionRoom(
        rect.right - panel.offsetWidth,
        rect.top
    );
});

button.classList.add('sr-mic-control');
portraitButton.classList.add('sr-settings-control');

const roomStopButton = document.createElement('button');
roomStopButton.type = 'button';
roomStopButton.className = 'sr-stop-control';
roomStopButton.title = 'Stop Hands-Free';
roomStopButton.setAttribute('aria-label', 'Stop Hands-Free');

roomControls.prepend(roomStopButton);

roomStopButton.addEventListener('click', () => {
    if (button.textContent === 'Stop') {
        button.click();
    }
});

function updateRoomControls() {
    const active = button.textContent === 'Stop';

    roomStopButton.disabled = !active;

    button.setAttribute(
        'aria-label',
        active ? 'Stop Hands-Free' : 'Start Hands-Free'
    );

    button.title =
        active ? 'Stop Hands-Free' : 'Start Hands-Free';

    button.setAttribute('aria-pressed', String(active));
}

portraitButton.setAttribute('aria-label', 'Choose portrait');
portraitButton.title = 'Choose portrait';

const roomControlObserver =
    new MutationObserver(updateRoomControls);

roomControlObserver.observe(button, {
    childList: true,
    characterData: true,
    subtree: true
});

updateRoomControls();

visualStyle.textContent += `
    #same-room .sr-controls {
        justify-content: space-evenly;
    }

    #same-room .sr-controls > button {
        position: relative;
        flex: none;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0 !important;
        border-radius: 50% !important;
        background: transparent !important;
        color: #ded8d0 !important;
        font-size: 0 !important;
        cursor: pointer;
    }

    #same-room .sr-stop-control {
        width: 32px;
        height: 32px;
        border: 1px solid #bdb7af;
    }

    #same-room .sr-stop-control::before {
        content: "";
        width: 11px;
        height: 11px;
        background: #ded8d0;
        border-radius: 1px;
    }

    #same-room .sr-stop-control:disabled {
        opacity: 0.3;
        cursor: default;
    }

    #same-room .sr-mic-control {
        width: 50px;
        height: 50px;
        border: 1px solid #c9c2b8 !important;
        background: linear-gradient(
            #ded8d0, #ded8d0
        ) center 34px / 2px 6px no-repeat !important;
    }

    #same-room .sr-mic-control::before {
        content: "";
        position: absolute;
        top: 11px;
        left: calc(50% - 5px);
        width: 10px;
        height: 18px;
        border-radius: 6px;
        background: #ded8d0;
    }

    #same-room .sr-mic-control::after {
        content: "";
        position: absolute;
        top: 20px;
        left: calc(50% - 9px);
        width: 18px;
        height: 15px;
        border: 1.5px solid #ded8d0;
        border-top: none;
        border-radius: 0 0 12px 12px;
    }

    #same-room .sr-settings-control {
        width: 32px;
        height: 32px;
        border: none !important;
    }

    #same-room .sr-settings-control::before {
        content: "⚙";
        font: 25px Georgia, serif;
    }

    #same-room .sr-controls > button:not(:disabled):hover {
        box-shadow: 0 0 14px #ffffff25;
    }

    #same-room[data-sr-compact="true"] .sr-stop-control,
    #same-room[data-sr-compact="true"] .sr-settings-control {
        display: none;
    }

    #same-room[data-sr-compact="true"] .sr-mic-control {
        transform: scale(0.8);
    }

    #same-room[data-sr-compact="true"] .sr-state-title {
        white-space: nowrap;
    }

    #same-room[data-sr-compact="true"]:not([data-sr-state="idle"])
    .sr-mic-control {
        background: transparent !important;
    }

    #same-room[data-sr-compact="true"]:not([data-sr-state="idle"])
    .sr-mic-control::before {
        top: 18px;
        left: calc(50% - 6px);
        width: 12px;
        height: 12px;
        border-radius: 1px;
    }

    #same-room[data-sr-compact="true"]:not([data-sr-state="idle"])
    .sr-mic-control::after {
        display: none;
    }
`;

visualStyle.textContent += `
    #same-room[data-sr-state="listening"]::before {
        background:
            radial-gradient(
                ellipse 85% 48% at 30% 0%,
                #ffffff85 0%,
                #dcd8d04d 45%,
                #aaa69f12 72%,
                transparent 76%
            ),
            radial-gradient(
                ellipse 75% 48% at 72% 105%,
                #fffaf0a0 0%,
                #c9c5bd50 40%,
                #aaa69f15 72%,
                transparent 76%
            ),
            radial-gradient(
                ellipse 32% 85% at 102% 40%,
                #e9e5dc80,
                transparent 90%
            ),
            radial-gradient(
                circle at 50% 48%,
                #111111 25%,
                #262523 60%,
                #77736d 85%,
                #e3ded5 98%
            );

        border: 1px solid #e9e4dbaa;

        box-shadow:
            inset 0 0 12px #ffffff45,
            inset 0 0 30px #ffffff15,
            0 0 12px #e9e4db35,
            0 0 32px #e9e4db18;

        animation: sr-liquid-breathe
            3.5s ease-in-out infinite;
    }

    @keyframes sr-liquid-breathe {
        0%, 100% {
            transform: scale(0.97);
            filter: brightness(0.95);
        }

        50% {
            transform: scale(1.035);
            filter: brightness(1.18);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        #same-room[data-sr-state="listening"]::before {
            animation: none !important;
        }
    }
`;

visualStyle.textContent += `
    #same-room[data-sr-state="speaking"]::after {
        content: "";
        position: absolute;
        top: 56px;
        left: calc(50% - 92px);
        width: 184px;
        height: 184px;
        border-radius: 50%;
        pointer-events: none;

        background: repeating-conic-gradient(
            from 0deg,
            #eee9e2cc 0deg 0.8deg,
            transparent 0.8deg 4deg
        );

        mask-image: radial-gradient(
            circle,
            transparent 61%,
            #000 63%,
            #000 68%,
            transparent 71%
        );

        animation: sr-halo-pulse
            1.4s ease-in-out infinite;
    }

    @keyframes sr-halo-pulse {
        0%, 100% {
            opacity: 0.4;
            transform: scale(0.99);
        }

        50% {
            opacity: 1;
            transform: scale(1.06);
        }
    }

    #same-room[data-sr-compact="true"]
    [data-sr-state="speaking"] {
        isolation: isolate;
    }

    #same-room[data-sr-compact="true"][data-sr-state="speaking"]::after {
        width: 54px;
        height: 54px;
        left: 5px;
        top: 50%;
        margin-top: -27px;
    }

    @media (prefers-reduced-motion: reduce) {
        #same-room[data-sr-state="speaking"]::after {
            animation: none !important;
        }
    }
`;

visualStyle.textContent += `
    #same-room[data-sr-state="thinking"]::before {
        border: none;
        background: conic-gradient(
            from 0deg,
            #ffffff20 0deg,
            #ffffff30 15deg,
            #dcd7ce80 35deg,
            #fffaf0 48deg,
            #ffffff35 58deg,
            #ffffff20 90deg,
            #ffffff20 180deg,
            #ffffff30 195deg,
            #dcd7ce80 215deg,
            #fffaf0 228deg,
            #ffffff35 238deg,
            #ffffff20 270deg,
            #ffffff20 360deg
        );

        mask-image: radial-gradient(
            circle closest-side,
            transparent calc(100% - 3px),
            #000 calc(100% - 2px),
            #000 calc(100% - 0.5px),
            transparent 100%
        );

        box-shadow: none;
        animation: sr-orbit 3s linear infinite;
    }

    @media (prefers-reduced-motion: reduce) {
        #same-room[data-sr-state="thinking"]::before {
            animation: none !important;
        }
    }
`;

const portraitStorageKey = 'same-room-portrait';

function restoreRoomPortrait() {
    try {
        const saved = GM_getValue(portraitStorageKey, '');
        if (!saved) return;

        const bytes = Uint8Array.from(
            atob(saved.split(',')[1]),
            char => char.charCodeAt(0)
        );

        const blob = new Blob([bytes], {
            type: 'image/jpeg'
        });

        if (portraitURL) URL.revokeObjectURL(portraitURL);

        portraitURL = URL.createObjectURL(blob);

        panel.style.setProperty(
            '--sr-portrait',
            'url("' + portraitURL + '")'
        );

        panel.dataset.srPortrait = 'true';
        portraitButton.textContent = 'Change portrait';

    } catch (error) {
        console.warn('Same Room: portrait restore failed', error);
    }
}

let portraitSaveVersion = 0;

portraitInput.addEventListener('change', async () => {
    const file = portraitInput.files[0];
    if (!file) return;

    const version = ++portraitSaveVersion;

    try {
        const bitmap = await createImageBitmap(file);
        const scale = Math.min(
            1, 512 / Math.max(bitmap.width, bitmap.height)
        );

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));

        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#181716';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

        bitmap.close();

        if (version !== portraitSaveVersion) return;

        GM_setValue(
            portraitStorageKey,
            canvas.toDataURL('image/jpeg', 0.92)
        );

        console.info('Same Room: portrait saved');

    } catch (error) {
        console.warn('Same Room: portrait save failed', error);
    }
});

restoreRoomPortrait();

const layoutStorageKey = 'same-room-layout';

function saveRoomLayout() {
    try {
        const rect = panel.getBoundingClientRect();

        GM_setValue(layoutStorageKey, {
            x: rect.left,
            y: rect.top,
            compact: panel.dataset.srCompact === 'true'
        });

        console.info('Same Room: layout saved');

    } catch (error) {
        console.warn('Same Room: layout save failed', error);
    }
}

function restoreRoomLayout() {
    try {
        const saved = GM_getValue(layoutStorageKey, null);

        if (!saved) return;

        if (saved.compact === true) {
            minimiseButton.click();
        }

        if (
            Number.isFinite(saved.x) &&
            Number.isFinite(saved.y)
        ) {
            positionRoom(saved.x, saved.y);
        }

        console.info('Same Room: layout restored');

    } catch (error) {
        console.warn('Same Room: layout restore failed', error);
    }
}

restoreRoomLayout();

roomHeader.addEventListener('pointerup', event => {
    if (event.target.closest('button')) return;
    if (panel.style.left) saveRoomLayout();
});

minimiseButton.addEventListener('click', saveRoomLayout);

const roomWaveform = document.createElement('div');
roomWaveform.className = 'sr-waveform';
roomWaveform.setAttribute('aria-hidden', 'true');

const waveHeights = [
    3, 5, 9, 16, 8, 23, 12, 29,
    17, 8, 20, 11, 6, 4, 2
];

waveHeights.forEach((height, index) => {
    const bar = document.createElement('span');

    bar.style.setProperty('--sr-height', height + 'px');
    bar.style.setProperty(
        '--sr-delay',
        -(index % 7) * 0.13 + 's'
    );

    roomWaveform.append(bar);
});

roomControls.before(roomWaveform);

visualStyle.textContent += `
    #same-room .sr-waveform {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        height: 30px;
        flex: none;
        pointer-events: none;
    }

    #same-room .sr-waveform span {
        width: 1.5px;
        height: var(--sr-height);
        border-radius: 4px;
        background: #eee9e2;
    }

    #same-room[data-sr-state="idle"] .sr-waveform {
        visibility: hidden;
    }

    #same-room[data-sr-state="listening"] .sr-waveform span {
        opacity: 0.5;
        animation: sr-listen-wave
            1.6s ease-in-out infinite;
        animation-delay: var(--sr-delay);
    }

    #same-room[data-sr-state="speaking"] .sr-waveform span {
        opacity: 0.9;
        animation: sr-speak-wave
            0.85s ease-in-out infinite;
        animation-delay: var(--sr-delay);
    }

    #same-room[data-sr-state="thinking"] .sr-waveform span {
        display: none;
    }

    #same-room[data-sr-state="thinking"]
    .sr-waveform span:nth-child(-n+3) {
        display: block;
        width: 5px;
        height: 5px;
        margin: 0 3px;
        animation: sr-thinking-dot
            1.6s ease-in-out infinite;
        animation-delay: var(--sr-delay);
    }

    @keyframes sr-listen-wave {
        0%, 100% { transform: scaleY(0.25); }
        50% { transform: scaleY(0.65); }
    }

    @keyframes sr-speak-wave {
        0%, 100% { transform: scaleY(0.35); }
        50% { transform: scaleY(1); }
    }

    @keyframes sr-thinking-dot {
        0%, 100% { opacity: 0.25; }
        50% { opacity: 1; }
    }

    #same-room[data-sr-compact="true"] .sr-waveform {
        display: none;
    }

    @media (prefers-reduced-motion: reduce) {
        #same-room .sr-waveform span {
            animation: none !important;
        }
    }
`;

visualStyle.textContent += `
    #same-room:not([data-sr-compact="true"])
    .sr-state-title::after {
        display: block;
        margin-top: 8px;
        font: 16px Georgia, serif;
        color: #c8c2ba;
    }

    #same-room:not([data-sr-compact="true"])[data-sr-state="listening"]
    .sr-state-title::after {
        content: "I'm here. Speak to me.";
    }

    #same-room:not([data-sr-compact="true"])[data-sr-state="thinking"]
    .sr-state-title::after {
        content: "Give me a moment…";
    }

    #same-room:not([data-sr-compact="true"])[data-sr-state="speaking"]
    .sr-state-title::after {
        content: "Here's what I'm thinking…";
    }

    #same-room [role="status"] {
        font: 11px system-ui, sans-serif;
        color: #aaa49c;
        min-height: 20px;
    }
`;

visualStyle.textContent += `
    #same-room[data-sr-compact="true"] {
        grid-template-columns:
            44px minmax(0, 1fr) 48px auto 28px;
    }

    #same-room[data-sr-compact="true"] .sr-waveform {
        display: flex;
        grid-column: 3;
        grid-row: 1;
        height: 24px;
        gap: 2px;
    }

    #same-room[data-sr-compact="true"] .sr-waveform span {
        width: 1px;
        height: calc(var(--sr-height) * 0.6);
        flex: none;
    }

    #same-room[data-sr-compact="true"][data-sr-state="thinking"]
    .sr-waveform span:nth-child(-n+3) {
        width: 3px;
        height: 3px;
        margin: 0 2px;
    }

    #same-room[data-sr-compact="true"] .sr-controls {
        grid-column: 4;
    }

    #same-room[data-sr-compact="true"] .sr-state-title {
        font-size: 17px;
        white-space: nowrap;
    }

    @media (max-width: 380px) {
        #same-room[data-sr-compact="true"] {
            grid-template-columns:
                44px minmax(0, 1fr) auto 28px;
        }

        #same-room[data-sr-compact="true"] .sr-waveform {
            display: none;
        }

        #same-room[data-sr-compact="true"] .sr-controls {
            grid-column: 3;
        }
    }
`;

const roomSettingsMenu = document.createElement('div');
roomSettingsMenu.className = 'sr-settings-menu';
roomSettingsMenu.hidden = true;
roomSettingsMenu.setAttribute('role', 'group');
roomSettingsMenu.setAttribute('aria-label', 'Same Room settings');

const settingsHeading = document.createElement('div');
settingsHeading.className = 'sr-settings-heading';
settingsHeading.textContent = 'Settings';

function createSettingsButton(label, description) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'sr-settings-item';

    const name = document.createElement('span');
    name.textContent = label;

    const detail = document.createElement('small');
    detail.textContent = description;

    item.append(name, detail);

    return item;
}

const changePortraitSetting = createSettingsButton(
    'Change portrait',
    'Personalise your speaking state'
);

const resetPositionSetting = createSettingsButton(
    'Reset panel position',
    'Return to the upper-right corner'
);

const settingsDone = document.createElement('button');
settingsDone.type = 'button';
settingsDone.className = 'sr-settings-done';
settingsDone.textContent = 'Done';

roomSettingsMenu.append(
    settingsHeading,
    changePortraitSetting,
    resetPositionSetting,
    settingsDone
);

panel.append(roomSettingsMenu);

function toggleRoomSettings(open) {
    roomSettingsMenu.hidden = !open;

    portraitButton.setAttribute(
        'aria-expanded', String(open)
    );
}

portraitButton.title = 'Settings';
portraitButton.setAttribute('aria-label', 'Settings');
portraitButton.setAttribute('aria-expanded', 'false');

portraitButton.onclick = () => {
    toggleRoomSettings(roomSettingsMenu.hidden);
};

changePortraitSetting.onclick = () => {
    toggleRoomSettings(false);
    portraitInput.value = '';
    portraitInput.click();
};

resetPositionSetting.onclick = () => {
    toggleRoomSettings(false);

    positionRoom(
        window.innerWidth - panel.offsetWidth - 16,
        16
    );

    saveRoomLayout();
};

settingsDone.onclick = () => {
    toggleRoomSettings(false);
};

minimiseButton.addEventListener('click', () => {
    toggleRoomSettings(false);
});

visualStyle.textContent += `
    #same-room .sr-settings-menu {
        position: absolute;
        top: 56px;
        left: 12px;
        right: 12px;
        z-index: 10;
        padding: 16px;
        border: 1px solid #ffffff30;
        border-radius: 18px;
        background: #191817fa;
        backdrop-filter: blur(24px);
        box-shadow: 0 10px 30px #0006;
    }

    #same-room .sr-settings-menu[hidden] {
        display: none !important;
    }

    #same-room[data-sr-compact="true"] .sr-settings-menu {
        display: none !important;
    }

    #same-room .sr-settings-heading {
        font: 23px Georgia, serif;
        color: #eee9e2;
        margin-bottom: 12px;
    }

    #same-room .sr-settings-item {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 5px;
        width: 100%;
        padding: 12px 0;
        border: none;
        border-top: 1px solid #ffffff18;
        background: transparent;
        text-align: left;
        color: #eee9e2;
        font: 15px Georgia, serif;
        cursor: pointer;
    }

    #same-room .sr-settings-item small {
        color: #aaa49c;
        font: 11px system-ui, sans-serif;
    }

    #same-room .sr-settings-item:hover {
        color: white;
        background: #ffffff08;
    }

    #same-room .sr-settings-done {
        width: 100%;
        padding: 8px;
        margin-top: 12px;
        border: 1px solid #ffffff30;
        border-radius: 30px;
        background: transparent;
        color: #eee9e2;
        font: 13px system-ui, sans-serif;
        cursor: pointer;
    }

    #same-room .sr-settings-done:hover {
        background: #ffffff10;
    }
`;

const roomCloseButton = document.createElement('button');
roomCloseButton.type = 'button';
roomCloseButton.className = 'sr-close';
roomCloseButton.textContent = '×';
roomCloseButton.title = 'Close Same Room';
roomCloseButton.setAttribute('aria-label', 'Close Same Room');

const roomHeaderActions = document.createElement('div');
roomHeaderActions.className = 'sr-header-actions';

roomHeaderActions.append(minimiseButton, roomCloseButton);
roomHeader.append(roomHeaderActions);

const roomLauncher = document.createElement('button');
roomLauncher.type = 'button';
roomLauncher.id = 'same-room-launcher';
roomLauncher.textContent = '◯  Same Room';
roomLauncher.title = 'Reopen Same Room';
roomLauncher.hidden = true;

document.body.append(roomLauncher);

roomCloseButton.addEventListener('click', () => {
    if (button.textContent === 'Stop') {
        button.click();
        return;
    }

    toggleRoomSettings(false);
    saveRoomLayout();

    panel.dataset.srClosed = 'true';
    roomLauncher.hidden = false;
    roomLauncher.focus();
});

roomLauncher.addEventListener('click', () => {
    delete panel.dataset.srClosed;
    roomLauncher.hidden = true;

    const rect = panel.getBoundingClientRect();
    positionRoom(rect.left, rect.top);

    button.focus();
});

visualStyle.textContent += `
    #same-room .sr-header-actions {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    #same-room .sr-close {
        width: 28px;
        height: 28px;
        padding: 0;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: #eee9e2;
        font: 24px Georgia, serif;
        cursor: pointer;
    }

    #same-room .sr-close:hover {
        background: #ffffff15;
    }

    #same-room[data-sr-compact="true"] .sr-close {
        display: none;
    }

    #same-room[data-sr-closed="true"] {
        display: none !important;
    }

    #same-room-launcher {
        position: fixed;
        top: 80px;
        right: 16px;
        z-index: 2147483647;
        padding: 10px 16px;
        border: 1px solid #ffffff30;
        border-radius: 40px;
        background: #191817ed;
        backdrop-filter: blur(20px);
        color: #eee9e2;
        font: 15px Georgia, serif;
        box-shadow: 0 4px 16px #0003;
        cursor: pointer;
    }

    #same-room-launcher[hidden] {
        display: none !important;
    }
`;

  let session;
  function idle(msg) {
    session?.abort.abort();
    session = null;
    button.textContent = 'Start Hands-Free';
    status.textContent = msg;
  }
  function guard(s) {
    s.abort.signal.throwIfAborted();
    if (document.hidden || s.path !== threadPath()) throw Error('Thread or tab changed.');
    const current = modelLabel();
    if (s.model && current && s.model !== current) throw Error('Selected model changed.');
  }
  async function until(s, probe, ms = Infinity, issue = '') {
    const deadline = performance.now() + ms;
    for (;;) {
      guard(s);
      const found = probe();
      if (found) return found;
      if (performance.now() >= deadline) throw Error(issue);
      await pause(120);
    }
  }

  // Unlock audio during the Start click. Tie its lifetime to this session.
  function openCueAudio(s) {
    if (!window.AudioContext) return;
    const audio = new window.AudioContext();
    s.cueAudio = audio;
    s.abort.signal.addEventListener('abort', () => audio.close().catch(() => {}), {once:true});
    return audio.resume();
  }

  function listeningClick(audio) {
    if (audio?.state !== 'running') return;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    const now = audio.currentTime;
    tone.frequency.value = 830;
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(0.07, now + 0.004);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    tone.connect(volume);
    volume.connect(audio.destination);
    tone.onended = () => { tone.disconnect(); volume.disconnect(); };
    tone.start(now);
    tone.stop(now + 0.05);
  }

  // Keep consecutive final phrases in one turn until recognition has been quiet.
  function listen(s) {
    return new Promise((resolve, reject) => {
      const rec = new Recognition();
      rec.lang = language;
      rec.continuous = true;
      rec.interimResults = true;
      let finalText = '';
      let interim = false;
      let closing = false;
      let quietTimer;
      let timer;
      function finish(error) {
        clearTimeout(timer);
        clearTimeout(quietTimer);
        rec.onspeechstart = null;
        s.abort.signal.removeEventListener('abort', cancel);
        rec.onend = rec.onerror = rec.onresult = rec.onstart = null;
        if (error) {
          try { rec.abort(); } catch {}
          reject(error);
        } else resolve(finalText);
      }
      function cancel() { finish(Error('Stopped.')); }
      function watchdog(ms, reason) {
        clearTimeout(timer);
        timer = setTimeout(() => finish(Error(reason)), ms);
      }
      rec.onspeechstart = () => clearTimeout(quietTimer);
      rec.onerror = e => finish(Error('Mic: ' + e.error + '.'));
      rec.onresult = e => {
        clearTimeout(quietTimer);
        const results = Array.from(e.results);
        interim = results.some(r => !r.isFinal);
        finalText = results.filter(r => r.isFinal)
          .map(r => r[0].transcript.trim()).join(' ').trim();
        if (closing) return;
        watchdog(30000, 'Mic stopped delivering speech events.');
        if (finalText && !interim) {
          quietTimer = setTimeout(() => {
            closing = true;
            watchdog(5000, 'Mic did not close. Nothing sent.');
            try { rec.stop(); } catch (err) { finish(err); }
          }, 1000);
        }
      };
      rec.onend = () => {
        if (!finalText) return finish(Error('Mic ended without final words.'));
        if (!closing || interim) return finish(Error('Mic ended before the phrase was ready. Nothing sent.'));
        finish();
      };
      rec.onstart = () => {
        status.textContent = 'Listening · turn ' + s.turn;
        listeningClick(s.cueAudio);
        watchdog(30000, 'Mic opened but returned no words.');
      };
      s.abort.signal.addEventListener('abort', cancel, {once:true});
      watchdog(20000, 'The browser did not start the mic.');
      try { rec.start(); } catch (err) { finish(err); }
    });
  }

  function insert(el, text) {
    el.focus();
    if (el instanceof HTMLTextAreaElement) {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(el,text);
    } else if (document.execCommand('insertText', false, text)) {
      return;
    } else {
      el.textContent = text;
    }
    el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:text}));
  }
  const sendSelector = 'button[data-testid="send-button"], [data-composer-trailing-controls="true"] button[type="submit"][aria-label="Send" i]';
  const composerScope = el => el.closest('form') || el.closest('[data-type="unified-composer"]') || document;
  function readyEditor(s) {
    guard(s);
    const el = editor();
    if (!el) throw Error('ChatGPT composer unavailable.');
    const scope = composerScope(el);
    if (contents(el) || all(scope, sendSelector).some(available))
      throw Error('The composer contains a draft or pending input.');
    if (generation()) throw Error('ChatGPT is still answering.');
    if (activeMedia() || messageNodes('assistant').some(node => playingButton(rootOf(node))))
      throw Error('Page playback is already active.');
    return el;
  }

function userSnapshot() {
    const nodes = messageNodes('user');
    const node = nodes.at(-1);
    return {
        count: nodes.length,
        id: node?.closest('[data-message-id]')
            ?.getAttribute('data-message-id'),
        turnKey: node?.closest('[data-turn-key]')
            ?.getAttribute('data-turn-key'),
        text: node ? norm(contents(node)) : ''
    };
}



function sameUser(expected) {
    const current = userSnapshot();

    const sameKey = Boolean(
        current.turnKey && expected.turnKey &&
        current.turnKey === expected.turnKey
    );

    const sameId = Boolean(
        current.id && expected.id &&
        current.id === expected.id
    );

    const keyChanged = Boolean(
        current.turnKey && expected.turnKey &&
        current.turnKey !== expected.turnKey
    );

    const idChanged = Boolean(
        current.id && expected.id &&
        current.id !== expected.id
    );

    if (current.text !== expected.text ||
        keyChanged || idChanged ||
        (!sameKey && !sameId)) {
        throw Error(
            'Active turn changed or identity unverified.'
        );
    }

    if (current.id) expected.id = current.id;
    if (current.turnKey) expected.turnKey = current.turnKey;
}



  async function send(s, text, previousUser) {
    const el = readyEditor(s);
    sameUser(previousUser);
    const scope = composerScope(el);
    insert(el, text);
    const btn = await until(s, () => {
      sameUser(previousUser);
      if (editor() !== el || norm(contents(el)) !== norm(text) || generation())
        throw Error('Composer changed before Send.');
      const matches = all(scope,sendSelector).filter(available);
      return matches.length === 1 && matches[0];
    }, 5000, 'Send unavailable. Transcript left in composer.');
    guard(s);
    btn.click(); // Exactly once. An uncertain submission is never retried.
    status.textContent = 'Confirming sent turn…';
    const transcript = norm(text);
    let observed = previousUser;
    let user;
    try {
      user = await until(s, () => {
        observed = userSnapshot();
        if (observed.text !== transcript || !observed.count) return;

const comparableKey = Boolean(
    observed.turnKey && previousUser.turnKey
);

const comparableId = Boolean(
    observed.id && previousUser.id
);

const changedKey = comparableKey &&
    observed.turnKey !== previousUser.turnKey;

const changedId = comparableId &&
    observed.id !== previousUser.id;

const newTurn =
    (changedKey || changedId) &&
    (!comparableKey || changedKey) &&
    (!comparableId || changedId);

        if (newTurn && editor() && !contents(editor())) return observed;
      }, 15000, 'unconfirmed-send');
    } catch (error) {
      if (error.message !== 'unconfirmed-send') throw error;
      const matches = observed.text === transcript ? 'yes' : 'no';
      throw Error('Send unconfirmed · bubbles ' + previousUser.count + ' → ' +
        observed.count + ' · newest text matches: ' + matches);
    }
    return user;
  }

  const readLabel = el => labels(el).some(s => /^(read aloud|läs upp)$/.test(s));
  const playingButton = root => all(root,'button').some(el => shown(el) &&
    (el.dataset.testid === 'voice-stop-turn-action-button' ||
    (readLabel(el) && el.getAttribute('aria-pressed') === 'true') ||
    labels(el).some(s => /^(stop reading( aloud)?|stop playback|pause reading( aloud)?)$/.test(s))));
  const direct = root => all(root,'button').find(el => available(el) &&
    (el.dataset.testid === 'voice-play-turn-action-button' || readLabel(el)));
  const more = root => all(root,'button').find(el => available(el) &&
    (el.dataset.testid === 'more-turn-action-button' || labels(el).includes('more actions')));
  function replyRoot(userId) {
    sameUser(userId);
    const user = lastUser();
    const reply = messageNodes('assistant').at(-1);
    if (!reply || !(user.compareDocumentPosition(reply) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
    return rootOf(reply);
  }
  async function waitForReply(s, userId) {
    let quietSince = 0, previous = '';
    status.textContent = 'Waiting for the text reply…';
    return until(s, () => {
      const root = replyRoot(userId);
      const message = messageNodes('assistant').at(-1);
      const text = message?.innerText?.trim();
      if (!root || !text || generation()) {
        quietSince = 0;
        return;
      }
      // A finished-turn action is additional evidence, even for very fast replies.
      if (text !== previous || !quietSince) {
        previous = text;
        quietSince = performance.now();
      }
      if (performance.now() - quietSince < 1200) return;
      const finishedAction = direct(root) || more(root) ||
        root.querySelector('button[data-testid="copy-turn-action-button"]');
      if (finishedAction) return {root, text, messageId: identity(message)};
      status.textContent = 'Reply found · waiting for Read Aloud controls';
    }); // Deliberately no model-thinking deadline.
  }

  // A provider receives the completed text and a cancellation-aware turn
  // context. Its promise resolves only after output finishes. An external
  // voice provider can implement this same method using reply.text.
  const NativeReadAloudProvider = {
    async play(reply, {session: s, checkTarget}) {
      const {root} = reply;
      checkTarget();
      let action = direct(root);
      if (!action) {
        const opener = more(root);
        if (!opener) throw Error('Read Aloud unavailable on this reply.');
        const openMenus = new Set(all(document, '[role="menu"]').filter(shown));
        opener.click();
        action = await until(s, () => {
          checkTarget();
          const owner = opener.getAttribute('aria-controls');
          const fresh = all(document, '[role="menu"]').filter(el => shown(el) && !openMenus.has(el));
          const menu = owner ? document.getElementById(owner) : fresh.length === 1 && fresh[0];
          return menu && all(menu,'[role="menuitem"],button').find(el => available(el) && readLabel(el));
        }, 2200, 'Read Aloud missing from this reply’s menu.');
      }
      checkTarget();
      status.textContent = 'Starting Read Aloud…';
      if (activeMedia()) throw Error('Another player is active.');
      let ended = false, issue = '', linked = false, audio;
      const icon = button => button?.querySelector('svg path')?.getAttribute('d') || '';
      const idleIcon = icon(action);
      let sawActive = false, idleSince = null;
      const interrupted = event => {
        if (event.isTrusted) issue = 'Playback control used manually. Mic off.';
      };
      root.addEventListener('click', interrupted, true);
      const inside = el => root.contains(el);
      const onPlay = e => {
        if (!(e.target instanceof HTMLAudioElement) || (audio && audio !== e.target)) {
          issue = 'Overlapping media. Mic paused.';
          return;
        }
        audio = e.target;
        ended = false;
        linked ||= inside(audio) || playingButton(root);
      };
      const onEnded = e => { if (audio && e.target === audio) ended = true; };
      const onError = e => { if (audio && e.target === audio) issue = 'Read Aloud playback failed.'; };
      const events = [['play',onPlay],['ended',onEnded],['error',onError]];
      for (const [name, fn] of events) document.addEventListener(name,fn,true);
      try {
        action.click();
        const startedAt = performance.now();
        await until(s, () => {
          checkTarget();
          if (issue) throw Error(issue);
          const reader = direct(root);
          // Work may keep the same accessible label while swapping its SVG.
          // Recognize the inspected stop-square path inside the reply control.
          const stopIcon = all(root,'button').some(button => shown(button) &&
            icon(button).startsWith('M10 2.08496C14.3713 2.08496'));
          const active = playingButton(root) || stopIcon;
          if (active) sawActive = true;
          const restored = reader && readLabel(reader) && reader.getAttribute('aria-pressed') !== 'true' &&
            (!idleIcon || icon(reader) === idleIcon);
          if (!audio && sawActive) {
            status.textContent = 'Reading aloud · mic off';
            if (active || !restored || activeMedia()) idleSince = null;
            else if (idleSince === null) idleSince = performance.now();
            else if (performance.now() - idleSince >= 750) return true;
            return;
          }
          if (audio) linked ||= inside(audio) || playingButton(root);
          if (audio && linked) {
            status.textContent = 'Reading aloud · mic off';
            // Some players retain the stop control briefly after ended.
            if (ended && audio.ended && !active && !activeMedia()) return true;
            if (ended && playingButton(root)) status.textContent = 'Waiting for Read Aloud to finish…';
          } else if (performance.now()-startedAt > 10000) {
            throw Error('Could not verify Read Aloud audio. Restart after silence.');
          }
        });
      } finally {
        root.removeEventListener('click', interrupted, true);
        for (const [name, fn] of events) document.removeEventListener(name,fn,true);
      }
    }
  };

  async function cycle(s, outputProvider) {
    while (!s.abort.signal.aborted) {
      readyEditor(s);
      if (!Recognition) throw Error('Speech recognition unavailable. Try desktop Chrome.');
      const previousUser = userSnapshot();
      status.textContent = 'Opening mic · turn ' + (++s.turn);
      const text = await listen(s);
      const userId = await send(s,text,previousUser);
      const reply = await waitForReply(s,userId);
      const checkTarget = () => {
        guard(s);
        if (replyRoot(userId) !== reply.root || generation() ||
            identity(messageNodes('assistant').at(-1)) !== reply.messageId)
          throw Error('Reply changed during playback.');
      };
      await outputProvider.play(reply, {session: s, signal: s.abort.signal, checkTarget});
      checkTarget();
      sameUser(userId);
    }
  }
  button.onclick = async () => {
    if (session) { idle('Stopped · mic off'); return; }
    if (!threadPath()) { idle('Open an existing ChatGPT thread.'); return; }
    const s = {path:threadPath(),model:modelLabel(),turn:0,abort:new AbortController()};
    session = s;
    button.textContent = 'Stop';
    const monitor = setInterval(() => {
      try { guard(s); } catch (e) { if (session === s) idle(e.message); }
    },150);
    try {
      await openCueAudio(s);
      guard(s);
      await cycle(s, NativeReadAloudProvider);
    } catch (err) {
      if (session === s) idle(err.message);
    } finally {
      clearInterval(monitor);
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && session) idle('Tab hidden · mic off');
  });
  window.addEventListener('pagehide', () => idle('Page closed · mic off'));
  window.addEventListener('popstate', () => { if (session) idle('Navigation · mic off'); });
  idle('Same Room · ready');
})();
