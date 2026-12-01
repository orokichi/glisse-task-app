import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Checkbox,
  Dialog,
  Glass,
  Input,
  Menu,
  Modal,
  Progress,
  SearchField,
  SegmentedControl,
  Select,
  Switch,
} from "glisse";

type Priority = "high" | "medium" | "low";
type Filter = "all" | "active" | "done";

interface Task {
  id: string;
  title: string;
  done: boolean;
  priority: Priority;
  due: string; // YYYY-MM-DD or ""
  created: number;
}

const STORAGE_KEY = "glisse-tasks-v1";

const PRIORITY_LABEL: Record<Priority, string> = {
  high: "高",
  medium: "中",
  low: "低",
};

const PRIORITY_COLOR: Record<Priority, string> = {
  high: "#ff5a5a",
  medium: "#ffc24a",
  low: "#5ac2ff",
};

const todayLocal = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const seedTasks = (): Task[] => [
  { id: uid(), title: "Glisse の Button と Input を試す", done: false, priority: "high", due: "", created: Date.now() - 2000 },
  { id: uid(), title: "タスクを追加・編集・削除する", done: false, priority: "medium", due: "", created: Date.now() - 1000 },
  { id: uid(), title: "ダークモードの Switch を切り替える", done: true, priority: "low", due: "", created: Date.now() },
];

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return seedTasks();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return seedTasks();
    return parsed.filter(
      (t): t is Task =>
        typeof t === "object" &&
        t !== null &&
        "id" in t &&
        "title" in t,
    );
  } catch {
    return seedTasks();
  }
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [filter, setFilter] = useState<Filter>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [dark, setDark] = useState(false);

  // 新規追加フォーム
  const [draftTitle, setDraftTitle] = useState("");
  const [draftPriority, setDraftPriority] = useState<Priority>("medium");
  const [draftDue, setDraftDue] = useState("");

  // 編集
  const [editing, setEditing] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPriority, setEditPriority] = useState<Priority>("medium");
  const [editDue, setEditDue] = useState("");
  const [editDone, setEditDone] = useState(false);

  // 削除確認
  const [deleting, setDeleting] = useState<Task | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // localStorage が使えない環境でもアプリは止まらないようにする
    }
  }, [tasks]);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = tasks.filter((t) => {
      if (filter === "active" && t.done) return false;
      if (filter === "done" && !t.done) return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (q && !t.title.toLowerCase().includes(q)) return false;
      return true;
    });
    return [...filtered].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      const ad = a.due || "9999-12-31";
      const bd = b.due || "9999-12-31";
      if (ad !== bd) return ad < bd ? -1 : 1;
      return a.created - b.created;
    });
  }, [tasks, filter, priorityFilter, query]);

  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.done).length;
  const activeCount = total - doneCount;

  const addTask = () => {
    const title = draftTitle.trim();
    if (!title) return;
    setTasks((prev) => [
      ...prev,
      { id: uid(), title, done: false, priority: draftPriority, due: draftDue, created: Date.now() },
    ]);
    setDraftTitle("");
    setDraftDue("");
  };

  const toggleTask = (id: string, done: boolean) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done } : t)));

  const openEdit = (t: Task) => {
    setEditing(t);
    setEditTitle(t.title);
    setEditPriority(t.priority);
    setEditDue(t.due);
    setEditDone(t.done);
  };

  const saveEdit = () => {
    if (!editing) return;
    const title = editTitle.trim() || editing.title;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === editing.id
          ? { ...t, title, priority: editPriority, due: editDue, done: editDone }
          : t,
      ),
    );
    setEditing(null);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setTasks((prev) => prev.filter((t) => t.id !== deleting.id));
    setDeleting(null);
  };

  const today = todayLocal();

  return (
    <>
      {/* ガラスが屈折させる背後の景色 */}
      <div className="stage" data-glisse-backdrop="" aria-hidden="true" />

      <div className="app">
        <header className="app-header">
          <div className="title-block">
            <h1>Glisse Tasks</h1>
            <p>Liquid Glass で作ったタスク管理</p>
          </div>
          <div className="theme-row">
            <Switch
              aria-label="ダークモード切替"
              checked={dark}
              onCheckedChange={setDark}
            />
            <span>{dark ? "ダーク" : "ライト"}</span>
          </div>
        </header>

        <div className="toolbar-row">
          <SegmentedControl
            aria-label="表示切替"
            items={[
              { value: "all", label: `すべて ${total}` },
              { value: "active", label: `未完了 ${activeCount}` },
              { value: "done", label: `完了 ${doneCount}` },
            ]}
            value={filter}
            onValueChange={(v) => setFilter(v as Filter)}
          />
        </div>

        <div className="toolbar-row">
          <div className="search-grow">
            <SearchField
              aria-label="タスクを検索"
              placeholder="タスクを検索…"
              value={query}
              onValueChange={setQuery}
            />
          </div>
          <Select
            aria-label="優先度で絞り込み"
            items={[
              { value: "all", label: "優先度：すべて" },
              { value: "high", label: "優先度：高" },
              { value: "medium", label: "優先度：中" },
              { value: "low", label: "優先度：低" },
            ]}
            value={priorityFilter}
            onValueChange={setPriorityFilter}
          />
        </div>

        <div className="stats">
          <span className="count">
            {total === 0 ? "タスクはありません" : `${doneCount}/${total} 完了`}
          </span>
          <div className="progress-wrap">
            <Progress aria-label="完了率" value={total === 0 ? 0 : doneCount / total} />
          </div>
        </div>

        <Glass className="composer" style={{ borderRadius: 24, padding: 16 }}>
          <h2>新しいタスク</h2>
          <div className="composer-fields">
            <Input
              aria-label="タスクのタイトル"
              placeholder="何をしますか？"
              value={draftTitle}
              onValueChange={setDraftTitle}
              onKeyDown={(e) => {
                if (e.key === "Enter") addTask();
              }}
            />
            <div className="row">
              <div>
                <div className="field-label">優先度</div>
                <Select
                  aria-label="優先度"
                  items={[
                    { value: "high", label: "高" },
                    { value: "medium", label: "中" },
                    { value: "low", label: "低" },
                  ]}
                  value={draftPriority}
                  onValueChange={(v) => setDraftPriority(v as Priority)}
                />
              </div>
              <div>
                <div className="field-label">期限（任意）</div>
                <input
                  className="date-input"
                  type="date"
                  aria-label="期限"
                  value={draftDue}
                  onChange={(e) => setDraftDue(e.target.value)}
                />
              </div>
              <Button variant="filled" onClick={addTask}>
                追加
              </Button>
            </div>
          </div>
        </Glass>

        {visible.length === 0 ? (
          <Glass className="empty" style={{ borderRadius: 20, padding: 28 }}>
            {tasks.length === 0
              ? "まだタスクがありません。上のフォームから追加してみましょう。"
              : "条件に合うタスクがありません。"}
          </Glass>
        ) : (
          <ul className="task-list">
            {visible.map((t) => {
              const overdue = !t.done && t.due !== "" && t.due < today;
              return (
                <li key={t.id}>
                  <Glass className="task-card" style={{ borderRadius: 20, padding: 12 }}>
                    <Checkbox
                      aria-label={`${t.title} を完了にする`}
                      checked={t.done}
                      onCheckedChange={(c) => toggleTask(t.id, c)}
                    />
                    <div className="task-main">
                      <p className={t.done ? "task-title done" : "task-title"}>{t.title}</p>
                      <div className="task-meta">
                        <span className="priority-chip">
                          <span
                            className="priority-dot"
                            style={{ background: PRIORITY_COLOR[t.priority] }}
                            aria-hidden="true"
                          />
                          優先度：{PRIORITY_LABEL[t.priority]}
                        </span>
                        {t.due !== "" && (
                          <span className={overdue ? "overdue" : undefined}>
                            {overdue ? `期限過ぎ ${t.due}` : `期限 ${t.due}`}
                          </span>
                        )}
                      </div>
                    </div>
                    <Menu
                      aria-label={`${t.title} の操作`}
                      items={[
                        { label: "編集", onSelect: () => openEdit(t) },
                        "separator",
                        {
                          label: "削除",
                          destructive: true,
                          onSelect: () => setDeleting(t),
                        },
                      ]}
                    />
                  </Glass>
                </li>
              );
            })}
          </ul>
        )}

        <p className="footer-note">
          UI は{" "}
          <a href="https://glisse.kelvinzhang.com/" target="_blank" rel="noreferrer">
            Glisse
          </a>{" "}
          (MIT) の実際の React コンポーネントで作られています。
        </p>
      </div>

      <Modal
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        title="タスクを編集"
      >
        <div className="edit-form">
          <Input
            aria-label="タスクのタイトル"
            placeholder="タスクのタイトル"
            value={editTitle}
            onValueChange={setEditTitle}
          />
          <div>
            <div className="field-label">優先度</div>
            <Select
              aria-label="優先度"
              items={[
                { value: "high", label: "高" },
                { value: "medium", label: "中" },
                { value: "low", label: "低" },
              ]}
              value={editPriority}
              onValueChange={(v) => setEditPriority(v as Priority)}
            />
          </div>
          <div>
            <div className="field-label">期限（任意）</div>
            <input
              className="date-input"
              type="date"
              aria-label="期限"
              value={editDue}
              onChange={(e) => setEditDue(e.target.value)}
            />
          </div>
          <div className="switch-row">
            <Switch
              aria-label="完了にする"
              checked={editDone}
              onCheckedChange={setEditDone}
            />
            <span>完了にする</span>
          </div>
          <div className="modal-actions">
            <Button onClick={() => setEditing(null)}>キャンセル</Button>
            <Button variant="filled" onClick={saveEdit}>
              保存
            </Button>
          </div>
        </div>
      </Modal>

      <Dialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="このタスクを削除しますか？"
        description={deleting ? `「${deleting.title}」を削除します。元には戻せません。` : ""}
        actions={
          <>
            <Button onClick={() => setDeleting(null)}>キャンセル</Button>
            <Button destructive onClick={confirmDelete}>
              削除
            </Button>
          </>
        }
      />
    </>
  );
}
