'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, File } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

interface ContentUploadProps {
  onUpload: (url: string, fileType: string) => void;
  currentUrl?: string | null;
}

export default function ContentUpload({ onUpload, currentUrl }: ContentUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentUrl || null);
  const [fileType, setFileType] = useState<string>('');

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const ext = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${ext}`;

      const { error } = await supabase.storage
        .from('content')
        .upload(fileName, file, { cacheControl: '3600', upsert: false });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage.from('content').getPublicUrl(fileName);

      setPreview(publicUrl);
      setFileType(file.type);
      onUpload(publicUrl, file.type);
      toast.success('File uploaded!');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
      'video/*': ['.mp4', '.mov', '.avi'],
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024, // 50MB
  });

  const clearFile = () => {
    setPreview(null);
    setFileType('');
  };

  const isImage = fileType.startsWith('image/') || (preview && !fileType && preview.match(/\.(jpg|jpeg|png|gif|webp)/i));

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">Media File</label>

      {preview ? (
        <div className="relative rounded-xl overflow-hidden border border-gray-200">
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Preview" className="w-full h-48 object-cover" />
          ) : (
            <div className="h-48 bg-gray-100 flex flex-col items-center justify-center gap-2">
              <File className="w-10 h-10 text-gray-400" />
              <p className="text-sm text-gray-500">Video file uploaded</p>
            </div>
          )}
          <button
            onClick={clearFile}
            className="absolute top-2 right-2 w-7 h-7 bg-red-600 text-white rounded-full flex items-center justify-center hover:bg-red-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
          } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <input {...getInputProps()} disabled={uploading} />
          <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-700">
            {uploading ? 'Uploading...' : isDragActive ? 'Drop file here' : 'Drag & drop or click to upload'}
          </p>
          <p className="text-xs text-gray-400 mt-1">Images and videos up to 50MB</p>
        </div>
      )}
    </div>
  );
}
