"use client";

import { useEffect, useMemo, useState } from "react";
import { guideChecklist } from "@/lib/content";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function GuideTools({ stateCode, verified }: { stateCode: string; verified: boolean }) {
  const storageKey = `hrtaxappeal.checklist.${stateCode}`;
  const [checks, setChecks] = useState<boolean[]>(() => guideChecklist.map(() => false));
  const [notes, setNotes] = useState("");
  const [noticeDate, setNoticeDate] = useState("");
  const [today, setToday] = useState<number | null>(null);

  useEffect(() => {
    setToday(Date.now());
  }, []);

  useEffect(() => {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as { checks?: boolean[]; notes?: string };
      if (parsed.checks) setChecks(parsed.checks);
      if (parsed.notes) setNotes(parsed.notes);
    } catch {
      /* ignore broken local data */
    }
  }, [storageKey]);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify({ checks, notes }));
  }, [checks, notes, storageKey]);

  const done = checks.filter(Boolean).length;
  const deadline = useMemo(() => {
    if (!verified || !noticeDate) return null;
    const start = new Date(`${noticeDate}T12:00:00`);
    if (Number.isNaN(start.getTime())) return null;
    start.setDate(start.getDate() + 45);
    return start;
  }, [noticeDate, verified]);

  function downloadIcs() {
    if (!deadline) return;
    const stamp = deadline.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const body = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//HRTaxAppeal.com//Appeal//EN\nBEGIN:VEVENT\nDTSTART:${stamp}\nSUMMARY:HRTaxAppeal.com appeal deadline\nEND:VEVENT\nEND:VCALENDAR`;
    const blob = new Blob([body], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "hrtaxappeal-deadline.ics";
    link.click();
    URL.revokeObjectURL(url);
  }

  function downloadChecklist() {
    const lines = [
      `HRTaxAppeal.com preparation checklist (${stateCode})`,
      ...guideChecklist.map((item, index) => `${checks[index] ? "[x]" : "[ ]"} ${item}`),
      "",
      notes,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hrtaxappeal-checklist-${stateCode.toLowerCase()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-border bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-xl font-semibold text-primary">Preparation checklist</h2>
          <p className="text-sm text-muted">{done}/{guideChecklist.length}</p>
        </div>
        <div className="mt-3 h-2 rounded-full bg-background">
          <div className="h-2 rounded-full bg-success" style={{ width: `${(done / guideChecklist.length) * 100}%` }} />
        </div>
        <ul className="mt-4 space-y-2">
          {guideChecklist.map((item, index) => (
            <li key={item}>
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={checks[index]}
                  onChange={(event) => {
                    const next = [...checks];
                    next[index] = event.target.checked;
                    setChecks(next);
                  }}
                />
                <span>{item}</span>
              </label>
            </li>
          ))}
        </ul>
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Notes stay in this browser"
          className="mt-4 min-h-24 w-full rounded-lg border border-border px-3 py-2 text-sm"
        />
        <div className="mt-3 flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={downloadChecklist}>Download checklist</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>Print / save as PDF</Button>
        </div>
      </section>
      <section className="rounded-2xl border border-border bg-white p-5">
        <h2 className="font-heading text-xl font-semibold text-primary">Deadline calculator</h2>
        {verified ? (
          <>
            <p className="mt-2 text-sm text-muted">Georgia working rule: 45 days from the date on the annual assessment notice. Confirm the date printed on yours.</p>
            <Input className="mt-4" type="date" value={noticeDate} onChange={(event) => setNoticeDate(event.target.value)} />
            {deadline ? (
              <div className="mt-4">
                <p className="font-heading text-2xl font-semibold text-primary">{deadline.toLocaleDateString()}</p>
                <p className="text-sm text-muted">
                  {today == null ? "Counting…" : `${Math.ceil((deadline.getTime() - today) / 86400000)} days from today`}
                </p>
                <Button type="button" className="mt-3" variant="outline" size="sm" onClick={downloadIcs}>
                  Add to calendar
                </Button>
              </div>
            ) : null}
          </>
        ) : (
          <p className="mt-2 text-sm text-muted">Rules for {stateCode} are being verified. Confirm the deadline with your county before you rely on a date.</p>
        )}
        <ol className="mt-6 space-y-2 text-sm text-muted">
          <li>1. Notice arrives</li>
          <li>2. Informal review with the assessor</li>
          <li>3. Board hearing if you still disagree</li>
          <li>4. Further appeal only when the dollars justify it</li>
        </ol>
      </section>
    </div>
  );
}
