import axios from "axios"
import { setUserData, setAuthChecked } from "../redux/userSlice";
import { setItems } from "../redux/itemSlice";
import { setClaims, setMyClaims } from "../redux/claimSlice";


// Declare API URL BEFORE axios uses it (prevents TDZ issues in production bundles)
const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:4000"
).replace(/\/$/, "");

const serverUrl = API_BASE_URL;

// Configure axios defaults safely for cross-origin cookies
axios.defaults.baseURL = API_BASE_URL;
axios.defaults.withCredentials = true;
// NOTE: Don't set Content-Type here - let browser auto-set it for FormData uploads


export const getCurrentuser =async(dispatch)=>{
    try {
        const res =await axios.get(`${serverUrl}/api/user/current`,{withCredentials:true});

        dispatch(setUserData(res.data.user))

    } catch (error) {
        // 401 simply means "not signed in" — ProtectedRoute uses authChecked.
        if (error.response?.status !== 401) {
            console.error("Failed to fetch current user:", error.message);
        }
        dispatch(setAuthChecked(true));

    }

}


export const updateProfile = async (dispatch, payload) => {
  try {
    const isFormData = typeof FormData !== "undefined" && payload instanceof FormData
    const config = { 
      withCredentials: true,
      headers: {}
    }
    
    // For FormData, DON'T set Content-Type - browser will auto-set with boundary
    // For JSON, explicitly set Content-Type
    if (!isFormData) {
      config.headers['Content-Type'] = 'application/json'
    }
    
    const res = await axios.put(`${serverUrl}/api/user/profile`, payload, config)
    dispatch(setUserData(res.data.user));
    return res.data;
  } catch (error) {
    console.error('Update profile error:', error);
    return {
      error: true,
      message: error.response?.data?.message || "Update failed",
    };
  }
};

export const deleteProfileImage = async (url) => {
  try {
    const res = await axios.delete(`${serverUrl}/api/user/profile/image`, {
      data: { url },
      withCredentials: true,
    })
    return res.data
  } catch (error) {
    return { error: true, message: error.response?.data?.message || 'Delete failed' }
  }
}

export const generateNotes = async (payload) => {
  try {
    const { data } = await axios.post(
      `${serverUrl}/api/notes/generate-notes`,
      payload,
      { withCredentials: true }
    );

    return data;
  } catch (error) {
    return {
      error: true,
      message: error.response?.data?.message || "Generate failed"
    };
  }
};


export const fetchItems = async (dispatch, filters = {}) => {
  try {
    const params = new URLSearchParams()
    if (filters.type && filters.type !== "all") params.append("type", filters.type)
    if (filters.category && filters.category !== "all") params.append("category", filters.category)
    if (filters.status && filters.status !== "all") params.append("status", filters.status)
    if (filters.search) params.append("search", filters.search)
    if (filters.page) params.append("page", filters.page)
    if (filters.limit) params.append("limit", filters.limit)
    const query = params.toString()
    const res = await axios.get(`${serverUrl}/api/item/getAll${query ? `?${query}` : ""}`, {
      withCredentials: true,
    })
    // dispatch is optional: Home-page sections pass null to fetch into
    // local state without overwriting the shared Redux lists.
    if (dispatch) dispatch(setItems(res.data))
    return res.data
  } catch (err) {
    console.error("Fetch items failed", err)
  }
}

export const deleteItem = async (id) => {
  try {
    const res = await axios.delete(`${serverUrl}/api/item/${id}`, { withCredentials: true })
    return res.data
  } catch (error) {
    return { error: true, message: error.response?.data?.message || 'Delete failed' }
  }
}

export const updateItem = async (id, payload) => {
  try {
    const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData
    const config = { withCredentials: true }
    if (!isFormData) config.headers = { 'Content-Type': 'application/json' }
    const res = await axios.put(`${serverUrl}/api/item/${id}`, payload, config)
    return res.data
  } catch (error) {
    return { error: true, message: error.response?.data?.message || 'Update failed' }
  }
}

