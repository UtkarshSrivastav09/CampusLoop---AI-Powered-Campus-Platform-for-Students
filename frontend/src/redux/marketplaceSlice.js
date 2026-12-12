import { createSlice } from "@reduxjs/toolkit"

const marketplaceSlice = createSlice({
  name: "marketplace",
  initialState: {
    items: [],
    loading: false,
    total: 0,
    page: 1,
    pages: 1,
  },
  reducers: {
    // Accepts either a plain array (legacy) or the paginated API payload
    // { items, total, page, pages }.
    setMarketplaceItems: (state, action) => {
      if (Array.isArray(action.payload)) {
        state.items = action.payload
        state.total = action.payload.length
        state.pages = 1
      } else {
        state.items = action.payload?.items || []
        state.total = action.payload?.total ?? state.items.length
        state.page = action.payload?.page ?? 1
        state.pages = action.payload?.pages ?? 1
      }
      state.loading = false
    },
    setMarketplaceLoading: (state, action) => {
      state.loading = action.payload
    },
  },
})

export const { setMarketplaceItems, setMarketplaceLoading } = marketplaceSlice.actions
export default marketplaceSlice.reducer
