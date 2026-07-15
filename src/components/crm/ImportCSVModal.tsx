import { useMemo, useState } from "react";
import Papa from "papaparse";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { Select } from "../ui/Select";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onImported: () => void;
};

type CsvRow = Record<string, string>;
type Step = 1 | 2 | 3;

const REQUIRED_FIELDS = ["name", "phone"] as const;
const FIELD_OPTIONS = [
  { value: "skip", label: "Skip this column" },
  { value: "name", label: "Name" },
  { value: "phone", label: "Phone" },
  { value: "email", label: "Email" },
  { value: "tags", label: "Tags" },
  { value: "notes", label: "Notes" }
];

export function ImportCSVModal({ isOpen, onClose, onImported }: Props) {
  const [step, setStep] = useState<Step>(1);
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<CsvRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const [progress, setProgress] = useState(0);
  const [importResult, setImportResult] = useState<{ imported: number; skipped: number; errors: string[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const suspicious = useMemo(() => {
    const inspect = rows.slice(0, 5).map((row) => Object.values(row).join(" ").toLowerCase()).join(" ");
    return /<script|select\s+\*|drop\s+table|insert\s+into|javascript:/i.test(inspect);
  }, [rows]);

  const mappedColumns = useMemo(() => {
    const vals = Object.values(mappings);
    return REQUIRED_FIELDS.every((f) => vals.includes(f));
  }, [mappings]);

  const handleFile = async (selected: File) => {
    setError(null);
    setImportResult(null);
    if (!selected.name.toLowerCase().endsWith(".csv")) {
      setError("Only .csv files are accepted.");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError("File size must be under 5MB.");
      return;
    }
    const text = await selected.text();
    Papa.parse<CsvRow>(text, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const parsedHeaders = (result.meta.fields ?? []).map((h) => h.trim());
        const auto: Record<string, string> = {};
        for (const h of parsedHeaders) {
          const key = h.toLowerCase();
          if (key.includes("name")) auto[h] = "name";
          else if (key.includes("phone") || key.includes("mobile")) auto[h] = "phone";
          else if (key.includes("email")) auto[h] = "email";
          else if (key.includes("tag")) auto[h] = "tags";
          else if (key.includes("note")) auto[h] = "notes";
          else auto[h] = "skip";
        }
        setHeaders(parsedHeaders);
        setRows(result.data.slice(0, 1000));
        setMappings(auto);
        setFile(selected);
        if (!parsedHeaders.some((h) => h.toLowerCase().includes("name")) || !parsedHeaders.some((h) => h.toLowerCase().includes("phone") || h.toLowerCase().includes("mobile"))) {
          setError("Missing required columns: name and phone.");
        } else {
          setStep(2);
        }
      }
    });
  };

  const importContacts = async () => {
    if (!file) return;
    try {
      setStep(3);
      setProgress(20);
      const form = new FormData();
      form.append("file", file);
      setProgress(60);
      const { data } = await api.post<{ imported: number; skipped: number; errors: string[] }>("/crm/contacts/import", form, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setImportResult(data);
      setProgress(100);
      toast.success(`Imported ${data.imported} contacts`);
      onImported();
    } catch {
      toast.error("Import failed");
      setImportResult({ imported: 0, skipped: 0, errors: ["Import failed"] });
    }
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-4xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Import Contacts CSV</h2>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>

        {step === 1 ? (
          <div>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-500/30 p-10 text-center hover:bg-brand-500/5">
              <p className="text-4xl">📄</p>
              <p className="mt-3 font-semibold text-slate-100">Drag & drop your CSV file here</p>
              <p className="mt-1 text-sm text-dark-500">or click to browse</p>
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const selected = e.target.files?.[0];
                  if (selected) void handleFile(selected);
                }}
              />
            </label>
            {error ? <p className="mt-3 text-sm text-red-400">✗ {error}</p> : null}
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-dark-700 bg-dark-900 p-3 text-sm">
              <p className={suspicious ? "text-amber-400" : "text-emerald-400"}>
                {suspicious ? "⚠ Suspicious content detected, verify before importing." : "✓ File looks valid"}
              </p>
              <p className="mt-1 text-dark-500">{rows.length} contacts will be imported (max 1000 rows).</p>
            </div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {headers.map((header) => (
                <div key={header} className="card p-3">
                  <p className="text-xs text-dark-500">{header}</p>
                  <Select
                    value={mappings[header] ?? "skip"}
                    onChange={(value) => setMappings((prev) => ({ ...prev, [header]: value }))}
                    options={FIELD_OPTIONS}
                  />
                </div>
              ))}
            </div>
            <div className="table-wrapper">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="table-header">
                    {headers.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 3).map((row, idx) => (
                    <tr key={idx} className="table-row">
                      {headers.map((h) => (
                        <td key={h}>{row[h]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setStep(1)}>
                Back
              </button>
              <button type="button" className="btn-primary" disabled={!mappedColumns} onClick={() => void importContacts()}>
                Import Contacts
              </button>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <div className="h-3 overflow-hidden rounded-full bg-dark-700">
              <div className="h-full bg-gradient-brand" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-sm text-dark-500">Importing... {progress}%</p>
            {importResult ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                <p className="font-semibold text-emerald-300">Successfully imported {importResult.imported} contacts!</p>
                <p className="mt-1 text-sm text-dark-500">
                  {importResult.skipped} duplicates skipped, {importResult.errors.length} rows had errors.
                </p>
                <button type="button" className="btn-primary mt-3" onClick={onClose}>
                  Close & Refresh
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

