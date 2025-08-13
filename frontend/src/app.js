import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';

function App() {
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef();

  useEffect(() => {
    // Fetch previous messages
    axios.get('/api/messages')
      .then(res => setMessages(res.data))
      .catch(err => console.error(err));

    // Connect to Socket.io server
    socketRef.current = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000');

    socketRef.current.on('connect', () => {
      setIsConnected(true);
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
    });

    socketRef.current.on('message', (newMessage) => {
      setMessages(prev => [...prev, newMessage]);
    });

    socketRef.current.on('userJoined', (username) => {
      setUsers(prev => [...prev, username]);
    });

    socketRef.current.on('userLeft', (username) => {
      setUsers(prev => prev.filter(user => user !== username));
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, []);

  const handleJoin = (e) => {
    e.preventDefault();
    if (username.trim()) {
      socketRef.current.emit('join', username);
      setUsers([...users, username]);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (message.trim() && username.trim()) {
      socketRef.current.emit('sendMessage', {
        username,
        text: message
      });
      setMessage('');
    }
  };

  return (
    <div className="App">
      <div>
        <h1>Real-time Chat</h1>
        <p>Status: {isConnected ? 'Connected' : 'Disconnected'}</p>
        
        {!users.includes(username) ? (
          <form onSubmit={handleJoin}>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
            />
            <button type="submit">Join Chat</button>
          </form>
        ) : (
          <>
            <div>
              <h3>Online Users:</h3>
              <ul>
                {users.map((user, i) => (
                  <li key={i}>{user}</li>
                ))}
              </ul>
            </div>
            
            <div>
              <h3>Messages:</h3>
              <ul>
                {messages.map((msg, i) => (
                  <li key={i}>
                    <strong>{msg.username}: </strong>
                    {msg.text}
                  </li>
                ))}
              </ul>
            </div>
            
            <form onSubmit={handleSendMessage}>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message"
                required
              />
              <button type="submit">Send</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default App;