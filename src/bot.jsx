import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BotAvatar } from 'bot-avatars';

let setExternal = null;
function Mascot() {
  const [s, set] = useState({ state: 'default', color: '#2D5BFF', face: 'eyes', pose: undefined });
  useEffect(() => { setExternal = (p) => set((o) => ({ ...o, ...p })); }, []);
  return <BotAvatar type="clover" size={72} state={s.state} color={s.color} face={s.face} pose={s.pose} theme="light" interactive={false} />;
}
export function mountBot(el) {
  createRoot(el).render(<Mascot />);
  return (p) => setExternal && setExternal(p);
}

export function mountAvatar(el) {
  createRoot(el).render(<BotAvatar type="clover" size={150} color="#FFFFFF" face="mouth" theme="dark" interactive={false} />);
}
