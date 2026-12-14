
import { useEffect, useMemo, useState } from "react";
import "./index.css";

const initialJobs = [
  {
    id: "1",
    company: "Google",
    role: "Software Engineering Intern",
    status: "Applied",
    date: "2026-10-10",
    link: "",
    notes: "",
  },
  {
    id: "2",
    company: "Microsoft",
    role: "Web Development Intern",
    status: "Interview",
    date: "2026-10-09",
    link: "",
    notes: "",
  },
];

const emptyForm = {
  company: "",
  role: "",
  status: "Wishlist",
  date: new Date().toISOString().slice(0, 10),
  link: "",
  notes: "",
};

function App() {
  const [jobs, setJobs] = useState(() => {
    try {
      const saved = localStorage.getItem("job-tracker-applications");
      return saved ? JSON.parse(saved) : initialJobs;
    } catch {
      return initialJobs;
    }
  });

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    localStorage.setItem(
      "job-tracker-applications",
      JSON.stringify(jobs)
    );
  }, [jobs]);

  const stats = useMemo(
    () => ({
      total: jobs.length,
      applied: jobs.filter((j) => j.status === "Applied").length,
      interviews: jobs.filter((j) => j.status === "Interview").length,
      offers: jobs.filter((j) => j.status === "Offer").length,
    }),
    [jobs]
  );

  const visibleJobs = jobs.filter((job) => {
    const term = search.toLowerCase();

    const matchesSearch =
      job.company.toLowerCase().includes(term) ||
      job.role.toLowerCase().includes(term);

    const matchesStatus =
      filter === "All" || job.status === filter;

    return matchesSearch && matchesStatus;
  });

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.company.trim() || !form.role.trim()) {
      alert("Please enter a company and job role.");
      return;
    }

    if (editingId) {
      setJobs((current) =>
        current.map((job) =>
          job.id === editingId ? { ...form, id: editingId } : job
        )
      );
    } else {
      setJobs((current) => [
        { ...form, id: crypto.randomUUID() },
        ...current,
      ]);
    }

    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function editJob(job) {
    setForm({ ...job });
    setEditingId(job.id);
    setShowForm(true);
  }

  function deleteJob(id) {
    if (window.confirm("Delete this application?")) {
      setJobs((current) => current.filter((job) => job.id !== id));
    }
  }

  function openNewForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="brand">CareerTrack</h2>
        <p className="side-label">WORKSPACE</p>
        <div className="nav-item active">▦ Dashboard</div>
        <div className="nav-item">▤ Applications</div>
        <div className="sidebar-note">
          Your next opportunity starts here.
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">YOUR CAREER WORKSPACE</p>
            <h1>Job Dashboard</h1>
          </div>
          <button className="primary" onClick={openNewForm}>
            + Add application
          </button>
        </header>

        <section className="welcome">
          <p>STAY ORGANIZED. KEEP MOVING FORWARD.</p>
          <h2>Your next opportunity is worth tracking.</h2>
          <span>Keep your applications and interviews in one place.</span>
        </section>

        <section className="stats">
          <Stat title="Total applications" value={stats.total} />
          <Stat title="Applied" value={stats.applied} />
          <Stat title="Interviews" value={stats.interviews} />
          <Stat title="Offers" value={stats.offers} />
        </section>

        {showForm && (
          <section className="panel">
            <div className="section-heading">
              <h2>{editingId ? "Edit application" : "New application"}</h2>
              <button
                className="secondary"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleSubmit} className="job-form">
              <label>
                Company *
                <input
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  placeholder="e.g. TCS"
                  required
                />
              </label>

              <label>
                Job role *
                <input
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  placeholder="e.g. Software Developer Intern"
                  required
                />
              </label>

              <label>
                Status
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  {["Wishlist", "Applied", "Interview", "Offer", "Rejected"]
                    .map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                </select>
              </label>

              <label>
                Application date
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                />
              </label>

              <label className="full-width">
                Job URL
                <input
                  type="url"
                  name="link"
                  value={form.link}
                  onChange={handleChange}
                  placeholder="https://..."
                />
              </label>

              <label className="full-width">
                Notes
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Deadline, interview preparation, etc."
                  rows="3"
                />
              </label>

              <button className="primary" type="submit">
                {editingId ? "Save changes" : "Save application"}
              </button>
            </form>
          </section>
        )}

        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>My applications</h2>
              <p className="muted">Track every opportunity.</p>
            </div>
            <button className="secondary" onClick={openNewForm}>
              + Add new
            </button>
          </div>

          <div className="toolbar">
            <input
              aria-label="Search applications"
              placeholder="Search company or role..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              aria-label="Filter by status"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              {["All", "Wishlist", "Applied", "Interview", "Offer", "Rejected"]
                .map((status) => (
                  <option key={status}>{status}</option>
                ))}
            </select>
          </div>

          <JobList
            jobs={visibleJobs}
            onEdit={editJob}
            onDelete={deleteJob}
          />
        </section>

        <footer>CareerTrack · Built to organize your career journey.</footer>
      </main>
    </div>
  );
}

function Stat({ title, value }) {
  return (
    <div className="stat-card">
      <p>{title}</p>
      <strong>{value}</strong>
    </div>
  );
}

function JobList({ jobs, onEdit, onDelete }) {
  if (jobs.length === 0) {
    return <p className="empty">No applications found. Add your first one!</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Company / Role</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>
                <strong>{job.company}</strong>
                <p className="muted">{job.role}</p>
                {job.link && (
                  <a href={job.link} target="_blank" rel="noreferrer">
                    Job listing ↗
                  </a>
                )}
              </td>
              <td>{job.date || "—"}</td>
              <td>
                <span
                  className={`status status-${job.status.toLowerCase()}`}
                >
                  {job.status}
                </span>
              </td>
              <td className="actions">
                <button className="text-button" onClick={() => onEdit(job)}>
                  Edit
                </button>
                <button
                  className="text-button danger"
                  onClick={() => onDelete(job.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;

