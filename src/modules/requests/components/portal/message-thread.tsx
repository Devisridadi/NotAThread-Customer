import Image from 'next/image';
import { isCutout } from '@/shared/lib/photos';
import { formatDate } from '@/shared/lib/format';
import { Panel } from '@/shared/ui/panel';
import type { RequestMessage } from '@nat/contracts/requests';
import { MessageComposer } from './message-composer';

/** Messages between the customer and the business about one request. */
export function MessageThread({ messages, canReply, reference }: { messages: RequestMessage[]; canReply: boolean; reference: string }) {
  return (
    <Panel title="Messages">
      <div className="space-y-5">
        {messages.length === 0 ? (
          <p className="text-sm text-text-muted">No messages yet.</p>
        ) : (
          <ol className="space-y-3">
            {messages.map((message) => {
              const own = message.authorRole === 'customer';
              return (
                <li
                  key={message.id}
                  className={`max-w-[min(85%,70ch)] rounded-2xl px-4 py-3 text-sm ${
                    own ? 'ml-auto bg-surface-muted' : 'border border-border'
                  }`}
                >
                  <p className="font-semibold">{own ? 'You' : 'Not a Thread'}</p>
                  <p className="mt-0.5 whitespace-pre-line break-words">{message.body}</p>
                  {message.attachments.length > 0 && (
                    <ul aria-label="Attached photos" className="mt-2 flex flex-wrap gap-2">
                      {message.attachments.map((file) => (
                        <li key={file.id}>
                          <Image
                            src={file.url}
                            alt={file.alt ?? 'Attached photo'}
                            width={96}
                            height={96}
                            sizes="6rem"
                            loading="eager"
                            // A private picture has a short-lived address of its own.
                            unoptimized
                            className={`size-24 rounded-xl border border-border ${isCutout(file) ? 'bg-surface object-contain p-1' : 'object-cover'}`}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                  <time dateTime={message.createdAt} className="mt-1 block text-xs text-text-muted">
                    {formatDate(message.createdAt)}
                  </time>
                </li>
              );
            })}
          </ol>
        )}
        {canReply && <MessageComposer reference={reference} />}
      </div>
    </Panel>
  );
}
