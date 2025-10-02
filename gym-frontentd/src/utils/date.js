export function formatDistanceToNow(date) {
  const now = new Date();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes/60)} hours ago`;
  return `${Math.floor(minutes/1440)} days ago`;
}