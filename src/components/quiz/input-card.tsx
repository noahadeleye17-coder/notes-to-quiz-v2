"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  FileText,
  Image as ImageIcon,
  Info,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { MAX_FILES, MAX_NOTES, MAX_TOTAL_BYTES, formatBytes } from "@/lib/quiz";
import { cn } from "@/lib/utils";

export type InputTab = "upload" | "paste";

export type InputCardProps = {
  tab: InputTab;
  onTabChange: (tab: InputTab) => void;
  files: File[];
  notes: string;
  onNotesChange: (value: string) => void;
  onAddFiles: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
  fileError: string | null;
  formError: string | null;
  onSubmit: () => void;
};

function isImageFile(file: File) {
  return file.type.startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(file.name);
}

export function InputCard({
  tab,
  onTabChange,
  files,
  notes,
  onNotesChange,
  onAddFiles,
  onRemoveFile,
  fileError,
  formError,
  onSubmit,
}: InputCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);

  function handlePicked(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? []);
    if (picked.length > 0) onAddFiles(picked);
    // Clearing the input lets someone pick the same file again after removing it.
    event.target.value = "";
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    const dropped = Array.from(event.dataTransfer.files ?? []);
    if (dropped.length > 0) onAddFiles(dropped);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="rounded-[28px] bg-white p-5 text-[#16171a] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.65)] ring-1 ring-black/10 sm:p-6"
    >
      <Tabs value={tab} onValueChange={(value) => onTabChange(value as InputTab)} className="gap-0">
        <div className="flex items-center justify-between gap-3">
          <TabsList className="h-11 w-full rounded-full bg-[#f1f1f3] p-1 sm:w-[260px]">
            <TabsTrigger
              value="upload"
              className="h-9 rounded-full px-4 text-sm font-medium text-[#5e6168] data-[state=active]:bg-white data-[state=active]:text-[#16171a] data-[state=active]:shadow-sm"
            >
              Upload files
            </TabsTrigger>
            <TabsTrigger
              value="paste"
              className="h-9 rounded-full px-4 text-sm font-medium text-[#5e6168] data-[state=active]:bg-white data-[state=active]:text-[#16171a] data-[state=active]:shadow-sm"
            >
              Paste text
            </TabsTrigger>
          </TabsList>
          <span className="hidden items-center gap-1.5 text-xs text-[#7b7e85] sm:inline-flex">
            <Sparkles size={13} aria-hidden="true" />
            Free, no account
          </span>
        </div>

        <TabsContent value="upload" className="mt-4">
          <div
            onDragEnter={(event) => {
              if (event.dataTransfer.types.includes("Files")) setDragActive(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              if (event.dataTransfer.types.includes("Files")) setDragActive(true);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setDragActive(false);
              }
            }}
            onDrop={handleDrop}
            className={cn(
              "rounded-[22px] border border-dashed p-5 text-center transition-colors sm:p-6",
              dragActive
                ? "border-[#111214] bg-[#111214]/[0.04]"
                : "border-black/15 bg-[#fafafa] hover:border-black/25",
            )}
          >
            <div className="flex flex-col items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-[#16171a] shadow-sm ring-1 ring-black/5">
                <UploadCloud size={22} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[15px] font-semibold tracking-tight">
                  {dragActive ? "Drop your notes here" : "Drag and drop your notes here"}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#6b6e76]">
                  PDF, JPG, PNG, or WEBP · up to {MAX_FILES} files · 10 MB each, 15 MB total
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button
                  type="button"
                  size="lg"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-10 rounded-full bg-[#111214] px-5 text-sm text-white hover:bg-black/80 active:scale-[0.98]"
                >
                  Choose files
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={() => cameraInputRef.current?.click()}
                  className="h-10 rounded-full border-black/10 bg-white px-5 text-sm text-[#16171a] hover:bg-[#f4f4f5] active:scale-[0.98] sm:hidden"
                >
                  <Camera size={16} aria-hidden="true" />
                  Take a photo
                </Button>
              </div>

              <p className="text-[11px] leading-relaxed text-[#7b7e85]">
                Word documents are not supported. Export them to PDF first.
              </p>
            </div>

            <input
              ref={fileInputRef}
              id="notes-files"
              type="file"
              multiple
              accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp"
              onChange={handlePicked}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
            />
            <input
              ref={cameraInputRef}
              id="notes-camera"
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePicked}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
            />
          </div>
        </TabsContent>

        <TabsContent value="paste" className="mt-4">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="notes-text" className="text-sm font-medium">
              Paste your lecture notes
            </label>
            <span
              id="notes-count"
              className={cn(
                "text-xs tabular-nums",
                notes.length >= MAX_NOTES ? "font-semibold text-amber-700" : "text-[#7b7e85]",
              )}
            >
              {notes.length.toLocaleString()} / {MAX_NOTES.toLocaleString()}
            </span>
          </div>
          <Textarea
            id="notes-text"
            value={notes}
            onChange={(event) => onNotesChange(event.target.value)}
            maxLength={MAX_NOTES}
            rows={8}
            aria-describedby="notes-help notes-count"
            placeholder="Paste notes from a lecture, slide, or textbook. The more complete they are, the better the questions."
            className="mt-2 min-h-[190px] resize-y rounded-2xl border-black/10 bg-[#fafafa] p-4 text-[15px] leading-relaxed text-[#16171a] placeholder:text-[#8a8d94] focus-visible:border-black/30 focus-visible:ring-[3px] focus-visible:ring-[#111214]/15 md:text-[15px]"
          />
          <p id="notes-help" className="mt-2 text-xs leading-relaxed text-[#6b6e76]">
            Up to 8,000 characters. You can also add files in the Upload tab. Everything gets read
            together.
          </p>
        </TabsContent>
      </Tabs>

      {files.length > 0 && (
        <div className="mt-4">
          <div className="flex items-center justify-between gap-3 text-xs text-[#6b6e76]">
            <span>
              {files.length} of {MAX_FILES} files
            </span>
            <span className="tabular-nums">
              {formatBytes(totalBytes)} of {formatBytes(MAX_TOTAL_BYTES)}
            </span>
          </div>
          <ul className="mt-2 space-y-2" aria-label="Added files">
            {files.map((file, index) => (
              <li
                key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
                className="flex items-center gap-3 rounded-2xl border border-black/5 bg-[#fafafa] px-3 py-2.5"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#16171a] shadow-sm ring-1 ring-black/5">
                  {isImageFile(file) ? (
                    <ImageIcon size={16} aria-hidden="true" />
                  ) : (
                    <FileText size={16} aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-[#16171a]">
                    {file.name}
                  </span>
                  <span className="block text-xs text-[#7b7e85]">{formatBytes(file.size)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveFile(index)}
                  aria-label={`Remove ${file.name}`}
                  className="flex size-8 cursor-pointer items-center justify-center rounded-full text-[#6b6e76] transition-colors hover:bg-black/5 hover:text-[#16171a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111214]/30"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {fileError && (
        <Alert
          variant="destructive"
          className="mt-4 rounded-2xl border-red-200 bg-red-50 text-red-900 sm:grid-cols-[calc(var(--spacing)*4)_1fr]"
        >
          <AlertCircle aria-hidden="true" />
          <AlertTitle>We couldn&apos;t add that file</AlertTitle>
          <AlertDescription className="text-red-800/90">{fileError}</AlertDescription>
        </Alert>
      )}

      {formError && (
        <Alert className="mt-4 rounded-2xl border-amber-200 bg-amber-50 text-amber-950 sm:grid-cols-[calc(var(--spacing)*4)_1fr]">
          <Info aria-hidden="true" />
          <AlertTitle>One more thing</AlertTitle>
          <AlertDescription className="text-amber-900/90">{formError}</AlertDescription>
        </Alert>
      )}

      <div className="mt-5 flex flex-col gap-3 border-t border-black/5 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="order-2 text-xs leading-relaxed text-[#7b7e85] sm:order-1">
          Nothing is saved. Files and text are processed in memory and thrown away.
        </p>
        <Button
          type="submit"
          size="lg"
          className="order-1 h-12 w-full rounded-full bg-[#111214] px-6 text-[15px] font-medium text-white hover:bg-black/85 active:scale-[0.98] sm:order-2 sm:w-auto"
        >
          <Sparkles size={16} aria-hidden="true" />
          Make my quiz
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}
