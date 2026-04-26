#!/usr/bin/env bash
set -euo pipefail

# One-time macOS setup: installs wireguard-tools and qrencode via Homebrew.
# wireguard-tools provides: wg, wg genkey, wg pubkey (key generation only on macOS)
# qrencode renders the iPhone config as a scannable QR code in the terminal.

if ! command -v brew &>/dev/null; then
    echo "Homebrew is not installed."
    echo "Install it first: https://brew.sh"
    exit 1
fi

echo "Installing wireguard-tools..."
brew install wireguard-tools

echo "Installing qrencode..."
brew install qrencode

echo ""
echo "All dependencies installed."
wg --version
qrencode --version
echo ""
echo "You can now run: ./vpn/add-client.sh --server root@YOUR_VPS_IP --name iphone"
