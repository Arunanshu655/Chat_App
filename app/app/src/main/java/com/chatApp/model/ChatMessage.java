// src/main/java/com/chatapp/model/ChatMessage.java
package com.chatApp.model;

public class ChatMessage {
    private String content;
    private String sender;
    private MessageType type;
    private String timestamp;

    public enum MessageType {
        CHAT, JOIN, LEAVE
    }

    // Constructors
    public ChatMessage() {}

    public ChatMessage(String content, String sender, MessageType type, String timestamp) {
        this.content = content;
        this.sender = sender;
        this.type = type;
        this.timestamp = timestamp;
    }

    // Getters and Setters
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getSender() { return sender; }
    public void setSender(String sender) { this.sender = sender; }

    public MessageType getType() { return type; }
    public void setType(MessageType type) { this.type = type; }

    public String getTimestamp() { return timestamp; }
    public void setTimestamp(String timestamp) { this.timestamp = timestamp; }
}