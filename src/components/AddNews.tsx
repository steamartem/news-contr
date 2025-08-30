import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { AppDispatch, RootState } from '../features/store'
import { createNews } from '../features/newsSlice'

const AddNews = () => {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const currentUser = useSelector((state: RootState) => state.user.currentUser)
  
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim() || !content.trim()) {
      alert('Заполните все обязательные поля!')
      return
    }

    if (!currentUser) {
      alert('Сначала войдите в систему!')
      return
    }

    setLoading(true)
    
    try {
      const formData = new FormData()
      formData.append('title', title.trim())
      formData.append('content', content.trim())
      formData.append('username', currentUser.username)
      
      if (image) {
        formData.append('image', image)
      }

      await dispatch(createNews(formData)).unwrap()
      
      setTitle('')
      setContent('')
      setImage(null)
      navigate('/')
    } catch (error) {
      alert('Ошибка при создании новости')
    } finally {
      setLoading(false)
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Размер файла не должен превышать 5MB')
        return
      }
      if (!file.type.startsWith('image/')) {
        alert('Выберите изображение')
        return
      }
      setImage(file)
    }
  }

  if (!currentUser) {
    return (
      <div className="text-center" style={{ padding: '80px 0' }}>
        <div style={{
          fontSize: '64px',
          marginBottom: '20px',
          opacity: '0.5'
        }}>
          🔒
        </div>
        <h2 style={{
          fontSize: '32px',
          fontWeight: '600',
          color: '#2c3e50',
          marginBottom: '16px'
        }}>Добавление новости</h2>
        <p style={{
          color: '#ffffff',
          fontSize: '16px',
          margin: '0',
          fontWeight: '500'
        }}>Для добавления новости необходимо войти в систему</p>
      </div>
    )
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
            border: '1px solid rgba(0,0,0,0.05)'
          }}>
            <div className="text-center mb-5">
              <h2 style={{
                fontSize: '32px',
                fontWeight: '700',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '8px'
              }}>
                 Создать новость
              </h2>
              <p style={{
                color: '#6c757d',
                fontSize: '16px',
                margin: '0'
              }}>
                Поделитесь важной информацией с читателями
              </p>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label htmlFor="title" style={{
                  display: 'block',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#2c3e50',
                  marginBottom: '8px'
                }}>
                   Заголовок *
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={255}
                  style={{
                    border: '2px solid #e9ecef',
                    borderRadius: '12px',
                    padding: '16px',
                    fontSize: '16px',
                    transition: 'all 0.3s ease',
                    background: '#f8f9fa'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea';
                    e.target.style.background = 'white';
                    e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e9ecef';
                    e.target.style.background = '#f8f9fa';
                    e.target.style.boxShadow = 'none';
                  }}
                  placeholder="Введите заголовок новости..."
                />
              </div>

              <div className="mb-4">
                <label htmlFor="content" style={{
                  display: 'block',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#2c3e50',
                  marginBottom: '8px'
                }}>
                   Содержание *
                </label>
                <textarea
                  className="form-control"
                  id="content"
                  rows={10}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  style={{
                    border: '2px solid #e9ecef',
                    borderRadius: '12px',
                    padding: '16px',
                    fontSize: '16px',
                    transition: 'all 0.3s ease',
                    background: '#f8f9fa',
                    resize: 'vertical'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea';
                    e.target.style.background = 'white';
                    e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e9ecef';
                    e.target.style.background = '#f8f9fa';
                    e.target.style.boxShadow = 'none';
                  }}
                  placeholder="Напишите содержание новости..."
                />
              </div>

              <div className="mb-4">
                <label htmlFor="image" style={{
                  display: 'block',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#2c3e50',
                  marginBottom: '8px'
                }}>
                  📸 Изображение (необязательно)
                </label>
                <div style={{
                  border: '2px dashed #e9ecef',
                  borderRadius: '12px',
                  padding: '24px',
                  textAlign: 'center',
                  background: '#f8f9fa',
                  transition: 'all 0.3s ease'
                }} onDragOver={(e) => {
                  e.preventDefault();
                  e.currentTarget.style.borderColor = '#667eea';
                  e.currentTarget.style.background = 'rgba(102, 126, 234, 0.05)';
                }} onDragLeave={(e) => {
                  e.currentTarget.style.borderColor = '#e9ecef';
                  e.currentTarget.style.background = '#f8f9fa';
                }}>
                  <input
                    type="file"
                    className="form-control"
                    id="image"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: '0'
                    }}
                  />
                  <div style={{
                    color: '#6c757d',
                    fontSize: '14px',
                    marginTop: '8px'
                  }}>
                     Максимальный размер: 5MB. Поддерживаемые форматы: JPG, PNG, GIF
                  </div>
                  {image && (
                    <div style={{
                      marginTop: '12px',
                      padding: '8px 16px',
                      background: 'rgba(102, 126, 234, 0.1)',
                      borderRadius: '8px',
                      color: '#667eea',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}>
                       Выбран файл: {image.name}
                    </div>
                  )}
                </div>
              </div>

              <div className="d-flex gap-3 justify-content-center">
                <button
                  type="submit"
                  className="btn"
                  disabled={loading}
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none',
                    color: 'white',
                    padding: '14px 32px',
                    borderRadius: '25px',
                    fontWeight: '600',
                    fontSize: '16px',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                    minWidth: '140px'
                  }}
                  onMouseEnter={(e) => {
                    if (!loading) {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.6)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!loading) {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                    }
                  }}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Сохранение...
                    </>
                  ) : (
                    ' Сохранить'
                  )}
                </button>
                
                <button
                  type="button"
                  className="btn"
                  onClick={() => navigate('/')}
                  style={{
                    background: 'rgba(108, 117, 125, 0.1)',
                    border: '2px solid #6c757d',
                    color: '#6c757d',
                    padding: '14px 32px',
                    borderRadius: '25px',
                    fontWeight: '600',
                    fontSize: '16px',
                    transition: 'all 0.3s ease',
                    minWidth: '140px'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#6c757d';
                    e.currentTarget.style.color = 'white';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(108, 117, 125, 0.1)';
                    e.currentTarget.style.color = '#6c757d';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AddNews
