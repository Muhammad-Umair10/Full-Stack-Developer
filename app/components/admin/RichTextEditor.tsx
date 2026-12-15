"use client";

import { useEffect, useRef } from "react";
import {
  Bold,
  Heading2,
  Heading3,
  ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Underline,
} from "lucide-react";

function runCommand(command: string, value?: string) {
  document.execCommand(command, false, value);
}

function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 1_500_000) {
      reject(new Error("Image must be smaller than 1.5 MB."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.readAsDataURL(file);
  });
}

export default function RichTextEditor({
  value,
  onChange,
  onError,
}: {
  value: string;
  onChange: (html: string) => void;
  onError?: (message: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    if (ref.current.innerHTML !== value) {
      ref.current.innerHTML = value || "<p></p>";
    }
  }, [value]);

  const apply = (command: string, commandValue?: string) => {
    ref.current?.focus();
    runCommand(command, commandValue);
    if (ref.current) onChange(ref.current.innerHTML);
  };

  const addLink = () => {
    const url = window.prompt("Enter link URL");
    if (!url) return;
    apply("createLink", url);
  };

  const insertUploadedImage = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await readImageFile(file);
      ref.current?.focus();
      runCommand(
        "insertHTML",
        `<p><img src="${dataUrl}" alt="" style="max-width:100%;height:auto;border-radius:12px;margin:12px 0;" /></p>`
      );
      if (ref.current) onChange(ref.current.innerHTML);
    } catch (error) {
      onError?.(
        error instanceof Error ? error.message : "Could not upload image."
      );
    } finally {
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const buttonCls =
    "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white";

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#050508]">
      <div className="flex flex-wrap gap-1 border-b border-white/[0.06] p-2">
        <button type="button" className={buttonCls} onClick={() => apply("bold")} title="Bold">
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button type="button" className={buttonCls} onClick={() => apply("italic")} title="Italic">
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className={buttonCls}
          onClick={() => apply("underline")}
          title="Underline"
        >
          <Underline className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className={buttonCls}
          onClick={() => apply("formatBlock", "h2")}
          title="Heading 2"
        >
          <Heading2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className={buttonCls}
          onClick={() => apply("formatBlock", "h3")}
          title="Heading 3"
        >
          <Heading3 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className={buttonCls}
          onClick={() => apply("insertUnorderedList")}
          title="Bullet list"
        >
          <List className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className={buttonCls}
          onClick={() => apply("insertOrderedList")}
          title="Numbered list"
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className={buttonCls}
          onClick={() => apply("formatBlock", "blockquote")}
          title="Quote"
        >
          <Quote className="h-3.5 w-3.5" />
        </button>
        <button type="button" className={buttonCls} onClick={addLink} title="Link">
          <LinkIcon className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className={buttonCls}
          onClick={() => imageInputRef.current?.click()}
          title="Upload image"
        >
          <ImageIcon className="h-3.5 w-3.5" />
        </button>
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void insertUploadedImage(e.target.files?.[0])}
        />
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        className="min-h-[280px] px-4 py-3 text-sm leading-relaxed text-zinc-200 outline-none prose-invert [&_a]:text-sky-300 [&_blockquote]:border-l-2 [&_blockquote]:border-white/20 [&_blockquote]:pl-3 [&_blockquote]:text-zinc-400 [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-white [&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-white [&_img]:my-3 [&_img]:max-w-full [&_img]:rounded-xl [&_li]:my-1 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5"
        onInput={() => {
          if (ref.current) onChange(ref.current.innerHTML);
        }}
      />
    </div>
  );
}
