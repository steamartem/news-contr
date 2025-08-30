import { Routes, Route } from 'react-router-dom'
import NewsList from './components/NewsList'
import AddNews from './components/AddNews'
import NewsDetail from './components/NewsDetail'
import Header from './components/Header'

function App() {
  return (
    <div className="App">
      <Header />
      <main className="container mt-4">
        <Routes>
          <Route path="/" element={<NewsList />} />
          <Route path="/add" element={<AddNews />} />
          <Route path="/news/:id" element={<NewsDetail />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
