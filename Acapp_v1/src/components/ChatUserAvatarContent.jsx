import { useEffect, useState } from 'react';
import { getChatUserProfileImage } from '../services/chatService';

export default function ChatUserAvatarContent({ userId, displayName }) {
  const [imageUrl, setImageUrl] = useState(null);
  const initials = String(displayName || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase() || '?';

  useEffect(() => {
    let active = true;
    getChatUserProfileImage(userId)
      .then(url => { if (active) setImageUrl(url); })
      .catch(() => {});
    return () => { active = false; };
  }, [userId]);

  return imageUrl ? <img className="chat-inbox-avatar-photo" src={imageUrl} alt="" aria-hidden="true" /> : initials;
}
