/**
 * Confirmation dialog for deleting a chat. The dialog itself is the shared ConfirmDeleteModal;
 * this only supplies the chat-specific copy.
 */

import { ConfirmDeleteModal } from '../../components/features/ConfirmDeleteModal/ConfirmDeleteModal';
import { useAppContext } from '../../store/AppContext';
import type { Conversation } from '../../store/ChatStore';
import { translate } from '../../utils/i18n';

interface DeleteChatModalProps {
  /** The conversation to confirm deletion for, or null when hidden. */
  readonly conversation: Conversation | null;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

export function DeleteChatModal({ conversation, onConfirm, onClose }: DeleteChatModalProps) {
  const { language } = useAppContext();

  return (
    <ConfirmDeleteModal
      visible={conversation !== null}
      title={translate(language, 'chat.delete.title')}
      body={translate(language, 'chat.delete.body')}
      confirmLabel={translate(language, 'chat.delete.confirm')}
      onConfirm={onConfirm}
      onCancel={onClose}
    />
  );
}
