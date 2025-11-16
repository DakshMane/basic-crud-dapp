// src/hooks/useJournalProgram.ts
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { AnchorProvider, Program, setProvider } from '@coral-xyz/anchor';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import { useMemo } from 'react';
import idl from '../idl/crudapp.json';

// Type for your journal entry account
type JournalEntry = {
  owner: PublicKey;
  title: string;
  message: string;
};

export function useJournalProgram() {
  const { connection } = useConnection();
  const wallet = useWallet();

  const provider = useMemo(() => {
    if (!wallet.publicKey) return null;

    const provider = new AnchorProvider(connection, wallet as any, { commitment: 'confirmed' });
    setProvider(provider);
    return provider;
  }, [connection, wallet]);

  const program = useMemo(() => {
    if (!provider) return null;
    return new Program(idl as Idl, provider);
  }, [provider]);

  // Helper to find PDA for a journal entry
  const getJournalEntryPDA = (title: string, owner: PublicKey) => {
    if (!program) throw new Error('Program not initialized');

    const [pda] = PublicKey.findProgramAddressSync(
      [Buffer.from(title), owner.toBuffer()],
      program.programId
    );
    return pda;
  };

  // Create a new journal entry
  const createJournalEntry = async (title: string, message: string) => {
    if (!program || !wallet.publicKey) {
      throw new Error('Program or wallet not initialized');
    }

    const journalEntryPDA = getJournalEntryPDA(title, wallet.publicKey);

    const tx = await program.methods
      .createJournalEntry(title, message)
      .accounts({
        journalEntry: journalEntryPDA,
        owner: wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    console.log('Create transaction:', tx);
    return tx;
  };

  // Update an existing journal entry
  const updateJournalEntry = async (title: string, message: string) => {
    if (!program || !wallet.publicKey) {
      throw new Error('Program or wallet not initialized');
    }

    const journalEntryPDA = getJournalEntryPDA(title, wallet.publicKey);

    const tx = await program.methods
      .updateJournalEntry(title, message)
      .accounts({
        journalEntry: journalEntryPDA,
        owner: wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    console.log('Update transaction:', tx);
    return tx;
  };

  // Delete a journal entry
  const deleteJournalEntry = async (title: string) => {
    if (!program || !wallet.publicKey) {
      throw new Error('Program or wallet not initialized');
    }

    const journalEntryPDA = getJournalEntryPDA(title, wallet.publicKey);

    const tx = await program.methods
      .deleteJournalEntry(title)
      .accounts({
        journalEntry: journalEntryPDA,
        owner: wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    console.log('Delete transaction:', tx);
    return tx;
  };

  // Fetch a single journal entry
  const getJournalEntry = async (title: string) => {
    if (!program || !wallet.publicKey) {
      throw new Error('Program or wallet not initialized');
    }

    const journalEntryPDA = getJournalEntryPDA(title, wallet.publicKey);

    try {
      const entry = await program.account.journalEntryState.fetch(journalEntryPDA);
      return entry as unknown as JournalEntry;
    } catch (error) {
      console.log('Entry not found');
      return null;
    }
  };

  // Fetch all journal entries for the current user
  const getAllJournalEntries = async () => {
    if (!program || !wallet.publicKey) {
      throw new Error('Program or wallet not initialized');
    }

    const entries = await program.account.journalEntryState.all([
      {
        memcmp: {
          offset: 8, // Discriminator is 8 bytes
          bytes: wallet.publicKey.toBase58(),
        },
      },
    ]);

    return entries.map((entry) => ({
      publicKey: entry.publicKey,
      account: entry.account as unknown as JournalEntry,
    }));
  };

  return {
    program,
    createJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    getJournalEntry,
    getAllJournalEntries,
  };
}
