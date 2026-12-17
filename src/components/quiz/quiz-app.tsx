"use client";

import { useRef, useState } from "react";
import { ErrorScreen } from "@/components/quiz/error-screen";
import { HomeScreen } from "@/components/quiz/home-screen";
import type { InputCardProps, InputTab } from "@/components/quiz/input-card";
import { LoadingScreen } from "@/components/quiz/loading-screen";
import { QuizScreen } from "@/components/quiz/quiz-screen";
import { ResultsScreen } from "@/components/quiz/results-screen";
import { SiteFooter } from "@/components/site-footer";
import {
  MAX_FILES,
  MAX_NOTES,
  MAX_TOTAL_BYTES,
  checkFileBasics,
  formatBytes,
  type Quiz,
} from "@/lib/quiz";

type Stage = "home" | "loading" | "quiz" | "results" | "error";

const GENERIC_ERROR = "Something went wrong. Please try again.";

export function QuizApp() {
  const [stage, setStage] = useState<Stage>("home");
  const [tab, setTab] = useState<InputTab>("upload");
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState("");
  const [fileError, setFileError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  function resetAll() {
    abortRef.current?.abort();
    requestIdRef.current += 1;
    setStage("home");
    setTab("upload");
    setFiles([]);
    setNotes("");
    setFileError(null);
    setFormError(null);
    setErrorMessage("");
    setQuiz(null);
    setAnswers([]);
  }

  function leaveQuiz() {
    abortRef.current?.abort();
    requestIdRef.current += 1;
    setStage("home");
    setFileError(null);
    setFormError(null);
    setErrorMessage("");
    setQuiz(null);
    setAnswers([]);
  }

  function handleAddFiles(incoming: File[]) {
    setFileError(null);
    setFormError(null);

    const next = [...files];
    let total = next.reduce((sum, file) => sum + file.size, 0);
    const problems: string[] = [];

    for (const file of incoming) {
      if (next.length >= MAX_FILES) {
        problems.push(`You can add up to ${MAX_FILES} files. Extra files were skipped.`);
        break;
      }
      const duplicate = next.some(
        (item) =>
          item.name === file.name &&
          item.size === file.size &&
          item.lastModified === file.lastModified,
      );
      if (duplicate) continue;

      const check = checkFileBasics(file);
      if (!check.ok) {
        problems.push(check.message);
        continue;
      }
      if (total + file.size > MAX_TOTAL_BYTES) {
        problems.push(
          `"${file.name}" (${formatBytes(file.size)}) would go over the 15 MB total limit. It was skipped.`,
        );
        continue;
      }

      next.push(file);
      total += file.size;
    }

    setFiles(next);
    if (problems.length > 0) setFileError([...new Set(problems)].join(" "));
  }

  function handleRemoveFile(index: number) {
    setFiles((current) => current.filter((_, i) => i !== index));
    setFileError(null);
  }

  function handleNotesChange(value: string) {
    setNotes(value);
    if (value.trim()) setFormError(null);
  }

  function handleTabChange(next: InputTab) {
    setTab(next);
    setFormError(null);
  }

  async function submit() {
    const trimmedNotes = notes.trim();

    if (!trimmedNotes && files.length === 0) {
      setFormError("Add a PDF or photo, or paste some notes first.");
      return;
    }
    if (trimmedNotes.length > MAX_NOTES) {
      setFormError("Your pasted notes are over the 8,000 character limit. Trim them a little.");
      return;
    }

    setFileError(null);
    setFormError(null);
    setErrorMessage("");

    const form = new FormData();
    if (trimmedNotes) form.append("notes", trimmedNotes);
    for (const file of files) form.append("files", file, file.name);

    const requestId = ++requestIdRef.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStage("loading");

    try {
      const response = await fetch("/api/quiz", {
        method: "POST",
        body: form,
        signal: controller.signal,
      });

      let data: unknown = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (requestId !== requestIdRef.current) return;

      if (!response.ok) {
        const message =
          data &&
          typeof data === "object" &&
          "error" in data &&
          typeof (data as { error: unknown }).error === "string"
            ? (data as { error: string }).error
            : GENERIC_ERROR;
        setErrorMessage(message);
        setStage("error");
        return;
      }

      const candidate = data as Quiz | null;
      if (
        !candidate ||
        typeof candidate.summary !== "string" ||
        !Array.isArray(candidate.questions) ||
        candidate.questions.length !== 5
      ) {
        setErrorMessage("The quiz came back in a shape the page did not expect. Please try again.");
        setStage("error");
        return;
      }

      setQuiz(candidate);
      setAnswers(Array(5).fill(-1));
      setStage("quiz");
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      if (err instanceof DOMException && err.name === "AbortError") return;
      setErrorMessage(
        "Could not reach the server. Check your internet connection and try again.",
      );
      setStage("error");
    }
  }

  function handleFinish(collected: number[]) {
    setAnswers(collected);
    setStage("results");
  }

  const inputProps: InputCardProps = {
    tab,
    onTabChange: handleTabChange,
    files,
    notes,
    onNotesChange: handleNotesChange,
    onAddFiles: handleAddFiles,
    onRemoveFile: handleRemoveFile,
    fileError,
    formError,
    onSubmit: submit,
  };

  return (
    <>
      {stage === "home" && <HomeScreen {...inputProps} />}

      {stage === "loading" && <LoadingScreen onCancel={leaveQuiz} />}

      {stage === "quiz" && quiz && (
        <QuizScreen quiz={quiz} onFinish={handleFinish} onQuit={leaveQuiz} />
      )}

      {stage === "results" && quiz && (
        <ResultsScreen
          quiz={quiz}
          answers={answers}
          onTryAgain={() => setStage("quiz")}
          onNewNotes={resetAll}
        />
      )}

      {stage === "error" && (
        <ErrorScreen
          message={errorMessage || GENERIC_ERROR}
          onBack={() => setStage("home")}
          onRetry={submit}
        />
      )}

      <SiteFooter />
    </>
  );
}
