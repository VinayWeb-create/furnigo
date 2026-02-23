import { useState, useEffect, useRef } from 'react';
import { chatAPI } from '../../services/api';
import { useAuthStore } from '../../context/store';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';

export default function ChatPage() {
  const { user } = useAuthStore();
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [socket, setSocket] = useState(null);
  const messagesEnd = useRef(null);

  useEffect(() => {
    const s = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
    setSocket(s);
    if (user?._id) s.emit('join_room', user._id);
    s.on('receive_message', (data) => {
      setMessages(prev => [...prev, { text: data.message, sender: { _id: data.senderId } }]);
    });
    return () => s.disconnect();
  }, [user]);

  useEffect(() => {
    chatAPI.getRooms().then(res => setRooms(res.data.data.rooms || []));
  }, []);

  useEffect(() => {
    if (activeRoom) {
      chatAPI.getMessages(activeRoom._id).then(res => setMessages(res.data.data.messages || []));
    }
  }, [activeRoom]);

  useEffect(() => { messagesEnd.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeRoom) return;
    try {
      const res = await chatAPI.sendMessage(activeRoom._id, { text });
      setMessages(prev => [...prev, res.data.data.message]);
      const receiver = activeRoom.participants?.find(p => p._id !== user?._id);
      if (receiver) socket?.emit('send_message', { receiverId: receiver._id, message: text, senderId: user._id, chatId: activeRoom._id });
      setText('');
    } catch { toast.error('Failed to send'); }
  };

  const otherParticipant = (room) => room.participants?.find(p => p._id !== user?._id);

  return (
    <div className="pt-16 h-screen flex bg-white dark:bg-dark-bg">
      <div className="w-80 border-r border-gray-100 dark:border-dark-border flex flex-col">
        <div className="p-4 border-b border-gray-100 dark:border-dark-border">
          <h2 className="font-display font-bold text-lg">Messages</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {rooms.map(room => {
            const other = otherParticipant(room);
            return (
              <button key={room._id} onClick={() => setActiveRoom(room)}
                className={`w-full p-4 flex gap-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-b border-gray-50 ${activeRoom?._id === room._id ? 'bg-brand-50 dark:bg-brand-900/10' : ''}`}>
                <img src={other?.avatar || `https://ui-avatars.com/api/?name=${other?.name}`} alt="" className="w-10 h-10 rounded-full" />
                <div className="min-w-0">
                  <div className="font-medium text-sm">{other?.name}</div>
                  <div className="text-xs text-gray-500 line-clamp-1">{room.lastMessage?.text}</div>
                </div>
              </button>
            );
          })}
          {rooms.length === 0 && <p className="p-6 text-sm text-gray-500 text-center">No conversations yet</p>}
        </div>
      </div>
      {activeRoom ? (
        <div className="flex-1 flex flex-col">
          <div className="p-4 border-b border-gray-100 dark:border-dark-border flex items-center gap-3">
            {(() => { const other = otherParticipant(activeRoom); return other ? (
              <><img src={other.avatar || `https://ui-avatars.com/api/?name=${other.name}`} alt="" className="w-9 h-9 rounded-full" />
              <div className="font-semibold text-sm">{other.name}</div></>
            ) : null; })()}
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, i) => {
              const isMe = (msg.sender?._id || msg.sender) === user?._id;
              return (
                <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs px-4 py-2.5 rounded-2xl text-sm ${isMe ? 'bg-brand-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'}`}>{msg.text}</div>
                </div>
              );
            })}
            <div ref={messagesEnd} />
          </div>
          <form onSubmit={handleSend} className="p-4 border-t border-gray-100 dark:border-dark-border flex gap-3">
            <input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message..." className="input-field flex-1 py-2" />
            <button type="submit" className="btn-primary py-2 px-4">Send</button>
          </form>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-500">
          <div className="text-center"><div className="text-5xl mb-4">💬</div><p>Select a conversation</p></div>
        </div>
      )}
    </div>
  );
}
