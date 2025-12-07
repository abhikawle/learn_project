import Link from 'next/link';

export default function Home() {
  return (
    <div style={{ padding: '2rem' }}>
      <h1>Welcome to Task Manager</h1>
      <p>Manage your tasks efficiently with Supabase.</p>
      <Link href="/dashboard/today">
        <button style={{ padding: '0.5rem 1rem', fontSize: '1rem', cursor: 'pointer' }}>
          View Today's Tasks
        </button>
      </Link>
    </div>
  );
}
