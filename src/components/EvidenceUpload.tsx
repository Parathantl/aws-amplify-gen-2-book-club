import { useState, useEffect } from 'react';
import { uploadData, getUrl } from 'aws-amplify/storage';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

const client = generateClient<Schema>();

interface EvidenceUploadProps {
  taskId: string;
  onUploadComplete: () => void;
}

function EvidenceUpload({ taskId, onUploadComplete }: EvidenceUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setProgress(0);

    try {
      const fileKey = `evidence/${taskId}/${Date.now()}-${file.name}`;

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

      await client.models.Evidence.create({
        taskId,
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
        {uploading ? `Uploading... ${progress}%` : 'Attach Evidence'}
        <input
          type="file"
          onChange={handleFileUpload}
          disabled={uploading}
          style={{ display: 'none' }}
        />
      </label>
    </div>
  );
}

export function EvidenceList({ taskId }: { taskId: string }) {
  const [evidence, setEvidence] = useState<Schema['Evidence']['type'][]>([]);

  useEffect(() => {
    loadEvidence();
  }, [taskId]);

  async function loadEvidence() {
    const { data } = await client.models.Evidence.list({
      filter: { taskId: { eq: taskId } },
    });
    setEvidence(data);
  }

  async function downloadFile(fileKey: string) {
    const { url } = await getUrl({ key: fileKey });
    window.open(url.toString(), '_blank');
  }

  if (evidence.length === 0) {
    return <p className="no-evidence">No evidence uploaded yet.</p>;
  }

  return (
    <div className="evidence-list">
      {evidence.map((e) => (
        <div key={e.id} className="evidence-item">
          <span>{e.fileName}</span>
          <button onClick={() => downloadFile(e.fileKey)}>Download</button>
        </div>
      ))}
    </div>
  );
}

export default EvidenceUpload;
