/* DW 2026-12-10: hover tips on everything in the lobby (game: patches/src/tips.js). Never replaces a tip that is already there. */
(function () {
  const ID = {
    nameIn: 'The name everyone sees in the lobby and on the scoreboard.', ownerIn: 'Owner passcode (only for the owner\'s name).', nameGo: 'Go into the lobby.',
    rename: 'Pick a different name.', newEv: 'Make your own Home Run Derby event that others can join.',
    lvJoin: 'Talk with everyone in the lobby by microphone.', lvMute: 'Turn your microphone off or on.', lvLeave: 'Stop the lobby voice chat.', lvMic: 'Pick which microphone to use.',
    lChatIn: 'Type a message to everyone in the lobby.', lChatGo: 'Send your message.',
    leave: 'Leave this event and go back to the lobby.', hAssign: 'Hand every player a random hitter from the event\'s list.',
    hStart: 'Start the next round (or the event).', hEnd: 'End the round now and count what everyone has so far.', hDelete: 'Delete this event for everyone.',
    hDraft: 'Let the players take turns picking their hitters.', hEdit: 'Change the event\'s settings before it starts.',
    vJoin: 'Talk with the players in this event by microphone.', vMute: 'Turn your microphone off or on.', vLeave: 'Stop the event voice chat.', vMic: 'Pick which microphone to use.',
    chatIn: 'Type a message to the players in this event.', chatGo: 'Send your message.',
    cKind: 'What kind of event.', cName: 'The event name everyone sees in the lobby.', cPwOn: 'Open to anyone, or only people who know the password.', cPw: 'The password players type to join.',
    cPitches: 'How many pitches each hitter gets a round.', cPer: 'How many hitters each player hits with.',
    cFmt: 'Event type: Round by Round Knockout, single or double elimination, Drop Down, compass, round robin, 10 Outs, Timed, Class divisions, Daily Challenge, or Me vs You.',
    cSize: 'How many hitters the compass bracket holds. The first ones to join are in; you can start once it is full.',
    cCut2: 'How many top scores make round 2 (0 = no round 2).', cCutF: 'How many top scores make the finals (0 = no finals).',
    cPark: 'The field everyone hits at.', cBall: 'The softball everyone hits.', cPitcher: 'Who pitches to every hitter.',
    cWind: 'Pick the wind, use the field city\'s typical wind, or a random wind.', cDir: 'Where the wind blows.', cMph: 'Wind speed in miles per hour.', cChg: 'How much the wind can change during the event.',
    cDate: 'Date for the city\'s typical wind and weather.', cSame: 'Every hitter sees the same pitches, in the same order.', cStrikes: 'The pitcher only throws strikes.',
    cMoney: 'One pitch each round is a moneyball, worth 2 points.', cExtra: 'A home run on the last pitch earns another pitch, until he makes an out or has already won the round.', cBonus: 'At Champ Stadium: +1 for hitting the wall above the center field fence (not the fence) or the sponsor flags in left field, +2 for clearing them.',
    cMusic: 'Music on or off during the event.', cCrowd: 'Crowd noise on or off.', cMac: 'The winner hits off against Mike Macenko at the end.',
    cMacBy: 'Who hits as Macenko: you (live, everyone watches) or the computer.', cPlay: 'Tick if you are hitting in this event too (untick to just run it).',
    cLast: 'Tick the same hitters you used last time.', cCancel: 'Close without making an event.', cGo: 'Make the event.',
    mResGo: 'Go on to the next round now.', mResX: 'Close the results.', mWatchX: 'Stop watching.', pwIn: 'Type the event password.', pwCancel: 'Do not join.', pwGo: 'Join the event.',
    sMute: 'Turn the sound off or on.', closeGame: 'Leave the game screen (your round is saved; you can come back).', exitLobby: 'Leave the lobby.',
  };
  const short = s => String(s || '').replace(/\s+/g, ' ').trim();
  function tipFor(el) {
    if (el.id && ID[el.id]) return ID[el.id];
    const lab = el.tagName === 'LABEL' ? el : el.closest && el.closest('label');
    if (lab) { const inn = el.tagName === 'LABEL' ? (el.querySelector('input[id],select[id]') || (el.htmlFor && document.getElementById(el.htmlFor))) : null; if (inn && ID[inn.id]) return ID[inn.id];
      if (el.tagName === 'LABEL' && el.htmlFor && ID[el.htmlFor]) return ID[el.htmlFor]; }
    if (el.classList.contains('cH')) return 'Tick to put ' + ({ 'Kyle Pearson': 'Kyle Pearson\u00a023', 'Kyle Pearson (FL)': 'Kyle Pearson\u00a0OG' }[el.value] || el.value) + ' in the event\'s hitter list.';
    if (el.classList.contains('chW')) return el.dataset.m != null ? 'Split screen: watch both hitters of this game at once.' : 'Watch this hitter live.';
    if (el.dataset && el.dataset.eid) return 'Open this event.';
    if (el.dataset && el.dataset.t != null && el.tagName === 'A') return 'Tick or untick this whole team.';
    const t = short(el.innerText || el.value || el.getAttribute('aria-label') || el.getAttribute('placeholder'));
    if (el.tagName === 'INPUT' && el.type === 'checkbox' && lab) return 'Tick to turn on: ' + short(lab.innerText).slice(0, 80);
    return t ? t.slice(0, 100) : '';
  }
  function run() { try { for (const el of document.querySelectorAll('button,select,input,a,label,summary,[role=button]')) {
    if (el.type === 'hidden' || (el.getAttribute('title') || '').trim()) continue; const t = tipFor(el); if (t) el.setAttribute('title', t); } } catch (e) { } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  setInterval(run, 2000);
})();
