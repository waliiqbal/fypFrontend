"use client";

import { useState } from "react";
import { api } from "@/shared/api";
import { ageFrom, fmtDate } from "@/shared/format";
import { Avatar, Card, DataTable, EmptyState, ErrorBox, LinkButton, Loading, PageHeader, SearchBox } from "@/shared/ui";
import { useApi } from "@/shared/use-api";

type Row = { patient: { id: number; name: string; gender?: string | null; dateOfBirth?: string | null; profileImage?: string | null }; visits: number; lastVisit: string };

export default function DoctorPatients() {
  const [q, setQ] = useState("");
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7)); // "" = all time
  const { data, error, loading } = useApi(() => api.get<Row[]>("/api/doctors/me/patients", { search: q, month }), [q, month]);
  return (
    <div>
      <PageHeader eyebrow="Patient records" title="My Patients" description="Patients you consulted in the selected month. The same patient appears in every month they visited. Open a record to see their full history." actions={
        <div className="flex flex-wrap items-center gap-2">
          <input type="month" aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)} className="h-11 rounded-[13px] border border-[#e3eeec] bg-white px-3.5 text-sm outline-none" />
          {month && <button type="button" onClick={() => setMonth("")} className="h-11 rounded-[13px] border border-[#e3eeec] bg-white px-3.5 text-sm font-semibold">All time</button>}
          <SearchBox value={q} onChange={setQ} placeholder="Search patient" />
        </div>
      } />
      {error && <ErrorBox message={error} />}
      <Card className="p-0 sm:p-0">
        {loading ? <Loading /> : (
          <DataTable rows={data ?? []} rowKey={(r) => r.patient.id} empty={<EmptyState icon="users" title="No patients yet" />} columns={[
            { header: "Patient", cell: (r) => <div className="flex items-center gap-3"><Avatar name={r.patient.name} src={r.patient.profileImage} size={38} /><span className="font-semibold">{r.patient.name}</span></div> },
            { header: "Age / gender", cell: (r) => [ageFrom(r.patient.dateOfBirth) != null && `${ageFrom(r.patient.dateOfBirth)} yrs`, r.patient.gender].filter(Boolean).join(" · ") || "—" },
            { header: "Visits", cell: (r) => r.visits },
            { header: "Last visit", cell: (r) => fmtDate(r.lastVisit) },
            { header: "", className: "text-right", cell: (r) => <LinkButton href={`/doctor/patients/${r.patient.id}`} variant="secondary" className="h-9">Open record</LinkButton> },
          ]} />
        )}
      </Card>
    </div>
  );
}
