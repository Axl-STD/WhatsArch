'use strict';

const APP_URL = 'https://web.whatsapp.com/';

// Única origen al que se le conceden permisos y navegación interna.
function isWhatsApp(url) {
  try {
    return new URL(url).origin === 'https://web.whatsapp.com';
  } catch {
    return false;
  }
}

// Solo http(s) sale al navegador: evita que un enlace abra file:, smb:, etc.
function isExternalSafe(url) {
  try {
    return ['https:', 'http:'].includes(new URL(url).protocol);
  } catch {
    return false;
  }
}

module.exports = { APP_URL, isWhatsApp, isExternalSafe };
