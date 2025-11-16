// src/components/JournalApp.tsx
import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useJournalProgram } from '../hooks/useJournalProgram';

type JournalEntry = {
  publicKey: any;
  account: {
    owner: any;
    title: string;
    message: string;
  };
};

export default function JournalApp() {
  const { connected } = useWallet();
  const { createJournalEntry, updateJournalEntry, deleteJournalEntry, getAllJournalEntries } =
    useJournalProgram();

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [editingTitle, setEditingTitle] = useState<string | null>(null);

  const fetchEntries = async () => {
    try {
      const allEntries = await getAllJournalEntries();
      setEntries(allEntries);
    } catch (error) {
      console.error('Error fetching entries:', error);
    }
  };

  useEffect(() => {
    if (connected) {
      fetchEntries();
    }
  }, [connected]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) return;

    setLoading(true);
    try {
      await createJournalEntry(title, message);
      setTitle('');
      setMessage('');
      await fetchEntries();
      alert('Entry created successfully!');
    } catch (error: any) {
      console.error('Error creating entry:', error);
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTitle || !message) return;

    setLoading(true);
    try {
      await updateJournalEntry(editingTitle, message);
      setEditingTitle(null);
      setMessage('');
      await fetchEntries();
      alert('Entry updated successfully!');
    } catch (error: any) {
      console.error('Error updating entry:', error);
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (title: string) => {
    if (!confirm(`Delete entry "${title}"?`)) return;

    setLoading(true);
    try {
      await deleteJournalEntry(title);
      await fetchEntries();
      alert('Entry deleted successfully!');
    } catch (error: any) {
      console.error('Error deleting entry:', error);
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (entry: JournalEntry) => {
    setEditingTitle(entry.account.title);
    setMessage(entry.account.message);
  };

  const cancelEdit = () => {
    setEditingTitle(null);
    setMessage('');
  };

  if (!connected) {
    return (
      <div>
        <p>Please connect your wallet to use the journal app.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Create/Update Form */}
      <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ccc' }}>
        <h2>{editingTitle ? 'Update Entry' : 'Create New Entry'}</h2>
        <form onSubmit={editingTitle ? handleUpdate : handleCreate}>
          {!editingTitle && (
            <div style={{ marginBottom: '10px' }}>
              <label>
                Title:
                <br />
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={50}
                  style={{ width: '100%', padding: '5px' }}
                  required
                />
              </label>
              <small>Max 50 characters</small>
            </div>
          )}

          <div style={{ marginBottom: '10px' }}>
            <label>
              Message:
              <br />
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={1000}
                rows={5}
                style={{ width: '100%', padding: '5px' }}
                required
              />
            </label>
            <small>Max 1000 characters</small>
          </div>

          <div>
            <button type="submit" disabled={loading} style={{ marginRight: '10px' }}>
              {loading ? 'Processing...' : editingTitle ? 'Update' : 'Create'}
            </button>
            {editingTitle && (
              <button type="button" onClick={cancelEdit} disabled={loading}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Entries List */}
      <div>
        <h2>Your Journal Entries ({entries.length})</h2>
        {entries.length === 0 ? (
          <p>No entries yet. Create your first one!</p>
        ) : (
          <div>
            {entries.map((entry) => (
              <div
                key={entry.publicKey.toString()}
                style={{
                  marginBottom: '20px',
                  padding: '15px',
                  border: '1px solid #ddd',
                  borderRadius: '5px',
                }}
              >
                <h3>{entry.account.title}</h3>
                <p style={{ whiteSpace: 'pre-wrap' }}>{entry.account.message}</p>
                <div style={{ marginTop: '10px' }}>
                  <button
                    onClick={() => startEdit(entry)}
                    disabled={loading}
                    style={{ marginRight: '10px' }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(entry.account.title)}
                    disabled={loading}
                    style={{ background: '#d32f2f', color: 'white' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
