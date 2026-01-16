import { useState, useEffect } from 'react';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';
import BookForm from './BookForm';
import GenreManager from './GenreManager';
import BookCoverUpload, { BookCoverList } from './BookCoverUpload';

const client = generateClient<Schema>();

type Book = Schema['Book']['type'];
type Genre = Schema['Genre']['type'];

function BookDashboard() {
  const [books, setBooks] = useState<Book[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('ALL');
  const [showBookForm, setShowBookForm] = useState(false);
  const [showGenreManager, setShowGenreManager] = useState(false);

  // Fetch books and genres on mount
  useEffect(() => {
    console.log('Setting up subscriptions...');

    // Subscribe to real-time book updates with detailed logging
    const bookSubscription = client.models.Book.observeQuery().subscribe({
      next: (data) => {
        console.log('Book subscription triggered!', {
          count: data.items.length,
          books: data.items.map(b => b.title),
        });
        setBooks(data.items);
        setLoading(false);
      },
      error: (error) => {
        console.error('Book subscription error:', error);
        setLoading(false);
      },
    });

    // Subscribe to real-time genre updates
    const genreSubscription = client.models.Genre.observeQuery().subscribe({
      next: (data) => {
        console.log('Genre subscription triggered!', {
          count: data.items.length,
          genres: data.items.map(g => g.name),
        });
        setGenres(data.items);
      },
      error: (error) => console.error('Genre subscription error:', error),
    });

    return () => {
      console.log('Cleaning up subscriptions');
      bookSubscription.unsubscribe();
      genreSubscription.unsubscribe();
    };
  }, []);


  async function updateBookStatus(book: Book, newStatus: string) {
    try {
      await client.models.Book.update({
        id: book.id,
        status: newStatus as Book['status'],
      });
    } catch (error) {
      console.error('Error updating book:', error);
    }
  }

  async function deleteBook(id: string) {
    if (!confirm('Delete this book?')) return;

    try {
      await client.models.Book.delete({ id });
    } catch (error) {
      console.error('Error deleting book:', error);
    }
  }

  const filteredBooks = filter === 'ALL'
    ? books
    : books.filter(b => b.genreId === filter);

  if (loading) return <div className="loading">Loading books...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>My Books ({books.length})</h2>
        <div className="controls">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="genre-filter"
          >
            <option value="ALL">All Genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
          <button onClick={() => setShowGenreManager(true)} className="btn-secondary">
            Manage Genres
          </button>
          <button onClick={() => setShowBookForm(true)} className="btn-primary">
            + Add Book
          </button>
        </div>
      </div>

      <div className="task-board">
        {['WANT_TO_READ', 'READING', 'COMPLETED', 'DNF'].map(status => (
          <div key={status} className="task-column">
            <h3>{status.replace('_', ' ')}</h3>
            <div className="task-list">
              {filteredBooks
                .filter(b => b.status === status)
                .map(book => (
                  <BookCard
                    key={book.id}
                    book={book}
                    genres={genres}
                    onStatusChange={updateBookStatus}
                    onDelete={deleteBook}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>

      {showBookForm && (
        <BookForm
          onClose={() => setShowBookForm(false)}
          onSuccess={() => setShowBookForm(false)}
        />
      )}

      {showGenreManager && (
        <GenreManager onClose={() => setShowGenreManager(false)} />
      )}
    </div>
  );
}

// Book card component
function BookCard({
  book,
  genres,
  onStatusChange,
  onDelete
}: {
  book: Book;
  genres: Genre[];
  onStatusChange: (book: Book, status: string) => void;
  onDelete: (id: string) => void;
}) {
  const bookGenre = genres.find(g => g.id === book.genreId);
  const [showCovers, setShowCovers] = useState(false);

  return (
    <div className="task-card">
      <div className="task-header">
        {bookGenre && (
          <span
            className="framework-badge"
            style={{ backgroundColor: bookGenre.color || '#6b7280' }}
          >
            {bookGenre.name}
          </span>
        )}
        {book.rating && (
          <span className="rating">
            {'⭐'.repeat(book.rating)}
          </span>
        )}
      </div>
      <h4>{book.title}</h4>
      <p className="author">by {book.author}</p>
      {book.description && <p className="description">{book.description}</p>}
      {book.isbn && <p className="isbn">ISBN: {book.isbn}</p>}
      {book.pageCount && book.currentPage && (
        <div className="progress">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${(book.currentPage / book.pageCount) * 100}%` }}
            />
          </div>
          <span className="progress-text">
            {book.currentPage} / {book.pageCount} pages
          </span>
        </div>
      )}
      {book.finishedDate && (
        <p className="due-date">
          Finished: {new Date(book.finishedDate).toLocaleDateString()}
        </p>
      )}

      <div className="book-cover-section">
        <button
          className="btn-toggle-covers"
          onClick={() => setShowCovers(!showCovers)}
        >
          {showCovers ? '📷 Hide Covers' : '📷 Show Covers'}
        </button>
        {showCovers && (
          <>
            <BookCoverUpload
              bookId={book.id}
              onUploadComplete={() => {
                // Covers will update via subscription
              }}
            />
            <BookCoverList bookId={book.id} />
          </>
        )}
      </div>

      <div className="task-actions">
        <select
          value={book.status || 'WANT_TO_READ'}
          onChange={(e) => onStatusChange(book, e.target.value)}
        >
          <option value="WANT_TO_READ">Want to Read</option>
          <option value="READING">Reading</option>
          <option value="COMPLETED">Completed</option>
          <option value="DNF">Did Not Finish</option>
        </select>
        <button onClick={() => onDelete(book.id)} className="btn-delete">
          🗑️
        </button>
      </div>
    </div>
  );
}

export default BookDashboard;
