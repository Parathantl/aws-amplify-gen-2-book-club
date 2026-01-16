import { useState, useEffect } from 'react';
import { uploadData, getUrl } from 'aws-amplify/storage';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

const client = generateClient<Schema>();

interface BookCoverUploadProps {
  bookId: string;
  onUploadComplete: () => void;
}

function BookCoverUpload({ bookId, onUploadComplete }: BookCoverUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setProgress(0);

    try {
      // Generate unique key for the file
      const fileKey = `book-covers/${bookId}/${Date.now()}-${file.name}`;

      // Upload to S3
      await uploadData({
        key: fileKey,
        data: file,
        options: {
          contentType: file.type,
          onProgress: ({ transferredBytes, totalBytes }) => {
            if (totalBytes) {
              setProgress(Math.round((transferredBytes / totalBytes) * 100));
            }
          },
        },
      }).result;

      // Create book cover record in database
      await client.models.BookCover.create({
        bookId,
        fileName: file.name,
        fileKey,
        fileType: file.type,
        uploadedAt: new Date().toISOString(),
      });

      onUploadComplete();
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload file');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }

  return (
    <div className="evidence-upload">
      <label className="upload-btn">
        {uploading ? `Uploading... ${progress}%` : '📷 Upload Cover'}
        <input
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          disabled={uploading}
          style={{ display: 'none' }}
        />
      </label>
    </div>
  );
}

// Component to display uploaded book covers
export function BookCoverList({ bookId }: { bookId: string }) {
  const [covers, setCovers] = useState<Schema['BookCover']['type'][]>([]);

  useEffect(() => {
    loadCovers();
  }, [bookId]);

  async function loadCovers() {
    const { data } = await client.models.BookCover.list({
      filter: { bookId: { eq: bookId } },
    });
    setCovers(data);
  }

  async function viewCover(fileKey: string) {
    const { url } = await getUrl({ key: fileKey });
    window.open(url.toString(), '_blank');
  }

  return (
    <div className="evidence-list">
      {covers.map((cover) => (
        <div key={cover.id} className="evidence-item">
          <span>📷 {cover.fileName}</span>
          <button onClick={() => viewCover(cover.fileKey)}>
            View
          </button>
        </div>
      ))}
    </div>
  );
}

export default BookCoverUpload;
