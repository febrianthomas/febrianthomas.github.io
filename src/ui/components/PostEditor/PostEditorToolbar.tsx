"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import {
  Bold,
  Code,
  CodeXml,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Minus,
  Quote,
  Strikethrough,
  Underline,
} from "lucide-react";
import { InlineImageDialog } from "@/ui/components/InlineImageDialog/InlineImageDialog";
import { useLanguage } from "@/ui/components/LanguageProvider/LanguageProvider";

export function PostEditorToolbar({
  editor,
  disabled,
  onInsertImage,
}: {
  editor: Editor | null;
  disabled: boolean;
  onInsertImage: (file: File, alt: string, caption: string) => void;
}) {
  const { text } = useLanguage();
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current?.isActive("bold") ?? false,
      italic: current?.isActive("italic") ?? false,
      underline: current?.isActive("underline") ?? false,
      strike: current?.isActive("strike") ?? false,
      heading: current?.isActive("heading", { level: 2 }) ?? false,
      subheading: current?.isActive("heading", { level: 3 }) ?? false,
      bulletList: current?.isActive("bulletList") ?? false,
      orderedList: current?.isActive("orderedList") ?? false,
      quote: current?.isActive("blockquote") ?? false,
      code: current?.isActive("code") ?? false,
      codeBlock: current?.isActive("codeBlock") ?? false,
    }),
  });

  const controls = [
    { label: text.post.bold, icon: Bold, active: active?.bold, action: () => editor?.chain().focus().toggleBold().run() },
    { label: text.post.italic, icon: Italic, active: active?.italic, action: () => editor?.chain().focus().toggleItalic().run() },
    { label: text.post.underline, icon: Underline, active: active?.underline, action: () => editor?.chain().focus().toggleUnderline().run() },
    { label: text.post.strike, icon: Strikethrough, active: active?.strike, action: () => editor?.chain().focus().toggleStrike().run() },
    { label: text.post.heading, icon: Heading2, active: active?.heading, action: () => editor?.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: text.post.subheading, icon: Heading3, active: active?.subheading, action: () => editor?.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: text.post.bulletList, icon: List, active: active?.bulletList, action: () => editor?.chain().focus().toggleBulletList().run() },
    { label: text.post.numberedList, icon: ListOrdered, active: active?.orderedList, action: () => editor?.chain().focus().toggleOrderedList().run() },
    { label: text.post.quote, icon: Quote, active: active?.quote, action: () => editor?.chain().focus().toggleBlockquote().run() },
    { label: text.post.inlineCode, icon: Code, active: active?.code, action: () => editor?.chain().focus().toggleCode().run() },
    { label: text.post.codeBlock, icon: CodeXml, active: active?.codeBlock, action: () => editor?.chain().focus().toggleCodeBlock().run() },
    { label: text.post.divider, icon: Minus, active: undefined, action: () => editor?.chain().focus().setHorizontalRule().run() },
  ];

  return (
    <div
      role="toolbar"
      aria-label={text.post.formattingToolbar}
      className="flex flex-wrap gap-1 border-b border-zinc-200 p-2 dark:border-zinc-700"
    >
      {controls.map(({ label, icon: Icon, active: isActive, action }) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          title={label}
          aria-pressed={isActive}
          disabled={!editor || disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={action}
          className={`flex size-10 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 ${
            isActive
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-700"
          }`}
        >
          <Icon size={18} aria-hidden="true" />
        </button>
      ))}
      <InlineImageDialog disabled={!editor || disabled} onInsert={onInsertImage} />
    </div>
  );
}
