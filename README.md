# 📘 Solana Journal CRUD dApp

![Project Screenshot](./assets/screenshot1.png)
![Project Screenshot](./assets/screenshot2.png)



---

## 📝 Overview

This is a simple **Solana Journal CRUD application** built using:

- **Anchor (Rust)**
- **React + TypeScript + Vite**
- **@coral-xyz/anchor**
- **Solana Wallet Adapter**
- **Phantom Wallet** (recommended)

Users can:

- ➕ Create a journal entry
- ✏️ Update an entry
- 🔍 Fetch an entry
- 🗑️ Delete an entry

All data is stored **on-chain** using a **Program Derived Address (PDA)** based on the journal title + owner wallet.

---

## 🚀 Features

- Fully on-chain CRUD operations
- PDA-per-user storage
- Transaction simulation before execution
- Clean UI with real-time logs
- Phantom wallet integration
- Works on Devnet

---

## 🧠 How It Works

Each journal entry is stored at a PDA derived from:

[Buffer.from(title), ownerPublicKey]

Example:

```ts
const [pda] = PublicKey.findProgramAddressSync(
  [Buffer.from(title), wallet.publicKey.toBuffer()],
  programId
);
```
----
## This ensures:

- Entries are unique per user

- Only the owner can modify/delete

- Easy deterministic lookup

## 🛠️ Tech Stack
- ### Program (Backend)
- Anchor v0.30+

- Rust

- PDA Accounts

- JournalEntryState struct

- create / update / delete instructions

- ### Frontend
- React + Vite

- TypeScript

 - @coral-xyz/anchor

- @solana/web3.js

 - Solana Wallet Adapter

- Phantom wallet support


## ⚙️ Setup Instructions
- ### 1️⃣ Clone the repository
```bash
git clone https://github.com/your-username/solana-journal-crud.git
cd solana-journal-crud
```
- ### 2️⃣ Install frontend dependencies
```bash

cd app
npm install
```

- ### 3️⃣ Set Devnet & get SOL
```bash

solana config set --url devnet
solana airdrop 2

```

- ### 4️⃣ Build & deploy Anchor program
```bash
Copy code
anchor build
anchor deploy

```

#### Update program ID in:
```
app/anchorClient.ts

app/idl/crudapp.json

Anchor.toml
```

- ### 5️⃣ Run frontend
```bash
Copy code
npm run dev

#Visit:
#http://localhost:5173
```
## 🔑 Wallet Compatibility
```Wallet	Supported?	Notes
Phantom	✅ Yes	Recommended
Solflare	✅ Yes	Works
Backpack	✅ Yes	Works
MetaMask	❌ No	MetaMask is EVM-only
```
---
## ⚠️ Important :
### Using MetaMask on Solana will throw errors like:
---



## 📘 Helpful Resources
- ### Solana :
- https://solana.com/docs

 - https://soldev.app

- ### Anchor :
- https://book.anchor-lang.com

- https://www.anchor-lang.com

- https://github.com/coral-xyz/anchor

- ### Frontend
- https://solana-labs.github.io/wallet-adapter/

- https://vitejs.dev

- ### Tools
- Solana Explorer: https://explorer.solana.com/?cluster=devnet

- Solana Faucet: https://faucet.solana.com

## ⭐ Support
### If you found this helpful, please ⭐ the repo!
### Your support means a lot 💙✨

---
