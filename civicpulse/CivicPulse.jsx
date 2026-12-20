import { useState, useRef } from "react";
import {
  Activity,
  Plus,
  RotateCcw,
  MapPin,
  Check,
  ArrowUpRight,
  X,
  Users,
  ArrowRight,
  CircleCheck,
  Clock,
  TriangleAlert,
} from "lucide-react";

const places = {
  "Library Square": [24, 35],
  "Market Road": [68, 24],
  "Harbour Park": [77, 68],
  "College Lane": [39, 68],
  "Station Road": [47, 23],
  "Museum Steps": [13, 75],
};
const stages = ["Pending", "Verified", "Assigned", "In Progress", "Resolved"];
const weights = { High: 50, Moderate: 30, Low: 10 };
// Matches the severity and community weighting in CivicPulse AnalyticsDashboard.
function score(report) {
  return weights[report.severity] + 5 * report.confirmations;
}
const seed = [
  [
    "Water main leaking near the library",
    "Library Square",
    "High",
    6,
    "In Progress",
    "Water is pooling across the crossing outside the library. The footpath is partially blocked.",
  ],
  [
    "Open drain beside the market",
    "Market Road",
    "High",
    3,
    "Verified",
    "The storm drain cover is missing next to the fruit stalls.",
  ],
  [
    "Path lighting out by the waterfront",
    "Harbour Park",
    "Moderate",
    4,
    "Assigned",
    "Three lights along the east path are out after sunset.",
  ],
  [
    "Pothole at the bus stop",
    "College Lane",
    "Moderate",
    2,
    "Pending",
    "A deep pothole has formed next to the bus shelter.",
  ],
  [
    "Overflowing recycling bin",
    "Station Road",
    "Low",
    1,
    "Pending",
    "The recycling bin by the north exit needs collection.",
  ],
  [
    "Damaged bench repaired",
    "Museum Steps",
    "Low",
    2,
    "Resolved",
    "The maintenance team replaced the broken seat.",
  ],
].map(([title, place, severity, confirmations, status, description], i) => ({
  id: 101 + i,
  title,
  place,
  severity,
  confirmations,
  status,
  description,
}));
const closed = (r) => r.status === "Resolved";

function District({ reports, selected, choose }) {
  return (
    <div className="map">
      <svg viewBox="0 0 520 270" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern
            id="blocks"
            width="77"
            height="52"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-17)"
          >
            <rect width="77" height="52" fill="#fff" />
            <rect x="2" y="2" width="72" height="46" rx="5" fill="#e5e9f1" />
            <path d="M41 0V52" stroke="white" strokeWidth="3" />
          </pattern>
        </defs>
        <rect width="520" height="270" fill="url(#blocks)" />
        <path
          d="M330 160L431 137L463 220L355 245Z M0 14L62 0L74 41L0 65Z"
          fill="#bddfd1"
        />
        <path
          d="M205 -10Q188 91 275 124T366 280"
          fill="none"
          stroke="#acdaef"
          strokeWidth="30"
        />
        <path
          d="M-5 160 L525 0 M-5 258 L533 94 M80 -10L167 280 M325 -10L411 280"
          stroke="#fff"
          strokeWidth="10"
        />
        <path
          d="M-5 160 L525 0 M-5 258 L533 94"
          stroke="#f2d7a0"
          strokeWidth="3"
        />
      </svg>
      {Object.entries(places).map(([location, [x, y]]) => {
        const group = reports.filter((r) => r.place === location);
        if (!group.length) return null;
        const current = group.find((r) => r.id === selected) || group[0];
        return (
          <button
            key={location}
            className={
              "marker " + (closed(current) ? "Resolved" : current.severity)
            }
            style={{ left: x + "%", top: y + "%" }}
            aria-pressed={current.id === selected}
            aria-label={location + ", " + group.length + " reports"}
            title={location}
            onClick={() =>
              choose(
                group[
                  (group.findIndex((r) => r.id === selected) + 1) % group.length
                ].id,
              )
            }
          >
            {group.length > 1 ? group.length : <MapPin size={16} />}
          </button>
        );
      })}
    </div>
  );
}

