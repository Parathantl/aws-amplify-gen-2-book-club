import { useState, useEffect } from 'react';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

const client = generateClient<Schema>();

type Genre = Schema['Genre']['type'];

interface GenreManagerProps {
  onClose: () => void;
}

function GenreManager({ onClose }: GenreManagerProps) {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [newGenreName, setNewGenreName] = useState('');
  const [newGenreColor, setNewGenreColor] = useState('#3b82f6');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Subscribe to real-time genre updates
    const subscription = client.models.Genre.observeQuery().subscribe({
      next: ({ items }) => {
        console.log('Genres received:', items);
        setGenres(items);
        setLoading(false);
      },
      error: (error) => console.error('Genre subscription error:', error),
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleAddGenre(e: React.FormEvent) {
    e.preventDefault();
    if (!newGenreName.trim()) return;

    console.log('Creating genre:', newGenreName, newGenreColor);

    try {
      const result = await client.models.Genre.create({
        name: newGenreName.trim(),
        color: newGenreColor,
        createdAt: new Date().toISOString(),
      });
      console.log('Genre created successfully:', result);
      setNewGenreName('');
      setNewGenreColor('#3b82f6');
    } catch (error) {
      console.error('Error creating genre:', error);
      alert(`Failed to create genre: ${error}`);
    }
  }

  async function handleDeleteGenre(id: string) {
    if (!confirm('Delete this genre? Books with this genre will need to be updated.')) return;

    try {
      await client.models.Genre.delete({ id });
    } catch (error) {
      console.error('Error deleting genre:', error);
      alert('Failed to delete genre. Please try again.');
    }
  }

  const colorPresets = [
    '#3b82f6', // Blue
    '#10b981', // Green
    '#8b5cf6', // Purple
    '#06b6d4', // Cyan
    '#ec4899', // Pink
    '#f59e0b', // Amber
    '#ef4444', // Red
    '#84cc16', // Lime
    '#6366f1', // Indigo
    '#f43f5e', // Rose
  ];

  if (loading) {
    return (
      <div className="modal-overlay">
        <div className="modal-content genre-manager">
          <div className="loading">Loading genres...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content genre-manager" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Manage Genres</h2>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleAddGenre} className="genre-form">
          <div className="form-group">
            <label htmlFor="genre-name">Genre Name</label>
            <input
              id="genre-name"
              type="text"
              value={newGenreName}
              onChange={(e) => setNewGenreName(e.target.value)}
              placeholder="e.g., Science Fiction, Mystery..."
              maxLength={30}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="genre-color">Color</label>
            <div className="color-picker">
              <input
                id="genre-color"
                type="color"
                value={newGenreColor}
                onChange={(e) => setNewGenreColor(e.target.value)}
              />
              <div className="color-presets">
                {colorPresets.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className="color-preset"
                    style={{ backgroundColor: color }}
                    onClick={() => setNewGenreColor(color)}
                    title={color}
                  />
                ))}
              </div>
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={!newGenreName.trim()}>
            Add Genre
          </button>
        </form>

        <div className="genre-list">
          <h3>Your Genres ({genres.length})</h3>
          {genres.length === 0 ? (
            <p className="empty-state">No genres yet. Add your first genre above!</p>
          ) : (
            <div className="genres-grid">
              {genres.map((genre) => (
                <div key={genre.id} className="genre-item">
                  <span
                    className="genre-badge"
                    style={{ backgroundColor: genre.color || '#6b7280' }}
                  >
                    {genre.name}
                  </span>
                  <button
                    className="btn-delete-small"
                    onClick={() => handleDeleteGenre(genre.id)}
                    title="Delete genre"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GenreManager;
