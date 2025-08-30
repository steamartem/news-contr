import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import axios from 'axios'

export interface News {
  id: number
  title: string
  content: string
  image_path?: string
  published_at: string
  author?: string
}

interface NewsState {
  news: News[]
  loading: boolean
  error: string | null
}

const initialState: NewsState = {
  news: [],
  loading: false,
  error: null
}

export const fetchNews = createAsyncThunk('news/fetchNews', async () => {
  const response = await axios.get('/api/news')
  return response.data
})

export const createNews = createAsyncThunk('news/createNews', async (formData: FormData) => {
  const response = await axios.post('/api/news', formData)
  return response.data
})

export const deleteNews = createAsyncThunk('news/deleteNews', async (id: number) => {
  await axios.delete(`/api/news/${id}`)
  return id
})

const newsSlice = createSlice({
  name: 'news',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNews.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchNews.fulfilled, (state, action: PayloadAction<News[]>) => {
        state.loading = false
        state.news = action.payload
      })
      .addCase(fetchNews.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Ошибка загрузки новостей'
      })
      .addCase(createNews.fulfilled, (state, action: PayloadAction<News>) => {
        state.news.unshift(action.payload)
      })
      .addCase(deleteNews.fulfilled, (state, action: PayloadAction<number>) => {
        state.news = state.news.filter(news => news.id !== action.payload)
      })
  }
})

export default newsSlice.reducer
