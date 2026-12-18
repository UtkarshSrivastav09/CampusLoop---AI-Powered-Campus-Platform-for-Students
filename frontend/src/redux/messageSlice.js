import { createSlice } from "@reduxjs/toolkit";

const messageSlice = createSlice({
  name: "message",
  initialState: {
    messages: [],
    selectedUser: null,
    conversationUsers: [],
    allUsers: [],
    onlineUsers: [],
  },
  reducers: {
    setMessages: (state, action) => {
      state.messages = action.payload;
    },
    appendMessage: (state, action) => {
      const msg = action.payload;
      if (!msg?._id) return;
      const exists = state.messages.some(
        (m) => String(m?._id) === String(msg._id)
      );
      if (!exists) {
        state.messages.push(msg);
      }
    },
    removeMessage: (state, action) => {
      const id = String(action.payload);
      state.messages = state.messages.filter((m) => String(m?._id) !== id);
    },
    setSelectedUser: (state, action) => {
      state.selectedUser = action.payload;
    },
    setConversationUsers: (state, action) => {
      state.conversationUsers = action.payload;
    },
    setAllUsers: (state, action) => {
      state.allUsers = action.payload;
    },
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },
  },
});

export const {
  setMessages,
  appendMessage,
  removeMessage,
  setSelectedUser,
  setConversationUsers,
  setAllUsers,
  setOnlineUsers,
} = messageSlice.actions;

export default messageSlice.reducer;
