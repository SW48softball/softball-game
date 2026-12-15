/* Firebase web settings for the derby lobby (public by design: the database rules decide who may change what). */
const LIVE = {   /* DW's project "DWs Slowpitch 27", 2026-12-02 */
  apiKey: 'AIzaSyB6kiWz2bmejHpzRk2XfyRlwkSnWBin-Z0',
  authDomain: 'dws-slowpitch-27.firebaseapp.com',
  databaseURL: 'https://dws-slowpitch-27-default-rtdb.firebaseio.com',
  projectId: 'dws-slowpitch-27',
  storageBucket: 'dws-slowpitch-27.firebasestorage.app',
  messagingSenderId: '458159258149',
  appId: '1:458159258149:web:f8eb80d0b6d2299df35dcc'
};
const EMU = { apiKey: 'demo-key', authDomain: 'demo-derby.firebaseapp.com', projectId: 'demo-derby', databaseURL: 'http://127.0.0.1:9000?ns=demo-derby-default-rtdb', appId: 'demo' };
export const FIREBASE_CONFIG = /[?&]emu=/.test(location.search) ? EMU : LIVE;

/* DW 2026-12-10: sign-ups (name + email) are also sent to DW's Google Sheet through his Apps Script web app. Paste its /exec URL here. */
export const SHEET_URL = 'https://script.google.com/macros/s/AKfycbwcTvXoO9NSZ5_1sbfRclUv9Foi93mAKPidJDv2ZsM0TyfKALLysTy0uDw1vkZsyKdM/exec';
