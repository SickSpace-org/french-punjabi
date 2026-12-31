import { createClient } from "@/lib/supabase/server";
import { getAdminOneOnOne, type AdminOneOnOnePhase } from "@/lib/oneOnOne/getAdminOneOnOne";

export const revalidate = 0;

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-navy/15 bg-white px-6 py-16 text-center">
      <p className="text-sm font-medium text-navy/60">{children}</p>
    </div>
  );
}

export default async function AdminOneOnOnePage() {
  const supabase = await createClient();

  let phases: AdminOneOnOnePhase[] | null = null;
  try {
    phases = await getAdminOneOnOne(supabase);
  } catch (error) {
    console.error("[Admin] Failed to load one-on-one slots:", error);
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-navy">Personalised One-on-One</h1>
      <p className="mt-1 text-sm text-navy/60">
        View only. One-on-one is closed to new students. These are the existing slots and who is in them.
      </p>

      {!phases ? (
        <Notice>Couldn&apos;t load one-on-one slots. Refresh the page to try again.</Notice>
      ) : phases.length === 0 ? (
        <Notice>There are no one-on-one slots.</Notice>
      ) : (
        <div className="mt-8 space-y-8">
          {phases.map((phase) => (
            <section key={phase.id}>
              <h2 className="font-display text-xl font-bold text-navy">{phase.title}</h2>
              <ul className="mt-3 divide-y divide-navy/10 overflow-hidden rounded-2xl border border-navy/10 bg-white">
                {phase.slots.map((slot) => (
                  <li key={slot.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4">
                    <div className="min-w-[11rem]">
                      <p className="font-semibold text-navy">
                        {slot.label} <span className="font-normal text-navy/45">{slot.timezone}</span>
                      </p>
                      <p className="text-xs text-navy/50">{slot.teacherName ?? "No teacher"}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        slot.occupied ? "bg-emerald-50 text-emerald-700" : "bg-navy/5 text-navy/40"
                      }`}
                    >
                      {slot.occupied ? "Occupied" : "Empty"}
                    </span>
                    <div className="min-w-0 flex-1 text-sm">
                      {slot.students.map((student) => (
                        <div key={student.enrollmentId}>
                          <p className="truncate font-medium text-navy">{student.name}</p>
                          <p className="truncate text-xs text-navy/50">
                            {student.email} · {student.ref} ·{" "}
                            {student.paymentStatus === "PAID" ? "Paid" : "Payment pending"}
                            {student.studentStatus === "SUSPENDED" ? " · Student suspended" : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
