export function PageHeading({ eyebrow, title, text, action }) { return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{text && <p>{text}</p>}</div>{action}</div>; }
export function Status({ value }) { const cls = value === "SAFE" ? "badge-safe" : value === "NEEDS_REPAIR" ? "badge-repair" : "badge-pending"; return <span className={`badge ${cls}`}>{String(value).replaceAll("_", " ")}</span>; }
export function Empty({ title, text }) { return <div className="empty"><strong>{title}</strong>{text}</div>; }
export function Loading() { return <main className="login-wrap"><div className="loading-indicator" role="status">Loading FanSafe…</div></main>; }
export function ErrorNotice({ message }) { return message ? <div className="alert" role="alert">{message}</div> : null; }
