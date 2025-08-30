import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import axios from 'axios'

export interface Comment {
  id: number
  text: string
  news_id: number
  created_at: string
  author?: string
}

interface CommentsState {
  comments: Comment[]
  loading: boolean
  error: string | null
}

const initialState: CommentsState = {
  comments: [],
  loading: false,
  error: null
}

export const fetchComments = createAsyncThunk('comments/fetchComments', async (newsId?: number) => {
  const url = newsId ? `/api/comments?news_id=${newsId}` : '/api/comments'
  const response = await axios.get(url)
  return response.data
})

export const createComment = createAsyncThunk('comments/createComment', async (commentData: {
  text: string
  news_id: number
  username: string
}) => {
  const response = await axios.post('/api/comments', commentData)
  return response.data
})

export const deleteComment = createAsyncThunk('comments/deleteComment', async (id: number) => {
  await axios.delete(`/api/comments/${id}`)
  return id
})

const commentsSlice = createSlice({
  name: 'comments',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchComments.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchComments.fulfilled, (state, action: PayloadAction<Comment[]>) => {
        state.loading = false
        state.comments = action.payload
      })
      .addCase(fetchComments.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Ошибка загрузки комментариев'
      })
      .addCase(createComment.fulfilled, (state, action: PayloadAction<Comment>) => {
        state.comments.unshift(action.payload)
      })
      .addCase(deleteComment.fulfilled, (state, action: PayloadAction<number>) => {
        state.comments = state.comments.filter(comment => comment.id !== action.payload)
      })
  }
})

export default commentsSlice.reducer
