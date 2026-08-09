# Blockchain-Based Patient Data & Insurance Verification System

A secure, tamper-proof decentralized application for managing, sharing, and verifying patient medical records using Ethereum, IPFS, and React.

## System Architecture
<img width="1467" height="697" alt="image" src="https://github.com/user-attachments/assets/64a8a8a1-66f8-49ac-b05d-b37a63e56e14" />

1. **Smart Contracts (Solidity)**: Handles access control (Hospital, Doctor, Insurance), record hashing verification, and digital signatures.
2. **IPFS (Pinata)**: Stores the actual medical record files securely and returns a `CID` (Hash) which is stored on the immutable blockchain.
3. **Frontend (React & Vite)**: Decentralized frontend allowing various stakeholders to connect with MetaMask.

## Setup Instructions

### Prerequisites
1. Node.js (v18+)
2. MetaMask installed in your browser.
3. Pinata account and API Keys (used for IPFS storage).

### 1. Smart Contract Deployment (Local Blockchain)

Open a terminal and navigate to the `blockchain` directory. This starts a local Ethereum blockchain on your PC.

```bash
cd blockchain
npm install
npx hardhat node
```

*Keep this terminal open.*

Open a **second terminal** and deploy the smart contract to the local network:

```bash
cd blockchain
npx hardhat run scripts/deploy.js --network localhost
```

This will automatically create a `contracts` folder inside your `frontend/src` directory with your new contract ABI and address.

### 2. Frontend Setup

Move to your `frontend` folder.

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` root directory and add your Pinata keys:

```ini
VITE_PINATA_API_KEY="your_api_key_here"
VITE_PINATA_SECRET_API_KEY="your_secret_key_here"
```

Start the frontend server:

```bash
npm run dev
```

### 3. Using the DApp

#### MetaMask Setup
1. Open MetaMask.
2. Add a new network manually (Network Name: `Hardhat Local`, RPC URL: `http://127.0.0.1:8545`, Chain ID: `1337`, Currency: `ETH`).
3. Import one of the private keys provided by the first `hardhat node` terminal into MetaMask to have test ETH.

#### Walkthrough
1. **Hospital**: Select the 'Hospital' tab in the UI. Upload a PDF/Image file representing the medical record. Ensure you specify a dummy user address to link to.
2. **Doctor**: Copy the IPFS Hash generated from the previous step. Select the 'Doctor' tab. Enter the hash and "Sign" the record securely.
3. **Insurance**: Navigate to the 'Insurance' tab. Enter the IPFS hash. If it's valid and signed by a doctor, the claim gets verified!

## Tech Stack
- Frontend: React JS, Vite, Ethers.js v6, Axios
- Styling: Premium Custom Vanilla CSS with Glassmorphism
- Contracts: Solidity, Hardhat, OpenZeppelin Access Controls
- Storage: IPFS via Pinata API

