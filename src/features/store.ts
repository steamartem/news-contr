import { configureStore } from '@reduxjs/toolkit'
import newsReducer from './newsSlice'
import commentsReducer from './commentsSlice'
import userReducer from './userSlice'

export const store = configureStore({
  reducer: {
    news: newsReducer,
    comments: commentsReducer,
    user: userReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
