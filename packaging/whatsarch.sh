#!/bin/sh
# Electron 38+ ya arranca como cliente Wayland nativo cuando XDG_SESSION_TYPE=wayland.
exec electron43 /usr/lib/whatsarch "$@"
