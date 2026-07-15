import { useCallback, useMemo, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node
} from "reactflow";
import "reactflow/dist/style.css";

type FlowPayload = {
  nodes: Array<{ id: string; type: string; data: Record<string, unknown> }>;
  edges: Array<{ id: string; source: string; target: string; condition?: string }>;
};

type Props = {
  initialValue?: FlowPayload;
  onClose: () => void;
  onSave: (value: FlowPayload) => Promise<void> | void;
};

const baseNodes: Node[] = [
  {
    id: "trigger-1",
    type: "input",
    data: { label: "Trigger" },
    position: { x: 80, y: 80 }
  },
  {
    id: "end-1",
    data: { label: "End" },
    position: { x: 520, y: 80 }
  }
];

export function FlowBuilder({ initialValue, onClose, onSave }: Props) {
  const initialNodes = useMemo(() => {
    if (!initialValue?.nodes?.length) return baseNodes;
    return initialValue.nodes.map((n, idx) => ({
      id: n.id,
      data: { label: String(n.data?.label ?? n.type), ...n.data },
      position: { x: 80 + idx * 180, y: 100 + (idx % 2) * 120 }
    })) as Node[];
  }, [initialValue]);
  const initialEdges = useMemo<Edge[]>(
    () =>
      initialValue?.edges?.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.condition
      })) ?? [],
    [initialValue]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;
  const onConnect = useCallback(
    (connection: Edge | Connection) => setEdges((eds) => addEdge(connection, eds)),
    [setEdges]
  );

  function addNode(kind: string) {
    const id = `${kind}-${Date.now()}`;
    setNodes((prev) => [
      ...prev,
      {
        id,
        data: { label: kind, type: kind },
        position: { x: 180 + prev.length * 40, y: 220 + (prev.length % 3) * 90 }
      }
    ]);
  }

  return (
    <div className="fixed inset-0 z-50 bg-dark-950/90 p-4 backdrop-blur-sm">
      <div className="grid h-full grid-cols-1 gap-3 lg:grid-cols-[260px_1fr_300px]">
        <div className="card p-3">
          <h3 className="mb-1 text-sm font-semibold text-white">Node Library</h3>
          <p className="mb-3 text-xs text-dark-500">Add building blocks to your automation flow.</p>
          <div className="space-y-2">
            {["message", "condition", "action", "end"].map((kind) => (
              <button
                key={kind}
                type="button"
                className="w-full rounded-xl border border-dark-700 bg-dark-900 px-3 py-2 text-left text-sm capitalize text-slate-200 transition hover:border-brand-500/40 hover:bg-dark-800"
                onClick={() => addNode(kind)}
              >
                Add {kind}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn-secondary mt-6 w-full"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <div className="card overflow-hidden">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => setSelectedNodeId(node.id)}
            fitView
          >
            <MiniMap style={{ background: "#0f172a" }} />
            <Controls />
            <Background color="#334155" gap={16} />
          </ReactFlow>
        </div>

        <div className="card p-3">
          <h3 className="text-sm font-semibold text-white">Node Editor</h3>
          <p className="mt-1 text-xs text-dark-500">Select any node from canvas to edit label/message.</p>
          {selectedNode ? (
            <div className="mt-3 space-y-2">
              <p className="text-xs text-dark-500">Node: {selectedNode.id}</p>
              <input
                value={String(selectedNode.data?.label ?? "")}
                onChange={(e) => {
                  const value = e.target.value;
                  setNodes((prev) =>
                    prev.map((n) =>
                      n.id === selectedNode.id ? { ...n, data: { ...n.data, label: value } } : n
                    )
                  );
                }}
                className="input"
                placeholder="Label / Message text"
              />
            </div>
          ) : (
            <p className="mt-3 text-xs text-dark-500">Select a node to edit its content.</p>
          )}

          <button
            type="button"
            disabled={saving}
            className="btn-primary mt-6 w-full justify-center disabled:opacity-60"
            onClick={async () => {
              setSaving(true);
              try {
                const payload: FlowPayload = {
                  nodes: nodes.map((n) => ({
                    id: n.id,
                    type: String(n.data?.type ?? "message"),
                    data: n.data as Record<string, unknown>
                  })),
                  edges: edges.map((e) => ({
                    id: e.id,
                    source: e.source,
                    target: e.target,
                    condition: e.label ? String(e.label) : undefined
                  }))
                };
                await onSave(payload);
                onClose();
              } finally {
                setSaving(false);
              }
            }}
          >
            {saving ? "Saving..." : "Save Flow"}
          </button>
        </div>
      </div>
    </div>
  );
}
