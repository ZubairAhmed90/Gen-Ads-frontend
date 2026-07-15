import { useState } from "react";

type Endpoint = {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  description: string;
  credits?: string;
  request?: string;
  response?: string;
};

type Section = { title: string; endpoints: Endpoint[] };

const sections: Section[] = [
  {
    title: "Messages",
    endpoints: [
      {
        method: "POST",
        path: "/api/v1/messages/send",
        description: "Send a WhatsApp message to a contact",
        credits: "1 credit per message",
        request: `{
  "to": "+923001234567",
  "type": "text",
  "content": "Hello from GenAds Studio API!"
}`,
        response: `{
  "success": true,
  "data": { "messageId": "msg_xxx", "status": "sent" }
}`
      }
    ]
  },
  {
    title: "Contacts",
    endpoints: [
      { method: "GET", path: "/api/v1/contacts", description: "List contacts" },
      { method: "POST", path: "/api/v1/contacts", description: "Create contact" },
      { method: "GET", path: "/api/v1/contacts/:id", description: "Get contact details" },
      { method: "PATCH", path: "/api/v1/contacts/:id", description: "Update contact details" }
    ]
  },
  {
    title: "Conversations",
    endpoints: [
      { method: "GET", path: "/api/v1/conversations", description: "List conversations" },
      { method: "GET", path: "/api/v1/conversations/:id/messages", description: "List conversation messages" }
    ]
  },
  {
    title: "AI",
    endpoints: [
      { method: "POST", path: "/api/v1/ai/reply", description: "Generate AI reply", credits: "1 credit" },
      { method: "POST", path: "/api/v1/ai/caption", description: "Generate AI caption", credits: "2 credits" }
    ]
  },
  {
    title: "Webhooks",
    endpoints: [
      { method: "GET", path: "/api/v1/webhooks", description: "List webhooks" },
      { method: "POST", path: "/api/v1/webhooks", description: "Create webhook" },
      { method: "DELETE", path: "/api/v1/webhooks/:id", description: "Delete webhook" }
    ]
  },
  {
    title: "Account",
    endpoints: [
      { method: "GET", path: "/api/v1/account", description: "Get account profile" },
      { method: "GET", path: "/api/v1/account/usage", description: "Get usage and credits summary" }
    ]
  }
];

function methodClass(method: Endpoint["method"]) {
  if (method === "GET") return "bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded text-xs font-bold";
  if (method === "POST") return "bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded text-xs font-bold";
  if (method === "PATCH") return "bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded text-xs font-bold";
  return "bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded text-xs font-bold";
}

export function DocsPage() {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header mb-0">
        <h1 className="page-title gradient-text">Developer API Documentation</h1>
        <p className="chip mt-2 inline-flex font-mono text-accent-400">Base URL: http://localhost:3000/api/v1</p>
        <div className="mt-3 rounded-xl border border-brand-500/30 bg-brand-500/10 p-3 text-sm text-slate-200">
          Authentication: Bearer Token or X-API-Key header
        </div>
        <a href="/api/docs" target="_blank" rel="noreferrer" className="btn-secondary mt-3 inline-flex">
          View Live Swagger Docs
        </a>
      </div>

      {sections.map((section) => (
        <div key={section.title}>
          <h2 className="mb-3 text-lg font-semibold text-white">{section.title}</h2>
          {section.endpoints.map((endpoint, idx) => {
            const key = `${section.title}-${endpoint.path}-${idx}`;
            const isOpen = Boolean(open[key]);
            return (
              <div key={key} className="card mb-4 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={methodClass(endpoint.method)}>{endpoint.method}</span>
                  <code className="rounded-lg bg-dark-950 px-2 py-1 font-mono text-sm text-accent-400">{endpoint.path}</code>
                  {endpoint.credits ? <span className="badge-amber">{endpoint.credits}</span> : null}
                </div>
                <p className="mt-2 text-dark-500">{endpoint.description}</p>
                {(endpoint.request || endpoint.response) ? (
                  <button
                    type="button"
                    className="btn-ghost mt-3 px-0"
                    onClick={() => setOpen((prev) => ({ ...prev, [key]: !isOpen }))}
                  >
                    {isOpen ? "Hide Request / Response" : "Show Request / Response"}
                  </button>
                ) : null}
                {isOpen && endpoint.request ? (
                  <pre className="mt-3 overflow-auto rounded-xl bg-dark-950 p-4 font-mono text-sm text-green-400">{endpoint.request}</pre>
                ) : null}
                {isOpen && endpoint.response ? (
                  <pre className="mt-3 overflow-auto rounded-xl bg-dark-950 p-4 font-mono text-sm text-green-400">{endpoint.response}</pre>
                ) : null}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
