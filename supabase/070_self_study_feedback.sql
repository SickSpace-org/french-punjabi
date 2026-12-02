-- French Punjabi — Self Study: teacher feedback on student work.
-- Run this once in the Supabase SQL Editor, after 065_self_study.sql.
--
-- An admin can reply to any submission with a text message, a voice note,
-- or both. The feedback lives on the submission row, so it disappears with
-- the submission (7 days after the student uploaded it). Voice notes go in
-- the same private `self-study` bucket:
--   feedback/{student_id}/{timestamp}-{file}   (uploaded by an admin)
-- The existing admin storage policy already covers this folder, and the
-- cleanup job removes the files once they're 7 days old.

alter table public.self_study_submissions
  add column if not exists feedback_text              text,
  add column if not exists feedback_audio_path        text unique,
  add column if not exists feedback_duration_seconds  integer,
  add column if not exists feedback_at                timestamptz;

-- Students still can't write feedback (or mark work reviewed) on their own
-- rows: they can only insert, and only with every teacher field empty.
drop policy if exists "self_study_submissions_student_insert" on public.self_study_submissions;
create policy "self_study_submissions_student_insert" on public.self_study_submissions
  for insert with check (
    student_id = public.current_student_id()
    and reviewed_at is null
    and feedback_text is null
    and feedback_audio_path is null
    and feedback_duration_seconds is null
    and feedback_at is null
    and storage_path like 'submissions/' || public.current_student_id()::text || '/%'
  );
