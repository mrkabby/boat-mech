"use client";

import { useEffect, useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { Button } from './button';
import { cn } from '../../lib/utils';
import Image from 'next/image';

interface CloudinaryUploadProps {
  value?: string;
  onPendingFileChange?: (file: File | null) => void;
  onRemove?: () => void;
  disabled?: boolean;
  className?: string;
}

export function CloudinaryUpload({
  value,
  onPendingFileChange,
  onRemove,
  disabled,
  className
}: CloudinaryUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [localPreview, setLocalPreview] = useState<string>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (localPreview) URL.revokeObjectURL(localPreview);
  }, [localPreview]);

  const stageFile = (file: File) => {
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalPreview(URL.createObjectURL(file));
    onPendingFileChange?.(file);
  };

  const handleRemove = () => {
    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalPreview(undefined);
    onPendingFileChange?.(null);
    onRemove?.();
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      stageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      stageFile(e.target.files[0]);
    }
  };

  if (value || localPreview) {
    return (
      <div className={cn("relative group", className)}>
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border-2 border-dashed border-gray-300">
          <Image
            src={localPreview || value || '/product-fallback.svg'}
            alt="Uploaded image"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 group-hover:bg-gray-900 group-hover:bg-opacity-10 transition-all duration-200">
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 transition-all duration-200"
              onClick={handleRemove}
              disabled={disabled}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        {localPreview && <p className="mt-2 text-xs text-muted-foreground">Image staged locally. It will upload when you save.</p>}
        <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-brand hover:underline">
          <Upload className="h-4 w-4" /> Choose another image
          <input type="file" className="hidden" accept="image/*" onChange={handleFileSelect} disabled={disabled} />
        </label>
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          "relative cursor-pointer rounded-lg border-2 border-dashed border-gray-300 p-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
          dragActive && "border-blue-400 bg-blue-50",
          disabled && "cursor-not-allowed opacity-50"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/*"
          onChange={handleFileSelect}
          disabled={disabled}
        />

        <div className="flex flex-col items-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
            {dragActive ? <Upload className="h-6 w-6 text-blue-500" /> : <ImageIcon className="h-6 w-6 text-gray-400" />}
          </div>
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-900">{dragActive ? 'Drop the image here' : 'Select an image'}</p>
            <p className="mt-1 text-xs text-gray-500">PNG, JPG, GIF up to 5MB · saved only when you submit</p>
          </div>
        </div>
      </div>
    </div>
  );
}
