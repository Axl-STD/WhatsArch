<div align="center">
  <a href="https://ko-fi.com/axlgmr9215">
    <img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="ko-fi" />
  </a>
</div>

<div align="center">
  <img src="assets/icon.svg" width="128" alt="WhatsArch icon" />

  # WhatsArch

  **WhatsApp for Arch Linux, built for Wayland and Hyprland**

  ![Version](https://img.shields.io/badge/version-0.1.0-555?style=for-the-badge)
  ![Electron](https://img.shields.io/badge/Electron_43-47848F?style=for-the-badge&logo=electron&logoColor=white)
  ![Arch Linux](https://img.shields.io/badge/Arch_Linux-1793D1?style=for-the-badge&logo=archlinux&logoColor=white)
  ![Wayland](https://img.shields.io/badge/Wayland-FFBC00?style=for-the-badge&logo=wayland&logoColor=black)
  ![License](https://img.shields.io/badge/license-GPL--3.0-blue?style=for-the-badge)
</div>

---

## Description

A desktop app for WhatsApp on Linux that talks to WhatsApp only through the official web client, [web.whatsapp.com](https://web.whatsapp.com). No reverse-engineered protocol and no third-party servers: for WhatsApp it is just a Chromium browser, so your account is as safe as in Chrome, and calls work.

What it adds over a browser tab is the desktop: its own window and icon in your launcher, a tray icon that keeps it running when you close the window, native notifications, and screen sharing through the Wayland portal.

---

## Quick Start

```bash
sudo pacman -S --needed electron43 xdg-desktop-portal-hyprland
git clone https://github.com/Axl-STD/WhatsArch.git && cd WhatsArch && packaging/install-local.sh
```

The script installs WhatsArch into your home folder, no `sudo` needed, and adds it to your app launcher. Open it, scan the QR code with your phone, done.

To update: `git pull && packaging/install-local.sh` (the installed copy is replaced). To remove it: `packaging/install-local.sh --uninstall`. Your session stays in `~/.config/WhatsArch`; delete that folder to log out for good.

---

## Features

- **Voice and video calls, and screen sharing**, with WebRTC from Chromium. Screen sharing opens your compositor's picker through `xdg-desktop-portal`.
- **Native Wayland window**, no XWayland. No minimum size, so it fits any Hyprland split.
- **Tray icon**: closing the window hides it, and the tooltip shows unread chats. Launching it again brings the window back, even without a tray.
- **Native notifications** through your notification daemon.
- **Locked to WhatsApp**: only `web.whatsapp.com` loads inside the app and gets microphone, camera, screen and notification access. Every other link opens in your browser.
- **Hardened renderer**: sandbox and context isolation on, no Node.js in the page.
- **Offline screen** that retries by itself when the network comes back.
- **System Electron**: uses Arch's `electron43` package, so the app weighs a few KB and Chromium gets its security fixes with `pacman -Syu`.

---

## Hyprland

The window class is `io.github.axlstd.WhatsArch`. Use it in your window rules, for example to send WhatsArch to its own workspace.

To start it with your session, hidden in the tray, in Hyprland's Lua config (0.55+):

```lua
hl.on("hyprland.start", function()
  hl.exec_cmd("whatsarch --hidden")
end)
```

On the older `hyprland.conf` syntax: `exec-once = whatsarch --hidden`. Click the tray icon, or launch WhatsArch again, to show the window.

To force XWayland for some reason: `whatsarch --ozone-platform=x11`.

---

## Compatibility

| Environment | Status |
| :--- | :--- |
| Hyprland | Tested on 0.57. Every feature. |
| Other Wayland compositors (Sway, niri, KDE Plasma, GNOME…) | Should work. Screen sharing needs your compositor's `xdg-desktop-portal` backend. |
| X11 | Works, untested. |

---

## Building a Package

To install it system-wide as a pacman package:

```bash
cd packaging && makepkg -si
```

To run it from the repository without installing: `npm start`. Screen sharing needs the installed version, because the portal only trusts apps with a `.desktop` file.

Tests: `npm test`.

---

## Disclaimer

WhatsArch is an independent project. It is not affiliated with, endorsed by or sponsored by WhatsApp or Meta. "WhatsApp" is a trademark of its owners. WhatsArch only loads their official web client and does not modify how it talks to their servers.

---

## License

[GPL-3.0](LICENSE).
