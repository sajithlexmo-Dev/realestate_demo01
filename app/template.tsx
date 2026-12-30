// Re-mounts on every navigation, which replays the page-enter fade.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
