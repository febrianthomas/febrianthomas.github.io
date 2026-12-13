"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { postImageUrl } from "@/lib/posts";
import type { CoverImageDropzoneProps } from "@/types/ui";

export function useCoverImageDropzone({
  pending,
  image,
  preview,
  existingImagePath,
  removeImage,
  onSelect,
  onError,
  onRemove,
  labels,
}: Pick<
  CoverImageDropzoneProps,
  | "pending"
  | "image"
  | "preview"
  | "existingImagePath"
  | "removeImage"
  | "onSelect"
  | "onError"
  | "onRemove"
  | "labels"
>) {
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function clearInput() {
    if (fileInput.current) fileInput.current.value = "";
  }

  const hasImagePreview = Boolean(
    (image && preview?.file === image) || (!image && existingImagePath && !removeImage),
  );
  const previewSrc =
    image && preview?.file === image
      ? preview.url
      : existingImagePath
        ? postImageUrl(existingImagePath)
        : "";

  function handleDragEnter(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!pending && event.dataTransfer.types.includes("Files")) setDragging(true);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
      setDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (pending) return;
    const files = event.dataTransfer.files;
    clearInput();
    if (files.length !== 1) {
      onSelect(null);
      onError(labels.imageSingle);
      return;
    }
    onSelect(files[0]);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    onSelect(event.target.files?.[0] ?? null);
  }

  function handleRemoveClick() {
    clearInput();
    onRemove();
  }

  return {
    dragging,
    fileInput,
    hasImagePreview,
    previewSrc,
    handleDragEnter,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileChange,
    handleRemoveClick,
  };
}
