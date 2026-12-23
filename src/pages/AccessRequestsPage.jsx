import { useCallback, useEffect, useState } from "react";
import { requireSupabase } from "../lib/supabase.js";
import { Empty, ErrorNotice, PageHeading } from "../ui.jsx";

const roleTitle = { electrician: "Electrician", viewer: "Viewer" };

export function AccessRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    const { data, error: requestError } = await requireSupabase().from("user_profiles")
      .select("id, email, full_name, mobile_number, role, approval_status, created_at")
      .in("role", ["electrician", "viewer"])
      .neq("approval_status", "approved")
      .order("created_at", { ascending: false });
    if (requestError) setError(requestError.message);
    else setRequests(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function setApproval(request, approvalStatus) {
    setBusy(request.id); setError(""); setMessage("");
    const { error: updateError } = await requireSupabase().from("user_profiles")
      .update({ approval_status: approvalStatus }).eq("id", request.id);
    if (updateError) setError(updateError.message);
    else {
      setMessage(`${request.full_name} ${approvalStatus === "approved" ? "was approved" : "was declined"}.`);
      await load();
    }
    setBusy("");
  }

  const pendingCount = requests.filter((request) => request.approval_status === "pending").length;
  return <main className="page">
     <div className="access-workspace">
        <span className="access-brand-chip">Admin workspace</span>
      </div>
    <PageHeading  title="Access requests" text="Review electrician and viewer registrations before they can use the app." action={<span className="badge badge-upcoming">{loading ? "Loading…" : `${pendingCount} waiting`}</span>} />
    <ErrorNotice message={error} />
    {message && <div className="auth-notice request-notice" role="status">{message}</div>}
    <section className="card">
      <div className="card-head"><h2 className="card-title">Staff registrations</h2></div>
      {loading ? <div className="empty">Loading access requests…</div> : requests.length ? <div className="table-wrap">
        <table className="access-requests-table">
          <thead><tr><th>Name</th><th>Account type</th><th>Email</th><th>Mobile</th><th>Requested</th><th>Status</th><th>Review</th></tr></thead>
          <tbody>{requests.map((request) => <tr key={request.id}>
            <td><strong>{request.full_name}</strong></td><td>{roleTitle[request.role]}</td><td>{request.email}</td><td>{request.mobile_number}</td>
            <td>{new Date(request.created_at).toLocaleDateString()}</td>
            <td><span className={`badge ${request.approval_status === "rejected" ? "badge-repair" : "badge-due"}`}>{request.approval_status}</span></td>
            <td><div className="request-actions"><button className="btn btn-primary" disabled={busy === request.id || request.approval_status === "approved"} onClick={() => setApproval(request, "approved")}>{busy === request.id ? "Saving…" : "Approve"}</button><button className="btn btn-danger" disabled={busy === request.id || request.approval_status === "rejected"} onClick={() => setApproval(request, "rejected")}>Decline</button></div></td>
          </tr>)}</tbody>
        </table>
      </div> : <Empty title="No requests to review" text="New electrician and viewer registrations will appear here." />}
    </section>
  </main>;
}
