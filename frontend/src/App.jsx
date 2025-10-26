// src/App.jsx
import React, { useState, useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import './App.css';

const App = () => {
  const [stompClient, setStompClient] = useState(null);
  const [messages, setMessages] = useState([]);
  const [user, setUser] = useState({ username: '', connected: false });
  const [messageInput, setMessageInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const connect = () => {
    if (user.username.trim()) {
      const socket = new SockJS('http://localhost:8080/ws-chat');
      const client = new Client({
        webSocketFactory: () => socket,
        debug: (str) => console.log(str),
        onConnect: () => {
          setUser(prev => ({ ...prev, connected: true }));
          
          client.subscribe('/topic/public', (message) => {
            const receivedMessage = JSON.parse(message.body);
            setMessages(prev => [...prev, receivedMessage]);
          });

          client.publish({
            destination: '/app/chat.addUser',
            body: JSON.stringify({
              sender: user.username,
              type: 'JOIN',
              content: `${user.username} joined the chat!`
            })
          });
        },
        onStompError: (frame) => {
          console.error('Broker reported error: ' + frame.headers['message']);
          console.error('Additional details: ' + frame.body);
        }
      });

      client.activate();
      setStompClient(client);
    }
  };

  const disconnect = () => {
    if (stompClient) {
      stompClient.publish({
        destination: '/app/chat.sendMessage',
        body: JSON.stringify({
          sender: user.username,
          type: 'LEAVE',
          content: `${user.username} left the chat!`
        })
      });
      
      stompClient.deactivate();
      setStompClient(null);
      setUser({ username: '', connected: false });
      setMessages([]);
    }
  };

  const sendMessage = () => {
    if (messageInput.trim() && stompClient) {
      const chatMessage = {
        sender: user.username,
        content: messageInput,
        type: 'CHAT'
      };
      
      stompClient.publish({
        destination: '/app/chat.sendMessage',
        body: JSON.stringify(chatMessage)
      });
      setMessageInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  return (
    <div className="chat-app">
      <div className="chat-header">
        <h1>Real-Time Chat App</h1>
        {user.connected && (
          <button onClick={disconnect} className="disconnect-btn">
            Disconnect
          </button>
        )}
      </div>

      {!user.connected ? (
        <div className="login-container">
          <div className="login-form">
            <h2>Join Chat</h2>
            <input
              type="text"
              placeholder="Enter your username"
              value={user.username}
              onChange={(e) => setUser({ ...user, username: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && connect()}
              className="username-input"
            />
            <button onClick={connect} className="connect-btn">
              Connect
            </button>
          </div>
        </div>
      ) : (
        <div className="chat-container">
          <div className="messages-container">
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.type.toLowerCase()}`}>
                {message.type === 'JOIN' || message.type === 'LEAVE' ? (
                  <div className="system-message">
                    <span className="timestamp">[{message.timestamp}]</span>
                    <span className="content">{message.content}</span>
                  </div>
                ) : (
                  <div className="user-message">
                    <span className="timestamp">[{message.timestamp}]</span>
                    <strong className="sender">{message.sender}:</strong>
                    <span className="content">{message.content}</span>
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="input-container">
            <input
              type="text"
              placeholder="Type your message..."
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={handleKeyPress}
              className="message-input"
            />
            <button onClick={sendMessage} className="send-btn">
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;