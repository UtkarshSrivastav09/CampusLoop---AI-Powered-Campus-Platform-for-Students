import { createSlice } from "@reduxjs/toolkit";


const userSlice = createSlice({
    name :"user",
    initialState:{
        userData:null,
        // Distinguishes "still checking the session cookie" from
        // "checked, and definitely logged out" — avoids flashing the
        // login page / protected content on a hard refresh.
        authChecked:false
    },
    reducers:{
        setUserData:(state,action)=>{
            state.userData = action.payload
            state.authChecked = true
        },
        setAuthChecked:(state,action)=>{
            state.authChecked = action.payload ?? true
        }
    }
})

export const {setUserData,setAuthChecked}= userSlice.actions
export default userSlice.reducer
