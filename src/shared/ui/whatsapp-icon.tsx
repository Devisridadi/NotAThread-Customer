/** The WhatsApp mark, drawn in the colour of the text around it. */
export function WhatsAppIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z" />
      <path
        fill="currentColor"
        stroke="none"
        d="M9.2 7.6c.3 0 .5 0 .7.5l.8 1.9c.1.2 0 .4-.1.5l-.6.7c-.1.2-.1.3 0 .5a7 7 0 0 0 3.2 2.8c.2.1.4.1.5-.1l.7-.9c.2-.2.3-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .5-.2 1.2-.7 1.6-.5.5-1.2.7-2 .6-1.1-.1-2.6-.6-4.3-2.1-2-1.8-3.1-3.8-3.1-5 0-1.1.6-1.7.9-2 .3-.2.6-.2.8-.2h.4Z"
      />
    </svg>
  );
}