export default function CivicPulse() {
  const [reports, setReports] = useState(seed);
  const [selected, choose] = useState(101);
  const [filter, setFilter] = useState("All");
  const [notice, setNotice] = useState("");
  const dialog = useRef(null);
  const inspector = useRef(null);
  function showDetails() {
    if (window.matchMedia("(max-width: 940px)").matches) {
      requestAnimationFrame(() =>
        inspector.current?.scrollIntoView({ block: "start" }),
      );
    }
  }
  const active = reports.filter((r) => !closed(r));
  const visible = reports
    .filter(
      (r) => filter === "All" || (filter === "Open" ? !closed(r) : closed(r)),
    )
    .sort(
      (a, b) =>
        Number(closed(a)) - Number(closed(b)) ||
        score(b) - score(a) ||
        b.id - a.id,
    );
  const current = visible.find((r) => r.id === selected) ?? visible[0];
  const metrics = [
    [Activity, "Total reports", reports.length],
    [Clock, "Open", active.length],
    [
      TriangleAlert,
      "High severity",
      active.filter((r) => r.severity === "High").length,
    ],
    [CircleCheck, "Resolved", reports.length - active.length],
  ];
  function update(fields, message) {
    setReports(reports.map((r) => (r === current ? { ...r, ...fields } : r)));
    setNotice(message);
  }
  function create(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const id = 101 + reports.length;
    setReports([
      ...reports,
      { ...data, id, confirmations: 0, status: "Pending" },
    ]);
    setFilter("All");
    choose(id);
    setNotice("Sample report #" + id + " added to the queue.");
    dialog.current.close();
    form.reset();
    showDetails();
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <strong>
            <Activity /> CivicPulse <em>AI</em>
          </strong>
          <span>Sandbox</span>
          <a href="/#projects">
            Portfolio <ArrowUpRight />
          </a>
        </div>
      </header>
      <main className="wrap">
        <div className="bar intro">
          <div>
            <small>OPERATIONS / SAMPLE CITY</small>
            <h1>Incident overview</h1>
          </div>
          <div className="bar">
            <button
              className="reset"
              onClick={() => {
                setReports(seed);
                choose(101);
                setFilter("All");
                setNotice("Sample data restored.");
              }}
            >
              <RotateCcw />
              Reset
            </button>
            <button
              className="primary"
              onClick={() => dialog.current.showModal()}
            >
              <Plus />
              New report
            </button>
          </div>
        </div>
        <p className="hint">
          Interactive demo with fictional reports. Changes stay in this tab
          until you refresh. No AI calls or messages to city services.
        </p>
        <div className="metrics">
          {metrics.map(([Icon, label, n]) => (
            <div key={label}>
              <Icon />
              <span>{label}</span>
              <b>{n}</b>
            </div>
          ))}
        </div>
        <div className="workspace">
          <section className="queue">
            <div className="bar">
              <h2>Report queue</h2>
              <div className="tabs">
                {["All", "Open", "Resolved"].map((f) => (
                  <button
                    key={f}
                    aria-pressed={f === filter}
                    onClick={() => {
                      setFilter(f);
                      choose(null);
                      setNotice("");
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            {visible.map((r) => (
              <button
                key={r.id}
                className="row"
                aria-pressed={current === r}
                onClick={() => {
                  choose(r.id);
                  showDetails();
                  setNotice("");
                }}
              >
                <span>
                  <span
                    className={"tag " + (closed(r) ? "Resolved" : r.severity)}
                  >
                    {closed(r) ? "Resolved" : r.severity}
                  </span>{" "}
                  <small>
                    #{r.id} · {r.place}
                  </small>
                  <strong>{r.title}</strong>
                  <span className="meta">
                    <Users />
                    {r.confirmations} confirmations · {r.status}
                  </span>
                </span>
                <span className="score">
                  {score(r)}
                  <small>PTS</small>
                </span>
              </button>
            ))}
            {!visible.length && (
              <p className="empty">No reports in this view.</p>
            )}
          </section>
          <section className="inspector" ref={inspector}>
            <District
              reports={visible}
              selected={current?.id}
              choose={(id) => {
                choose(id);
                setNotice("");
              }}
            />
            <div className="detail">
              {current && (
                <>
                  <small>
                    #{current.id} / {current.place} · {current.status}
                  </small>
                  <h2>{current.title}</h2>
                  <p>{current.description}</p>
                  <div className="math">
                    <b>{score(current)} priority points</b>
                    <br />
                    {weights[current.severity]} for{" "}
                    {current.severity.toLowerCase()} severity +{" "}
                    {current.confirmations} confirmations × 5
                  </div>
                  <div
                    className="stages"
                    aria-label={"Status: " + current.status}
                  >
                    {stages.map((s, i) => (
                      <span
                        key={s}
                        title={s}
                        className={
                          i <= stages.indexOf(current.status) ? "filled" : ""
                        }
                      />
                    ))}
                  </div>
                  {!closed(current) ? (
                    <div className="actions">
                      <button
                        disabled={current.confirmed}
                        onClick={() =>
                          update(
                            {
                              confirmed: true,
                              confirmations: current.confirmations + 1,
                            },
                            "Confirmation recorded. Priority increased by 5.",
                          )
                        }
                      >
                        <Check />
                        {current.confirmed ? "Confirmed" : "Confirm issue"}
                      </button>
                      <button
                        className="primary"
                        onClick={() => {
                          const status =
                            stages[stages.indexOf(current.status) + 1];
                          update(
                            { status },
                            "Report #" +
                              current.id +
                              " moved to " +
                              status +
                              ".",
                          );
                          if (status === "Resolved") {
                            setFilter("All");
                            choose(current.id);
                          }
                        }}
                      >
                        {
                          ["Verify", "Assign", "Start work", "Resolve"][
                            stages.indexOf(current.status)
                          ]
                        }
                        <ArrowRight />
                      </button>
                    </div>
                  ) : (
                    <b className="done">✓ Resolved</b>
                  )}
                </>
              )}
              <div role="status">{notice}</div>
            </div>
          </section>
        </div>
        <footer>
          Priority uses CivicPulse’s severity and confirmation formula.{" "}
          <a href="https://github.com/Noctryx/civicpulse-ai">
            Original project ↗
          </a>
        </footer>
      </main>
      <dialog ref={dialog} aria-labelledby="new-title">
        <form onSubmit={create}>
          <div className="bar">
            <h2 id="new-title">New sample report</h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialog.current.close()}
            >
              <X />
            </button>
          </div>
          <p>Use fictional details. Nothing is sent or saved.</p>
          <label>
            Issue
            <input
              name="title"
              required
              maxLength="85"
              pattern=".*\S.*"
              placeholder="e.g. Broken streetlight"
            />
          </label>
          <label>
            Location
            <select name="place">
              {Object.keys(places).map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            Severity
            <select name="severity" defaultValue="Moderate">
              {Object.keys(weights).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Description
            <textarea
              required
              name="description"
              maxLength="360"
              rows="3"
              placeholder="Describe the issue"
            />
          </label>
          <button className="primary">
            Add to queue <ArrowRight />
          </button>
        </form>
      </dialog>
    </>
  );
}
