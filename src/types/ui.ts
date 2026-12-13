import type { ReactNode } from "react";
import type { PostImagePreview } from "@/types/post";

export type ConfirmDialogProps = {
  trigger: ReactNode;
  title: string;
  description: string;
  cancelLabel: string;
  confirmLabel: string;
  pendingLabel: string;
  errorMessage: string | ((error: unknown) => string);
  onConfirm: () => Promise<void>;
};

export type CoverImageLabels = {
  imageLabel: string;
  chooseImage: string;
  dropImage: string;
  imagePreview: string;
  removeImage: string;
  imageHelp: string;
  imageSingle: string;
};

export type CoverImageDropzoneProps = {
  pending: boolean;
  image: File | null;
  preview: PostImagePreview | null;
  existingImagePath: string | null | undefined;
  removeImage: boolean;
  imageError: string;
  onSelect: (file: File | null) => void;
  onError: (message: string) => void;
  onRemove: () => void;
  labels: CoverImageLabels;
};
