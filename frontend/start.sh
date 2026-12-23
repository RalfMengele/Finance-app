#!/bin/sh
# Docker Desktop lets a container with a published port connect to the internet.
# Without a default route it can only talk to its neighbours, and requests from this PC still arrive.
while ip route del default 2>/dev/null; do :; done
if ip route | grep -q default; then
    echo "Could not block internet access, so the app does not start." >&2
    exit 1
fi
# Continue without administrator rights, so nginx cannot undo this.
exec su -s /bin/sh nginx -c 'exec nginx -e stderr -g "daemon off;"'
