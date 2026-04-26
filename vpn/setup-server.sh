#!/usr/bin/env bash
set -euo pipefail

# WireGuard server setup for Ubuntu/Debian VPS.
# Run this ON the VPS as root, e.g.:
#   ssh root@YOUR_VPS_IP 'bash -s' < vpn/setup-server.sh
#
# Idempotent — safe to re-run if it fails partway through.

[[ $EUID -ne 0 ]] && { echo "Error: run as root (sudo -i or ssh root@...)"; exit 1; }

WG_DIR=/etc/wireguard
KEY_DIR=$WG_DIR/keys
CONF=$WG_DIR/wg0.conf

###############################################################################
# STEP 1 — Install WireGuard
###############################################################################
echo "[1/7] Installing WireGuard..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y wireguard iptables-persistent curl

###############################################################################
# STEP 2 — Detect public network interface
###############################################################################
echo "[2/7] Detecting public network interface..."
PUBLIC_IFACE=$(ip route get 1.1.1.1 | awk '{print $5; exit}')
echo "      Public interface: $PUBLIC_IFACE"

###############################################################################
# STEP 3 — Generate server keys (skip if already exist)
###############################################################################
echo "[3/7] Generating server keys..."
mkdir -p "$KEY_DIR"
chmod 700 "$KEY_DIR"

if [[ ! -f "$KEY_DIR/server_private.key" ]]; then
    wg genkey | tee "$KEY_DIR/server_private.key" | wg pubkey > "$KEY_DIR/server_public.key"
    chmod 600 "$KEY_DIR/server_private.key"
    echo "      Server keys generated."
else
    echo "      Server keys already exist — skipping."
fi

SERVER_PRIVATE=$(cat "$KEY_DIR/server_private.key")
SERVER_PUBLIC=$(cat "$KEY_DIR/server_public.key")

###############################################################################
# STEP 4 — Write /etc/wireguard/wg0.conf (skip if already exists)
###############################################################################
echo "[4/7] Writing WireGuard config..."
if [[ ! -f "$CONF" ]]; then
    cat > "$CONF" <<EOF
[Interface]
Address = 10.0.0.1/24
ListenPort = 51820
PrivateKey = $SERVER_PRIVATE

PostUp   = iptables -A FORWARD -i wg0 -j ACCEPT; iptables -A FORWARD -o wg0 -j ACCEPT; iptables -t nat -A POSTROUTING -o $PUBLIC_IFACE -j MASQUERADE
PostDown = iptables -D FORWARD -i wg0 -j ACCEPT; iptables -D FORWARD -o wg0 -j ACCEPT; iptables -t nat -D POSTROUTING -o $PUBLIC_IFACE -j MASQUERADE
EOF
    chmod 600 "$CONF"
    echo "      Config written to $CONF"
else
    echo "      Config already exists — skipping (peers will still be appended by add-client.sh)."
fi

###############################################################################
# STEP 5 — Enable IP forwarding
###############################################################################
echo "[5/7] Enabling IP forwarding..."
sysctl -w net.ipv4.ip_forward=1
sysctl -w net.ipv6.conf.all.forwarding=1

grep -qxF 'net.ipv4.ip_forward=1' /etc/sysctl.conf \
    || echo 'net.ipv4.ip_forward=1' >> /etc/sysctl.conf
grep -qxF 'net.ipv6.conf.all.forwarding=1' /etc/sysctl.conf \
    || echo 'net.ipv6.conf.all.forwarding=1' >> /etc/sysctl.conf

###############################################################################
# STEP 6 — Open firewall port
###############################################################################
echo "[6/7] Opening firewall port UDP 51820..."

# UFW (Ubuntu default)
if command -v ufw &>/dev/null && ufw status | grep -q "Status: active"; then
    ufw allow 51820/udp comment 'WireGuard'
    ufw allow OpenSSH
    echo "      UFW rule added."
fi

# Oracle Cloud and other providers add their own iptables rules that block all
# inbound traffic regardless of UFW — punch through that layer too.
if ! iptables -C INPUT -p udp --dport 51820 -j ACCEPT 2>/dev/null; then
    iptables -I INPUT -p udp --dport 51820 -j ACCEPT
fi
# Persist iptables rules across reboots
netfilter-persistent save 2>/dev/null || true

###############################################################################
# STEP 7 — Enable and start WireGuard
###############################################################################
echo "[7/7] Starting WireGuard service..."
systemctl enable wg-quick@wg0
systemctl restart wg-quick@wg0
systemctl is-active wg-quick@wg0 && echo "      WireGuard is running."

###############################################################################
# Done
###############################################################################
echo ""
echo "============================================================"
echo "  SERVER SETUP COMPLETE"
echo "============================================================"
echo "  Server public key:"
echo "  $SERVER_PUBLIC"
echo ""
echo "  IMPORTANT — Cloud provider firewall:"
echo "  If you are using Oracle Cloud, DigitalOcean, Hetzner, or"
echo "  similar, you may also need to open UDP port 51820 in your"
echo "  cloud provider's web console / Security Group / Firewall."
echo "============================================================"
echo ""
echo "Next step — on your Mac, run:"
echo "  ./vpn/add-client.sh --server root@$(curl -s https://api.ipify.org 2>/dev/null || echo YOUR_VPS_IP) --name iphone"
