import { updateQuoteStatusAction } from "@/app/admin/actions";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminQuotesPage() {
  const quotes = await prisma.quotation.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-extrabold text-gray-900">Quote Requests</h1>
        <p className="text-sm text-gray-500">Enquiries sent from the Contact / Request a Quote form.</p>
      </div>

      {quotes.length === 0 ? (
        <div className="card p-10 text-center text-gray-500">No quote requests yet.</div>
      ) : (
        <div className="space-y-4">
          {quotes.map((q) => (
            <div key={q.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-gray-900">{q.name} {q.subject ? `— ${q.subject}` : ""}</h2>
                  <p className="text-xs text-gray-500">{q.phone} · {q.email} · {formatDate(q.createdAt, true)}</p>
                </div>
                <form action={updateQuoteStatusAction} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={q.id} />
                  <select name="status" defaultValue={q.status} className="input py-1 text-xs">
                    <option value="NEW">New</option>
                    <option value="REPLIED">Replied</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                  <button className="btn-outline btn-sm">Update</button>
                </form>
              </div>
              <p className="mt-3 whitespace-pre-wrap rounded-xl bg-gray-50 p-3 text-sm text-gray-700">{q.message}</p>
              {q.fileUrl && (
                <a href={q.fileUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-brand-600 underline">
                  Download Attachment
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
