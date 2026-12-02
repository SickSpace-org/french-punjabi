"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquareText, Mic, Pencil, Send, Trash2, X } from "lucide-react";
import type { AdminSelfStudySubmissionView } from "@/lib/selfStudy/getSelfStudy";
import {
  MAX_FEEDBACK_TEXT,
  SELF_STUDY_BUCKET,
  SELF_STUDY_MAX_BYTES,
  audioExtension,
  baseMimeType,
  buildFeedbackPath,
  formatDuration,
} from "@/lib/selfStudy/constants";
import { createClient } from "@/lib/supabase/client";
import { deleteFeedback, saveFeedback, type FeedbackInput } from "@/app/admin/(dashboard)/self-study/actions";
import { useToast } from "@/components/admin/ToastProvider";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import VoiceRecorder, { type Recording } from "./VoiceRecorder";
import { LocalDateTime } from "./LocalTime";

/** The teacher's feedback as students see it — shared by the admin and student pages. */
export function FeedbackView({
  text,
  audioUrl,
  durationSeconds,
  at,
  heading,
}: {
  text: string | null;
  audioUrl: string | null;
  durationSeconds: number | null;
  at: string | null;
  heading: string;
}) {
  return (
    <div className="rounded-xl border border-green-200 bg-green-50/60 px-4 py-3">
      <p className="flex flex-wrap items-center gap-x-2 text-xs font-bold uppercase tracking-wide text-green-800">
        <MessageSquareText className="h-3.5 w-3.5" strokeWidth={2} />
        {heading}
        {at ? (
          <span className="font-semibold normal-case tracking-normal text-green-800/60">
            · <LocalDateTime iso={at} />
          </span>
        ) : null}
      </p>
      {text ? <p className="mt-2 whitespace-pre-line text-sm text-navy/80">{text}</p> : null}
      {audioUrl ? (
        <div className="mt-2">
          <p className="mb-1 flex items-center gap-1 text-xs font-semibold text-navy/55">
            <Mic className="h-3 w-3" strokeWidth={2} />
            Voice note{durationSeconds != null ? ` · ${formatDuration(durationSeconds)}` : ""}
          </p>
          <audio controls preload="none" src={audioUrl} className="w-full" />
        </div>
      ) : null}
    </div>
  );
}

