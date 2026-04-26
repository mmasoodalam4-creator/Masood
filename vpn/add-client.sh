#!/usr/bin/env bash
set -euo pipefail

# Generates a WireGuard client (iPhone) config, pushes the peer to the server,
# and prints a QR code you can scan directly from the WireGuard iOS app.
#
# Usage:
#   ./vpn/add-client.sh --server root@YOUR_VPS_IP --name iphone [--ip 10.0.0.2]
#
# Run ./vpn/install-deps.sh first if you haven't already.
# Each client needs a unique --ip (10.0.0.2, 10.0.0.3, ...).

###############################################################################
# Argument parsing
###############################################################################
CLIENT_NAME="iphone"
SERVER_SSH=""
CLIENT_IP="10.0.0.2"
VPN_PORT=51820

usage() {
    echo "Usage: $0 --server user@VPS_IP [--name NAME] [--ip 10.0.0.X]"
    echo ""
    echo "  --server   SSH target for your VPS, e.g. root@1.2.3.4   (required)"
    echo "  --name     Client label, e.g. iphone or ipad             (default: iphone)"
    echo "  --ip       VPN IP for this client, e.g. 10.0.0.2         (default: 10.0.0.2)"
    exit 1
}

while [[ $# -gt 0 ]]; do
    case $1 in
        --server) SERVER_SSH="$2"; shift 2 ;;
        --name)   CLIENT_NAME="$2"; shift 2 ;;
        --ip)     CLIENT_IP="$2"; shift 2 ;;
        -h|--help) usage ;;
        *) echo "Unknown argument: $1"; usage ;;
    esac
done

[[ -z "$SERVER_SSH" ]] && { echo "Error: --server is required."; usage; }

###############################################################################
# Check local dependencies
###############################################################################
for cmd in wg qrencode ssh; do
    if ! command -v "$cmd" &>/dev/null; then
        echo "Error: '$cmd' not found. Run ./vpn/install-deps.sh first."
        exit 1
    fi
done

###############################################################################
# Prepare output directory (gitignored)
###############################################################################
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
OUT_DIR="$SCRIPT_DIR/clients/$CLIENT_NAME"
mkdir -p "$OUT_DIR"

PRIV_KEY_FILE="$OUT_DIR/private.key"
PUB_KEY_FILE="$OUT_DIR/public.key"
CONF_FILE="$OUT_DIR/${CLIENT_NAME}.conf"

###############################################################################
# Generate client key pair (skip if already exist — idempotent)
###############################################################################
if [[ ! -f "$PRIV_KEY_FILE" ]]; then
    echo "[1/5] Generating client keys..."
    wg genkey | tee "$PRIV_KEY_FILE" | wg pubkey > "$PUB_KEY_FILE"
    chmod 600 "$PRIV_KEY_FILE"
else
    echo "[1/5] Client keys already exist — reusing."
fi

CLIENT_PRIVATE=$(cat "$PRIV_KEY_FILE")
CLIENT_PUBLIC=$(cat "$PUB_KEY_FILE")

###############################################################################
# Fetch server public key and IP via SSH
###############################################################################
echo "[2/5] Fetching server info via SSH ($SERVER_SSH)..."
SERVER_PUBLIC=$(ssh "$SERVER_SSH" 'cat /etc/wireguard/keys/server_public.key')
SERVER_PUBLIC_IP=$(ssh "$SERVER_SSH" 'curl -s https://api.ipify.org || curl -s https://ipinfo.io/ip')

echo "      Server IP:         $SERVER_PUBLIC_IP"
echo "      Server public key: $SERVER_PUBLIC"
echo "      Client VPN IP:     $CLIENT_IP"

###############################################################################
# Write client .conf file
###############################################################################
echo "[3/5] Writing client config..."
cat > "$CONF_FILE" <<EOF
[Interface]
PrivateKey = $CLIENT_PRIVATE
Address = $CLIENT_IP/32
DNS = 1.1.1.1

[Peer]
PublicKey = $SERVER_PUBLIC
Endpoint = $SERVER_PUBLIC_IP:$VPN_PORT
AllowedIPs = 0.0.0.0/0, ::/0
PersistentKeepalive = 25
EOF

echo "      Config: $CONF_FILE"

###############################################################################
# Push peer to server (zero-downtime — no WireGuard restart needed)
###############################################################################
echo "[4/5] Adding peer to server..."

# Add to the live WireGuard instance immediately
ssh "$SERVER_SSH" "wg set wg0 peer $CLIENT_PUBLIC allowed-ips $CLIENT_IP/32"

# Persist to wg0.conf so the peer survives a server reboot (duplicate-safe)
ssh "$SERVER_SSH" "
    if grep -qF '$CLIENT_PUBLIC' /etc/wireguard/wg0.conf; then
        echo 'Peer already in wg0.conf — skipping append.'
    else
        printf '\n[Peer]\n# %s\nPublicKey = %s\nAllowedIPs = %s/32\n' \
            '$CLIENT_NAME' '$CLIENT_PUBLIC' '$CLIENT_IP' >> /etc/wireguard/wg0.conf
        echo 'Peer appended to wg0.conf.'
    fi
"

###############################################################################
# Print QR code for iPhone
###############################################################################
echo "[5/5] Generating QR code..."
echo ""
echo "============================================================"
echo "  Scan this QR code with the WireGuard app on your iPhone:"
echo "  App Store -> search 'WireGuard' -> install (free)"
echo "  Then tap + -> Create from QR code"
echo "============================================================"
echo ""
qrencode -t ansiutf8 < "$CONF_FILE"
echo ""
echo "============================================================"
echo "  Or import the config file manually:"
echo "  $CONF_FILE"
echo ""
echo "  AirDrop or email it to your iPhone, then open it with"
echo "  the WireGuard app."
echo "============================================================"
echo ""
echo "Verify the tunnel is working:"
echo "  ssh $SERVER_SSH wg show"
