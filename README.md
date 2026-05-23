# 💎 CryptPay — Decentralized Payment App

> A full-stack Web3 payment application built on Polygon blockchain. Send, receive and manage crypto payments with a beautiful mobile-first UI — like GPay but decentralized.

![CryptPay](https://img.shields.io/badge/Blockchain-Polygon-8247E5?style=for-the-badge&logo=polygon)
![React](https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react)
![Solidity](https://img.shields.io/badge/Contract-Solidity-363636?style=for-the-badge&logo=solidity)
![Vercel](https://img.shields.io/badge/Deployed-Vercel-000000?style=for-the-badge&logo=vercel)

## 🌐 Live Demo
👉 **[https://crypt-two-chi.vercel.app](https://crypt-two-chi.vercel.app)**

## 📜 Smart Contract
👉 **[View on PolygonScan](https://amoy.polygonscan.com/address/0x7AEc869BaA16931a027B988251c853a2f7D1e01f)**

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center"><b>🔐 Connect Wallet</b></td>
    <td align="center"><b>🏠 Home Dashboard</b></td>
  </tr>
  <tr>
    <td><img src="./screenshots/connect.png" width="400"/></td>
    <td><img src="./screenshots/home.png" width="400"/></td>
  </tr>
  <tr>
    <td align="center"><b>💸 Send Payment</b></td>
    <td align="center"><b>📷 QR Code</b></td>
  </tr>
  <tr>
    <td><img src="./screenshots/send.png" width="400"/></td>
    <td><img src="./screenshots/qr.png" width="400"/></td>
  </tr>
  <tr>
    <td align="center"><b>🧾 Bill Split</b></td>
    <td align="center"><b>👥 Contacts</b></td>
  </tr>
  <tr>
    <td><img src="./screenshots/split.png" width="400"/></td>
    <td><img src="./screenshots/contacts.png" width="400"/></td>
  </tr>
  <tr>
    <td align="center"><b>🔗 Request Payment</b></td>
    <td align="center"></td>
  </tr>
  <tr>
    <td><img src="./screenshots/request.png" width="400"/></td>
    <td></td>
  </tr>
</table>

---

## ✨ Features

### 💸 Payments
- Send **MATIC** and **USDC** to any wallet address
- **ENS username support** — send to `vitalik.eth` instead of `0x123...`
- **Gas fee estimator** with Slow / Normal / Fast speed selector
- Payment **messages** and **categories** (Food, Rent, Work, etc.)

### 📱 Receive Payments
- **QR code generator** — scan to pay instantly
- **Payment request links** — shareable links with pre-filled amount
- One-tap **copy wallet address**

### 👥 Social Features
- **Contact book** — save wallet addresses with names
- **Bill splitting** — split expenses with friends, settle with crypto

### 📊 Analytics
- **Live MATIC price** with 7-day chart (CoinGecko API)
- **Portfolio value** in USD and INR
- **Spending breakdown** with pie chart by category
- **Monthly summary** with period filters

### 🔧 Utility
- **Export to CSV** — download transaction history for Excel/Sheets
- **Push notifications** — browser alerts when you receive payments
- **Dark / Light mode** toggle
- **Loading skeletons** and animated page transitions
- Fully **mobile responsive**

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Tailwind CSS, Vite |
| Blockchain | Polygon Amoy Testnet |
| Smart Contract | Solidity, Hardhat |
| Web3 Library | ethers.js v6 |
| Wallet | MetaMask |
| Charts | Recharts |
| QR Code | qrcode.react |
| Price Data | CoinGecko API |
| Deployment | Vercel |

---

## 🚀 Getting Started

### Prerequisites
- Node.js v22+
- MetaMask browser extension
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/Yashmihani/Crypt.git
cd Crypt

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Variables

Create a `.env` file in the root:

```env
VITE_CONTRACT_ADDRESS=0x7AEc869BaA16931a027B988251c853a2f7D1e01f
```

### Smart Contract Deployment

```bash
# Install Hardhat dependencies
npm install --save-dev hardhat@^2.28.0 @nomicfoundation/hardhat-toolbox@hh2 dotenv

# Add to .env
PRIVATE_KEY=your_metamask_private_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key

# Compile contract
npx hardhat compile --config hardhat.config.cjs

# Deploy to Polygon Amoy
npx hardhat run scripts/deploy.cjs --config hardhat.config.cjs --network amoy
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── ConnectWallet.jsx      # MetaMask connection screen
│   ├── WalletInfo.jsx         # Balance + QR + quick actions
│   ├── SendMatic.jsx          # Send MATIC/USDC with ENS
│   ├── TransactionHistory.jsx # History + spending breakdown
│   ├── Analytics.jsx          # Pie chart + period filters
│   ├── BillSplit.jsx          # Split expenses with friends
│   ├── Contacts.jsx           # Save wallet addresses
│   ├── QRPayment.jsx          # QR code generator
│   ├── RequestPayment.jsx     # Payment request links
│   ├── PriceCard.jsx          # Live price + chart
│   ├── ExportCSV.jsx          # Download transactions
│   ├── NotificationCenter.jsx # Push notifications UI
│   ├── BottomNav.jsx          # Mobile navigation
│   ├── Skeleton.jsx           # Loading placeholders
│   └── PageTransition.jsx     # Animated transitions
├── hooks/
│   ├── useWallet.js           # MetaMask connection logic
│   └── useNotifications.js    # Browser push notifications
├── utils/
│   ├── ethereum.js            # Provider + signer helpers
│   ├── contract.js            # Smart contract interactions
│   └── price.js               # CoinGecko API calls
contracts/
└── CryptoPayment.sol          # Payment smart contract
```

---

## 📜 Smart Contract

The `CryptoPayment` contract handles:
- Receiving and forwarding MATIC payments
- Emitting `PaymentSent` events with full details
- Permanent on-chain payment records

```solidity
function sendPayment(
    address payable recipient,
    string memory message
) external payable {
    require(msg.value > 0, "Amount must be greater than 0");
    require(recipient != msg.sender, "Cannot send to yourself");
    recipient.transfer(msg.value);
    emit PaymentSent(msg.sender, recipient, msg.value, message, block.timestamp);
}
```

---

## 🔮 Future Improvements

- [ ] Mainnet deployment with real MATIC
- [ ] Token swap via Uniswap SDK
- [ ] Transaction history from blockchain using The Graph
- [ ] Multi-sig wallet support
- [ ] React Native mobile app
- [ ] Unit tests for smart contract

---

## 👨‍💻 Author

**Yash Mihani**
- GitHub: [@Yashmihani](https://github.com/Yashmihani)
- LinkedIn: [www.linkedin.com/in/yash-mihani-443624377]

---

## 📄 License

MIT License — feel free to use this project for learning and portfolio purposes.

---

⭐ **If you found this project helpful, please give it a star!**
