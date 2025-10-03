export default function EmptyState() {
  return (
    <div className="empty-state">
      <p>No active chat session.</p>
      <p className="empty-state-hint">Create a new chat to get started.</p>
    </div>
  );
}