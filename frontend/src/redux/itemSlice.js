import { createSlice } from "@reduxjs/toolkit";

const itemSlice = createSlice({
  name: "item",
  initialState: {
    itemData: [],
    total: 0,
    page: 1,
    pages: 1,
  },
  reducers: {
    // Accepts either a plain array (legacy) or the paginated API payload
    // { items, total, page, pages }.
    setItems: (state, action) => {
      if (Array.isArray(action.payload)) {
        state.itemData = action.payload;
        state.total = action.payload.length;
        state.pages = 1;
      } else {
        state.itemData = action.payload?.items || [];
        state.total = action.payload?.total ?? state.itemData.length;
        state.page = action.payload?.page ?? 1;
        state.pages = action.payload?.pages ?? 1;
      }
    },
  },
});

export const { setItems } = itemSlice.actions;
export default itemSlice.reducer;
