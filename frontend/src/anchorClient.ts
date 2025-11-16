import { AnchorProvider, Program, web3 } from '@coral-xyz/anchor';
import type { Idl } from '@coral-xyz/anchor';
import idl from './idl/crudapp.json';




export const getProgram = (wallet: any) => {
  const connection = new web3.Connection('https://api.devnet.solana.com' , 'confirmed');

  const provider = new AnchorProvider(connection, wallet, {
    commitment : 'confirmed' as any ,
    preflightCommitment : 'confirmed' as any
  });

  const program =  new Program(idl as Idl, provider);

  return program ;
};
