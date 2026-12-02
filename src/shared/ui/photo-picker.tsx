'use client';

import { ImagePlus, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';

/** Upload limits (ARCHITECTURE.md D9). The server checks them again. */
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export interface Photo {
  url: string;
  name: string;
  /** A photo saved earlier. */
  id?: string;
  /** A photo chosen now, not sent yet. */
  file?: File;
}

interface PhotoPickerProps {
  label: string;
  maxFiles: number;
  /** Photos saved earlier, when editing. */
  initial?: Photo[];
  /** Told the whole choice after every change. The form sends the photos when it is sent. */
  onChange?: (photos: Photo[]) => void;
}

/** Chooses photos and shows them. The form that holds it uploads them. */
export function PhotoPicker({ label, maxFiles, initial = [], onChange }: PhotoPickerProps) {
  const [photos, setPhotos] = useState<Photo[]>(initial);
  const [errors, setErrors] = useState<string[]>([]);
  const urls = useRef(new Set<string>());
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const full = photos.length >= maxFiles;

  // Free the in-memory pictures when the form goes away.
  useEffect(() => {
    const held = urls.current;
    return () => {
      held.forEach((url) => URL.revokeObjectURL(url));
      held.clear();
    };
  }, []);

  const add = (files: File[]) => {
    const problems: string[] = [];
    const accepted: Photo[] = [];
    for (const file of files) {
      if (!TYPES.includes(file.type)) problems.push(`${file.name}: use a JPG, PNG or WebP image.`);
      else if (file.size > MAX_BYTES) problems.push(`${file.name}: the file is larger than 5 MB.`);
      else if (photos.length + accepted.length >= maxFiles) problems.push(`${file.name}: only ${maxFiles} photos fit.`);
      else {
        const url = URL.createObjectURL(file);
        urls.current.add(url);
        accepted.push({ url, name: file.name, file });
      }
    }
    const next = [...photos, ...accepted];
    setPhotos(next);
    onChange?.(next);
    setErrors(problems);
  };

  const remove = (photo: Photo) => {
    URL.revokeObjectURL(photo.url);
    urls.current.delete(photo.url);
    const next = photos.filter((other) => other.url !== photo.url);
    setPhotos(next);
    onChange?.(next);
    setErrors([]);
    inputRef.current?.focus();
  };

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">
        {label} <span className="font-normal text-text-muted">(optional)</span>
      </p>
      <p id={hintId} className="mb-3 text-sm text-text-muted">
        Up to {maxFiles} photos. JPG, PNG or WebP, 5 MB each.
      </p>
      {photos.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-3">
          {photos.map((photo) => (
            <li key={photo.url} className="relative">
              <Image
                src={photo.url}
                alt={photo.name}
                width={112}
                height={112}
                sizes="7rem"
                loading="eager"
                // A photo that exists only in the browser cannot go through the image optimiser.
                unoptimized={photo.url.startsWith('blob:') || Boolean(photo.id)}
                className="size-28 rounded-2xl border border-border object-cover"
              />
              <button
                type="button"
                aria-label={`Remove ${photo.name}`}
                onClick={() => remove(photo)}
                className="absolute right-1 top-1 flex size-11 items-center justify-center rounded-full bg-surface/95 text-danger shadow"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <label
        className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-brand px-6 text-sm font-semibold text-brand has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-focus-ring ${
          full ? 'opacity-50' : 'hover:bg-surface-muted'
        }`}
      >
        <ImagePlus aria-hidden="true" className="size-4" />
        {full ? 'Photo limit reached' : 'Add photos'}
        {/* `aria-disabled` keeps the input focusable when the limit is reached. */}
        <input
          ref={inputRef}
          type="file"
          accept={TYPES.join(',')}
          multiple
          aria-describedby={hintId}
          aria-disabled={full}
          onClick={(event) => full && event.preventDefault()}
          onChange={(event) => {
            add([...(event.target.files ?? [])]);
            event.target.value = '';
          }}
          className="sr-only"
        />
      </label>
      <div role="alert" className="text-sm font-medium text-danger">
        {errors.map((error) => (
          <p key={error} className="mt-2 break-words">
            {error}
          </p>
        ))}
      </div>
    </div>
  );
}
