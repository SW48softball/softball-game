/* Firebase web settings for the derby lobby (public by design: the database rules decide who may change what). */
const LIVE = null;   /* filled in once DW sends the firebaseConfig block */
const EMU = { apiKey: 'demo-key', authDomain: 'demo-derby.firebaseapp.com', projectId: 'demo-derby', databaseURL: 'http://127.0.0.1:9000?ns=demo-derby-default-rtdb', appId: 'demo' };
export const FIREBASE_CONFIG = /[?&]emu=/.test(location.search) ? EMU : LIVE;
