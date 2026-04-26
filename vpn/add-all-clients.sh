#!/usr/bin/env bash
set -euo pipefail

# Reads vpn/servers.conf and generates a WireGuard iPhone config + QR code
# for every server listed. Run this after setting up all your VPS servers.
#
# Usage:
#   ./vpn/add-all-clients.sh
#
# Each country gets its own tunnel in the WireGuard iOS app.
# Switch between them to change your apparent location.

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SERVERS_CONF="$SCRIPT_DIR/servers.conf"
ADD_CLIENT="$SCRIPT_DIR/add-client.sh"

if [[ ! -f "$SERVERS_CONF" ]]; then
    echo "Error: $SERVERS_CONF not found."
    exit 1
fi

# Parse servers.conf — skip blank lines and comments
SERVERS=()
while IFS= read -r line; do
    # Strip leading whitespace
    line="${line#"${line%%[![:space:]]*}"}"
    # Skip empty lines and comments
    [[ -z "$line" || "$line" == \#* ]] && continue
    SERVERS+=("$line")
done < "$SERVERS_CONF"

if [[ ${#SERVERS[@]} -eq 0 ]]; then
    echo "No servers found in $SERVERS_CONF"
    echo ""
    echo "Edit vpn/servers.conf and uncomment the lines for your servers."
    echo "Example:"
    echo "  europe    root@49.13.45.201   10.0.0.2"
    exit 1
fi

echo "Found ${#SERVERS[@]} server(s) in servers.conf"
echo ""

FAILED=()

for entry in "${SERVERS[@]}"; do
    # Read: COUNTRY  SSH_TARGET  CLIENT_IP
    read -r COUNTRY SERVER_SSH CLIENT_IP <<< "$entry"

    echo "========================================================"
    echo "  Country: $COUNTRY"
    echo "  Server:  $SERVER_SSH"
    echo "  VPN IP:  $CLIENT_IP"
    echo "========================================================"
    echo ""

    if bash "$ADD_CLIENT" --server "$SERVER_SSH" --name "$COUNTRY" --ip "$CLIENT_IP"; then
        echo ""
        echo "  Done: $COUNTRY"
    else
        echo ""
        echo "  FAILED: $COUNTRY — check that the server is set up and reachable."
        FAILED+=("$COUNTRY")
    fi

    echo ""
    # Pause between servers so you have time to scan each QR code
    if [[ ${#SERVERS[@]} -gt 1 && "$entry" != "${SERVERS[-1]}" ]]; then
        echo "Press Enter to continue to the next country..."
        read -r
    fi
done

echo "========================================================"
if [[ ${#FAILED[@]} -eq 0 ]]; then
    echo "  All ${#SERVERS[@]} tunnel(s) configured successfully."
else
    echo "  Completed with errors. Failed servers: ${FAILED[*]}"
fi
echo ""
echo "In the WireGuard iOS app you now have one tunnel per country."
echo "Tap the tunnel name to switch — only one can be active at a time."
echo "========================================================"
