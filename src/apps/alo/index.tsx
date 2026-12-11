import { Plus } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { platforms } from '../../config/brand';
import { ConversationInbox } from '../../components/ConversationInbox';
import { PlatformMark } from '../../components/PlatformMark';
import { useSocial } from '../../context/SocialContext';
import { useOpenPanel } from '../../context/WorkspacePanels';

export default function Alo() {
  const [params, setParams] = useSearchParams();
  const openPanel = useOpenPanel();
  const { user, visibleStories } = useSocial();
  const own = visibleStories.find(({ author }) => author === user.id);
  return (
    <div className="chat-page">
      <div className="page-title chat-masthead">
        <div>
          <span className="app-title-icon">
            <PlatformMark symbol={platforms.alo.symbol} size={23} />
          </span>
          <h1>{platforms.alo.name}</h1>
        </div>
        <button
          className="secondary"
          onClick={() =>
            openPanel(
              own
                ? { kind: 'stories', story: own.id }
                : { kind: 'stories', publish: true },
            )
          }
        >
          <Plus size={17} /> {own ? 'Mi estado' : 'Añadir estado'}
        </button>
      </div>
      <ConversationInbox
        requested={params.get('chat') || undefined}
        choose={(id) => setParams({ chat: id })}
        back={() => setParams({})}
      />
    </div>
  );
}
