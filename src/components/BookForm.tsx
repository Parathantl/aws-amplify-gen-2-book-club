import { useState, useEffect } from 'react';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

const client = generateClient<Schema>();

type Genre = Schema['Genre']['type'];
type BookStatus = 'WANT_TO_READ' | 'READING' | 'COMPLETED' | 'DNF';

interface BookFormProps {
  onClose: () => void;
  onSuccess?: () => void;
}

function BookForm({ onClose, onSuccess }: BookFormProps) {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    description: '',
    genreId: '',
    status: 'WANT_TO_READ' as BookStatus,
    rating: 0,
    pageCount: '',
    currentPage: '',
  });
  const [loading, setLoading] = useState(false);
  const [loadingGenres, setLoadingGenres] = useState(true);

  useEffect(() => {
    // Fetch genres
    const subscription = client.models.Genre.observeQuery().subscribe({
      next: ({ items }) => {
        setGenres(items);
        setLoadingGenres(false);
      },
      error: (error) => {
        console.error('Error loading genres:', error);
        setLoadingGenres(false);
      },
    });

    return () => subscription.unsubscribe();
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!formData.title.trim() || !formData.author.trim()) {
      alert('Please fill in title and author');
      return;
    }

    setLoading(true);
    console.log('Creating book:', formData.title);

    try {
      const result = await client.models.Book.create({
        title: formData.title.trim(),
        author: formData.author.trim(),
        isbn: formData.isbn.trim() || undefined,
        description: formData.description.trim() || undefined,
        genreId: formData.genreId || undefined,
        status: formData.status,
        rating: formData.rating > 0 ? formData.rating : undefined,
        pageCount: formData.pageCount ? parseInt(formData.pageCount) : undefined,
        currentPage: formData.currentPage ? parseInt(formData.currentPage) : undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      console.log('Book created successfully:', result);

      // Wait a bit longer to ensure subscription receives the update
      setTimeout(() => {
        console.log('Closing form after book creation');
        onSuccess?.();
        onClose();
      }, 500);
    } catch (error) {
      console.error('Error creating book:', error);
      alert('Failed to create book. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content book-form" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Book</h2>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter book title"
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label htmlFor="author">Author *</label>
              <input
                id="author"
                name="author"
                type="text"
                value={formData.author}
                onChange={handleChange}
                placeholder="Enter author name"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="isbn">ISBN</label>
              <input
                id="isbn"
                name="isbn"
                type="text"
                value={formData.isbn}
                onChange={handleChange}
                placeholder="978-3-16-148410-0"
              />
            </div>

            <div className="form-group">
              <label htmlFor="genreId">Genre</label>
              <select
                id="genreId"
                name="genreId"
                value={formData.genreId}
                onChange={handleChange}
                disabled={loadingGenres}
              >
                <option value="">Select a genre</option>
                {genres.map((genre) => (
                  <option key={genre.id} value={genre.id}>
                    {genre.name}
                  </option>
                ))}
              </select>
              {genres.length === 0 && !loadingGenres && (
                <small className="form-hint">No genres yet. Create one in Genre Manager!</small>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description or notes about this book"
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="WANT_TO_READ">Want to Read</option>
                <option value="READING">Currently Reading</option>
                <option value="COMPLETED">Completed</option>
                <option value="DNF">Did Not Finish</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="rating">Rating</label>
              <select
                id="rating"
                name="rating"
                value={formData.rating}
                onChange={handleChange}
              >
                <option value="0">No rating</option>
                <option value="1">⭐ 1 star</option>
                <option value="2">⭐⭐ 2 stars</option>
                <option value="3">⭐⭐⭐ 3 stars</option>
                <option value="4">⭐⭐⭐⭐ 4 stars</option>
                <option value="5">⭐⭐⭐⭐⭐ 5 stars</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="pageCount">Total Pages</label>
              <input
                id="pageCount"
                name="pageCount"
                type="number"
                min="1"
                value={formData.pageCount}
                onChange={handleChange}
                placeholder="e.g., 350"
              />
            </div>

            <div className="form-group">
              <label htmlFor="currentPage">Current Page</label>
              <input
                id="currentPage"
                name="currentPage"
                type="number"
                min="0"
                value={formData.currentPage}
                onChange={handleChange}
                placeholder="e.g., 42"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Adding...' : 'Add Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BookForm;
