import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useWallet } from '@solana/wallet-adapter-react';
import { useState } from 'react';
import { getProgram } from './anchorClient';
import * as anchor from '@coral-xyz/anchor';

export default function App() {
  const wallet = useWallet();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [log, setLog] = useState('');

  const getPDA = async () => {
    if (!wallet.publicKey) {
      throw new Error('Wallet not connected');
    }

    const [pda, bump] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from(title), wallet.publicKey.toBuffer()],
      new anchor.web3.PublicKey('3KxffMoe4WyGKxvs2qcExbESyaBHweSV8EMiZ7xZa3p5')
    );
    console.log('PDA:', pda.toBase58(), 'Bump:', bump);
    return pda;
  };

  const createEntry = async () => {
    try {
      if (!wallet.publicKey) {
        setLog('Error: Please connect your wallet first');
        return;
      }

      if (!title || !message) {
        setLog('Error: Please provide both title and message');
        return;
      }

      setLog('Simulating transaction...');
      const program = getProgram(wallet);
      const pda = await getPDA();

      console.log('PDA:', pda.toBase58());
      console.log('Owner:', wallet.publicKey.toBase58());
      console.log('Program ID:', program.programId.toBase58());

      // First, simulate to get detailed error
      try {
        const simulation = await program.methods
          .createJournalEntry(title, message)
          .accounts({
            journalEntry: pda,
            owner: wallet.publicKey,
            systemProgram: anchor.web3.SystemProgram.programId,
          })
          .simulate();

        console.log('Simulation successful:', simulation);
        setLog('Simulation succeeded! Now sending transaction...');
      } catch (simError: any) {
        console.error('Simulation error:', simError);
        let errorMsg = 'Simulation failed:\n';

        if (simError.logs) {
          errorMsg += '\nProgram Logs:\n' + simError.logs.join('\n');
        }

        if (simError.message) {
          errorMsg += '\n\nError Message: ' + simError.message;
        }

        // Check for common errors
        if (simError.logs?.some((log: string) => log.includes('already in use'))) {
          errorMsg += '\n\n⚠️ Account already exists! Try a different title or use Update instead.';
        }

        if (simError.logs?.some((log: string) => log.includes('insufficient funds'))) {
          errorMsg += '\n\n⚠️ Insufficient SOL! Get devnet SOL from https://faucet.solana.com/';
        }

        setLog(errorMsg);
        return;
      }

      // If simulation passes, send the actual transaction
      setLog('Sending transaction...');
      const tx = await program.methods
        .createJournalEntry(title, message)
        .accounts({
          journalEntry: pda,
          owner: wallet.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .rpc();

      setLog(
        `✅ Created successfully!\n\nTitle: ${title}\nTransaction: ${tx}\n\nView on Explorer:\nhttps://explorer.solana.com/tx/${tx}?cluster=devnet`
      );
    } catch (error: any) {
      console.error('Full error:', error);

      let errorMsg = 'Transaction Error:\n';
      if (error.message) {
        errorMsg += error.message;
      }
      if (error.logs) {
        errorMsg += '\n\nLogs:\n' + error.logs.join('\n');
      }

      setLog(errorMsg);
    }
  };

  const updateEntry = async () => {
    try {
      if (!wallet.publicKey) {
        setLog('Error: Please connect your wallet first');
        return;
      }

      if (!title || !message) {
        setLog('Error: Please provide both title and message');
        return;
      }

      setLog('Updating entry...');
      const program = getProgram(wallet);
      const pda = await getPDA();

      const tx = await program.methods
        .updateJournalEntry(title, message)
        .accounts({
          journalEntry: pda,
          owner: wallet.publicKey,
        })
        .rpc();

      setLog(
        `✅ Updated successfully!\n\nTitle: ${title}\nTransaction: ${tx}\n\nView on Explorer:\nhttps://explorer.solana.com/tx/${tx}?cluster=devnet`
      );
    } catch (error: any) {
      console.error('Full error:', error);
      let errorMsg = 'Update Error:\n' + (error.message || 'Unknown error');
      if (error.logs) {
        errorMsg += '\n\nLogs:\n' + error.logs.join('\n');
      }
      setLog(errorMsg);
    }
  };

  const deleteEntry = async () => {
    try {
      if (!wallet.publicKey) {
        setLog('Error: Please connect your wallet first');
        return;
      }

      if (!title) {
        setLog('Error: Please provide a title');
        return;
      }

      setLog('Deleting entry...');
      const program = getProgram(wallet);
      const pda = await getPDA();

      const tx = await program.methods
        .deleteJournalEntry(title)
        .accounts({
          journalEntry: pda,
          owner: wallet.publicKey,
        })
        .rpc();

      setLog(`✅ Deleted successfully!\n\nTitle: ${title}\nTransaction: ${tx}`);
      setTitle('');
      setMessage('');
    } catch (error: any) {
      console.error('Full error:', error);
      let errorMsg = 'Delete Error:\n' + (error.message || 'Unknown error');
      if (error.logs) {
        errorMsg += '\n\nLogs:\n' + error.logs.join('\n');
      }
      setLog(errorMsg);
    }
  };

  const fetchEntry = async () => {
    try {
      if (!wallet.publicKey) {
        setLog('Error: Please connect your wallet first');
        return;
      }

      if (!title) {
        setLog('Error: Please provide a title');
        return;
      }

      setLog('Fetching entry...');
      const program = getProgram(wallet);
      const pda = await getPDA();

      console.log('Fetching PDA:', pda.toBase58());

      const acc = await program.account.journalEntryState.fetch(pda);
      setLog('Entry found:\n\n' + JSON.stringify(acc, null, 2));
    } catch (error: any) {
      console.error('Full error:', error);
      setLog('❌ Entry not found or error:\n' + (error.message || 'Unknown error'));
    }
  };

  const checkBalance = async () => {
    try {
      if (!wallet.publicKey) {
        setLog('Error: Please connect your wallet first');
        return;
      }

      const program = getProgram(wallet);
      const balance = await program.provider.connection.getBalance(wallet.publicKey);
      const solBalance = balance / anchor.web3.LAMPORTS_PER_SOL;

      setLog(
        `💰 Wallet Balance: ${solBalance} SOL\n\nWallet: ${wallet.publicKey.toBase58()}\n\nNetwork: Devnet\n\n${
          solBalance < 0.01
            ? '⚠️ Low balance! Get more SOL from:\nhttps://faucet.solana.com/'
            : '✅ Sufficient balance'
        }`
      );
    } catch (error: any) {
      setLog(`Error checking balance: ${error.message}`);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '700px', margin: '0 auto' }}>
      <div style={{ marginBottom: '20px' }}>
        <WalletMultiButton />
      </div>

      <h2 style={{ marginBottom: '20px' }}>📝 Journal CRUD on Solana Devnet</h2>

      <div style={{ marginBottom: '10px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Title:</label>
        <input
          placeholder="Enter title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ width: '100%', padding: '10px', boxSizing: 'border-box', fontSize: '14px' }}
        />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
          Message:
        </label>
        <textarea
          placeholder="Enter message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          style={{ width: '100%', padding: '10px', boxSizing: 'border-box', fontSize: '14px' }}
        />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <button
          onClick={createEntry}
          style={{ marginRight: '5px', padding: '10px 15px', cursor: 'pointer' }}
        >
          ➕ Create
        </button>
        <button
          onClick={updateEntry}
          style={{ marginRight: '5px', padding: '10px 15px', cursor: 'pointer' }}
        >
          ✏️ Update
        </button>
        <button
          onClick={fetchEntry}
          style={{ marginRight: '5px', padding: '10px 15px', cursor: 'pointer' }}
        >
          🔍 Fetch
        </button>
        <button
          onClick={deleteEntry}
          style={{ marginRight: '5px', padding: '10px 15px', cursor: 'pointer' }}
        >
          🗑️ Delete
        </button>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <button
          onClick={checkBalance}
          style={{
            padding: '10px 15px',
            cursor: 'pointer',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
          }}
        >
          💰 Check Balance
        </button>
      </div>

      <div
        style={{
          marginTop: '20px',
          padding: '15px',
          backgroundColor: '#f5f5f5',
          borderRadius: '5px',
          border: '1px solid #ddd',
        }}
      >
        <h3 style={{ marginTop: 0 }}>Output:</h3>
        <pre
          style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word', fontSize: '12px', margin: 0 }}
        >
          {log || 'No output yet. Connect wallet and try an operation.'}
        </pre>
      </div>
    </div>
  );
}