export const fetchClaimRequests = async (dispatch) => {
  try {
    const res = await axios.get(`${serverUrl}/api/item/claimed-request`, {
      withCredentials: true,
    })
    dispatch(setClaims(res.data?.claims || []))
  } catch (err) {
    console.error("Fetch claim requests failed", err)
  }
}

export const fetchMyClaims = async (dispatch) => {
  try {
    const res = await axios.get(`${serverUrl}/api/item/claim/my`, {
      withCredentials: true,
    })
    dispatch(setMyClaims(res.data?.claims || []))
  } catch (err) {
    console.error("Fetch my claims failed", err)
  }
}

/* ---------------- Jobs & Internships (auto-refreshed live listings) ---------------- */
export const fetchJobs = async (filters = {}) => {
  try {
    const params = new URLSearchParams()
    if (filters.q) params.append("q", filters.q)
    if (filters.type && filters.type !== "all") params.append("type", filters.type)
    if (filters.workplace && filters.workplace !== "all") params.append("workplace", filters.workplace)
    if (filters.minLpa) params.append("minLpa", filters.minLpa)
    if (filters.sort) params.append("sort", filters.sort)
    if (filters.limit) params.append("limit", filters.limit)
    const query = params.toString()
    const res = await axios.get(`${serverUrl}/api/jobs${query ? `?${query}` : ""}`, {
      withCredentials: true,
    })
    return res.data // { jobs, total, lastFetchedAt, serverTime }
  } catch (err) {
    console.error("Fetch jobs failed", err)
    return { jobs: [], total: 0 }
  }
}

export const createJob = async (payload) => {
  try {
    const res = await axios.post(`${serverUrl}/api/jobs`, payload, {
      withCredentials: true,
      headers: { "Content-Type": "application/json" },
    })
    return res.data
  } catch (error) {
    return { error: true, message: error.response?.data?.message || "Failed to post job" }
  }
}

export const fetchMessages = async (receiverId, dispatch) => {
  try {
    if (!receiverId) {
      return []
    }

    const res = await axios.get(`${serverUrl}/api/message/get/${receiverId}`, {
      withCredentials: true,
    })

    const messages = res?.data?.messages || []

    if (dispatch) {
      const { setMessages } = await import("../redux/messageSlice")
      dispatch(setMessages(messages))
    }

    return messages
  } catch (error) {
    console.error("Fetch messages failed", error)
    if (dispatch) {
      const { setMessages } = await import("../redux/messageSlice")
      dispatch(setMessages([]))
    }
    return []
  }
}

export const fetchConversationUsers = async (dispatch) => {
  try {
    const res = await axios.get(`${serverUrl}/api/message/conversations`, {
      withCredentials: true,
    })

    const users = res?.data?.conversationUsers || []

    if (dispatch) {
      const { setConversationUsers } = await import("../redux/messageSlice")
      dispatch(setConversationUsers(users))
    }

    return users
  } catch (error) {
    console.error("Fetch conversations failed", error)
    if (dispatch) {
      const { setConversationUsers } = await import("../redux/messageSlice")
      dispatch(setConversationUsers([]))
    }
    return []
  }
}

export const fetchAllUsers = async (dispatch) => {
  try {
    const res = await axios.get(`${serverUrl}/api/message/allusers`, {
      withCredentials: true,
    })

    const users = res?.data?.users || []

    if (dispatch) {
      const { setAllUsers } = await import("../redux/messageSlice")
      dispatch(setAllUsers(users))
    }

    return users
  } catch (error) {
    console.error("Fetch all users failed", error)
    if (dispatch) {
      const { setAllUsers } = await import("../redux/messageSlice")
      dispatch(setAllUsers([]))
    }
    return []
  }
}

// Backward compatible alias (typo-safe)
export const fatchMessage = fetchMessages