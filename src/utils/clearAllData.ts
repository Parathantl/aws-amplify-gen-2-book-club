import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

const client = generateClient<Schema>();

/**
 * Deletes all books and genres from the database
 * Use this in browser console: clearAllData()
 */
export async function clearAllData() {
  console.log('🗑️  Starting cleanup...');

  try {
    // Delete all books
    const { data: books } = await client.models.Book.list();
    console.log(`Found ${books.length} books to delete`);

    for (const book of books) {
      await client.models.Book.delete({ id: book.id });
      console.log(`Deleted book: ${book.title}`);
    }

    // Delete all genres
    const { data: genres } = await client.models.Genre.list();
    console.log(`Found ${genres.length} genres to delete`);

    for (const genre of genres) {
      await client.models.Genre.delete({ id: genre.id });
      console.log(`Deleted genre: ${genre.name}`);
    }

    console.log('✅ All data cleared successfully!');
    return { success: true, deletedBooks: books.length, deletedGenres: genres.length };
  } catch (error) {
    console.error('❌ Error clearing data:', error);
    return { success: false, error };
  }
}

// Make it available in browser console
if (typeof window !== 'undefined') {
  (window as any).clearAllData = clearAllData;
}