export default function FeedbackPanel({ submission: s }: { submission: AdminSelfStudySubmissionView }) {
  const router = useRouter();
  const { showToast } = useToast();

  const hasFeedback = Boolean(s.feedback_text || s.feedback_audio_path);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(s.feedback_text ?? "");
  const [removeExistingAudio, setRemoveExistingAudio] = useState(false);
  const [recording, setRecording] = useState<Recording | null>(null);
  const [recorderKey, setRecorderKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const keepsExistingAudio = Boolean(s.feedback_audio_path) && !removeExistingAudio && !recording;
  const canSave = !saving && (text.trim().length > 0 || recording !== null || keepsExistingAudio);

  function openEditor() {
    setText(s.feedback_text ?? "");
    setRemoveExistingAudio(false);
    setRecording(null);
    setRecorderKey((k) => k + 1);
    setEditing(true);
  }

  async function save() {
    let audio: FeedbackInput["audio"] = { action: removeExistingAudio ? "remove" : "keep" };

    setSaving(true);
    try {
      if (recording) {
        if (recording.blob.size > SELF_STUDY_MAX_BYTES) {
          showToast("That voice note is too large. Please record a shorter one.", "error");
          return;
        }
        const storagePath = buildFeedbackPath(s.student_id, `voice-feedback.${audioExtension(recording.mimeType)}`);
        const { error: uploadError } = await createClient()
          .storage.from(SELF_STUDY_BUCKET)
          .upload(storagePath, recording.blob, { contentType: baseMimeType(recording.mimeType), upsert: false });
        if (uploadError) {
          showToast("Voice note upload failed. Please try again.", "error");
          return;
        }
        audio = { action: "replace", storagePath, durationSeconds: recording.durationSeconds };
      }

      const result = await saveFeedback({ submissionId: s.id, text, audio });
      if (!result.ok) {
        showToast(result.error, "error");
        return;
      }
      showToast(hasFeedback ? "Feedback updated." : `Feedback sent to ${s.studentName}.`);
      setEditing(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setDeleting(true);
    const result = await deleteFeedback(s.id);
    setDeleting(false);
    setConfirmingDelete(false);
    if (result.ok) {
      showToast("Feedback removed.");
      router.refresh();
    } else {
      showToast(result.error, "error");
    }
  }

  if (!editing) {
    return (
      <div className="mt-4 border-t border-navy/10 pt-4">
        {hasFeedback ? (
          <>
            <FeedbackView
              heading="Your feedback"
              text={s.feedback_text}
              audioUrl={s.feedbackAudioUrl}
              durationSeconds={s.feedback_duration_seconds}
              at={s.feedback_at}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={openEditor}
                className="inline-flex items-center gap-1.5 rounded-full border border-navy/15 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-cream-dim"
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
                Edit feedback
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-navy/55 transition-colors hover:bg-red-soft hover:text-red"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
                Remove
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={openEditor}
            className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy/90"
          >
            <MessageSquareText className="h-4 w-4" strokeWidth={2} />
            Give feedback
          </button>
        )}

        <ConfirmDialog
          open={confirmingDelete}
          title="Remove your feedback?"
          description={`${s.studentName} won't see this feedback anymore. The work stays marked as checked.`}
          confirmLabel="Remove"
          danger
          pending={deleting}
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={remove}
        />
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl border border-navy/10 bg-cream-dim/40 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-navy">{hasFeedback ? "Edit feedback" : `Feedback for ${s.studentName}`}</p>
        <button
          type="button"
          onClick={() => setEditing(false)}
          disabled={saving}
          aria-label="Cancel"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-navy/45 hover:bg-white hover:text-navy disabled:opacity-60"
        >
          <X className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>

      <label className="mt-3 block text-sm font-semibold text-navy">
        Message <span className="font-normal text-navy/45">(optional if you record a voice note)</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={saving}
          rows={3}
          maxLength={MAX_FEEDBACK_TEXT}
          placeholder="e.g. Great pronunciation! Watch the liaison in « les amis »…"
          className="mt-1.5 w-full resize-y rounded-xl border border-navy/15 bg-white px-3.5 py-2.5 text-sm font-normal text-navy outline-none focus:border-red"
        />
      </label>

      <div className="mt-4">
        <p className="text-sm font-semibold text-navy">
          Voice note <span className="font-normal text-navy/45">(optional)</span>
        </p>

        {s.feedback_audio_path && !removeExistingAudio && !recording ? (
          <div className="mt-1.5 rounded-xl border border-navy/10 bg-white p-3">
            {s.feedbackAudioUrl ? <audio controls preload="none" src={s.feedbackAudioUrl} className="w-full" /> : null}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-navy/50">
                Current voice note
                {s.feedback_duration_seconds != null ? ` · ${formatDuration(s.feedback_duration_seconds)}` : ""}. Record a new
                one below to replace it.
              </p>
              <button
                type="button"
                onClick={() => setRemoveExistingAudio(true)}
                disabled={saving}
                className="text-xs font-semibold text-navy/55 hover:text-red disabled:opacity-60"
              >
                Remove voice note
              </button>
            </div>
          </div>
        ) : null}

        {s.feedback_audio_path && removeExistingAudio && !recording ? (
          <p className="mt-1.5 text-xs text-navy/55">
            The current voice note will be removed.{" "}
            <button
              type="button"
              onClick={() => setRemoveExistingAudio(false)}
              className="font-semibold text-navy underline hover:text-red"
            >
              Undo
            </button>
          </p>
        ) : null}

        <div className="mt-2">
          <VoiceRecorder key={recorderKey} disabled={saving} onChange={setRecording} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={save}
          disabled={!canSave}
          className="inline-flex items-center gap-2 rounded-full bg-red px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-dark disabled:opacity-50"
        >
          <Send className="h-4 w-4" strokeWidth={2} />
          {saving ? "Sending…" : hasFeedback ? "Save feedback" : "Send feedback"}
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          disabled={saving}
          className="rounded-full px-4 py-2.5 text-sm font-semibold text-navy/60 hover:text-navy disabled:opacity-60"
        >
          Cancel
        </button>
        <p className="text-xs text-navy/45">Sending feedback also marks this work as checked.</p>
      </div>
    </div>
  );
}
