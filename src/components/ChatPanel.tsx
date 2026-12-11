import { useState } from 'react';
import { Link } from 'react-router-dom';
import { platforms } from '../config/brand';
import { ConversationInbox } from './ConversationInbox';
import { Dialog } from './ui';

export function ChatPanel({
  initial,
  close,
}: {
  initial?: string;
  close: () => void;
}) {
  const [chat, setChat] = useState(initial);
  return (
    <Dialog title="Chat universal" onClose={close} className="chat-dialog">
      <ConversationInbox
        compact
        requested={chat}
        choose={setChat}
        back={() => setChat(undefined)}
        onNavigate={close}
      />
      <Link
        className="text-button chat-full-link"
        onClick={close}
        to={
          platforms.alo.path + (chat ? '?chat=' + encodeURIComponent(chat) : '')
        }
      >
        Abrir conversación en Aló
      </Link>
    </Dialog>
  );
}
