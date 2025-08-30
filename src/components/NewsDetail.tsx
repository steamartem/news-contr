import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from '../features/store'
import { fetchComments, createComment, deleteComment } from '../features/commentsSlice'
import axios from 'axios'

interface NewsDetailData {
  id: number
  title: string
  content: string
  image_path?: string
  published_at: string
  author?: string
}

const NewsDetail = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  
  const [news, setNews] = useState<NewsDetailData | null>(null)
  const [loading, setLoading] = useState(true)
  const [commentText, setCommentText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  
  const { comments, loading: commentsLoading } = useSelector((state: RootState) => state.comments)
  const currentUser = useSelector((state: RootState) => state.user.currentUser)

  useEffect(() => {
    const fetchNewsDetail = async () => {
      try {
        const response = await axios.get(`/api/news/${id}`)
        setNews(response.data)
      } catch (error) {
        console.error('Ошибка загрузки новости:', error)
        navigate('/')
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchNewsDetail()
      dispatch(fetchComments(parseInt(id)))
    }
  }, [id, dispatch, navigate])

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!commentText.trim() || !currentUser) return

    setSubmitting(true)
    
    try {
      await dispatch(createComment({
        text: commentText.trim(),
        news_id: parseInt(id!),
        username: currentUser.username
      })).unwrap()
      
      setCommentText('')
    } catch (error) {
      alert('Ошибка при добавлении комментария')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteComment = async (commentId: number) => {
    if (window.confirm('Удалить комментарий?')) {
      try {
        await dispatch(deleteComment(commentId)).unwrap()
      } catch (error) {
        alert('Ошибка при удалении комментария')
      }
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="text-center" style={{ padding: '80px 0' }}>
        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">Загрузка...</span>
        </div>
        <p className="mt-3 text-muted">Загружаем новость...</p>
      </div>
    )
  }

  if (!news) {
    return (
      <div className="alert alert-danger" role="alert" style={{
        borderRadius: '12px',
        border: 'none',
        background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
        color: 'white',
        padding: '20px',
        margin: '20px 0'
      }}>
        <strong> Ошибка:</strong> Новость не найдена
      </div>
    )
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="row justify-content-center">
        <div className="col-lg-10">
          <div className="mb-4">
            <button 
              className="btn"
              onClick={() => navigate('/')}
              style={{
                background: 'rgba(108, 117, 125, 0.1)',
                border: '2px solid #6c757d',
                color: '#6c757d',
                padding: '10px 20px',
                borderRadius: '20px',
                fontWeight: '500',
                fontSize: '14px',
                transition: 'all 0.3s ease'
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
              ← Назад к новостям
            </button>
          </div>

          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
            border: '1px solid rgba(0,0,0,0.05)',
            marginBottom: '40px'
          }}>
            <h1 style={{
              fontSize: '36px',
              fontWeight: '700',
              color: '#2c3e50',
              marginBottom: '20px',
              lineHeight: '1.3'
            }}>
              {news.title}
            </h1>
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '30px',
              padding: '16px',
              background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
              borderRadius: '12px',
              border: '1px solid #e9ecef'
            }}>
              <span style={{
                color: '#667eea',
                fontWeight: '600',
                marginRight: '20px'
              }}>
                👤 {news.author || 'Аноним'}
              </span>
              <span style={{
                color: '#6c757d',
                fontSize: '14px'
              }}>
                📅 {formatDate(news.published_at)}
              </span>
            </div>

            {news.image_path && (
              <div style={{
                marginBottom: '30px',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: '0 8px 30px rgba(0,0,0,0.1)'
              }}>
                <img 
                  src={news.image_path} 
                  className="img-fluid" 
                  alt={news.title}
                  style={{ 
                    width: '100%',
                    maxHeight: '500px',
                    objectFit: 'cover'
                  }}
                />
              </div>
            )}

            <div style={{
              fontSize: '18px',
              lineHeight: '1.8',
              color: '#2c3e50',
              padding: '20px',
              background: '#f8f9fa',
              borderRadius: '12px',
              border: '1px solid #e9ecef'
            }}>
              {news.content}
            </div>
          </div>

          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
            border: '1px solid rgba(0,0,0,0.05)'
          }}>
            <h3 style={{
              fontSize: '28px',
              fontWeight: '600',
              color: '#2c3e50',
              marginBottom: '30px',
              display: 'flex',
              alignItems: 'center'
            }}>
               Комментарии
              <span style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '16px',
                marginLeft: '12px'
              }}>
                {comments.length}
              </span>
            </h3>
            
            {currentUser ? (
              <form onSubmit={handleSubmitComment} style={{ marginBottom: '40px' }}>
                <div style={{ marginBottom: '16px' }}>
                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Написать комментарий..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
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
                  />
                </div>
                <button
                  type="submit"
                  className="btn"
                  disabled={submitting || !commentText.trim()}
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none',
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: '20px',
                    fontWeight: '600',
                    fontSize: '14px',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
                  }}
                  onMouseEnter={(e) => {
                    if (!submitting && commentText.trim()) {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.6)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!submitting && commentText.trim()) {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                    }
                  }}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Отправка...
                    </>
                  ) : (
                    ' Отправить'
                  )}
                </button>
              </form>
            ) : (
              <div style={{
                background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                border: '1px solid #90caf9',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '40px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>🔒</div>
                <p style={{ margin: '0', color: '#ffffff', fontWeight: '600' }}>
                  Войдите в систему, чтобы оставить комментарий
                </p>
              </div>
            )}

            {commentsLoading ? (
              <div className="text-center" style={{ padding: '40px 0' }}>
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Загрузка комментариев...</span>
                </div>
                <p className="mt-3 text-muted">Загружаем комментарии...</p>
              </div>
            ) : comments.length === 0 ? (
              <div className="text-center" style={{ padding: '40px 0' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px', opacity: '0.5' }}>
                  💬
                </div>
                <p style={{ color: '#ffffff', fontSize: '16px', margin: '0', fontWeight: '500' }}>
                  Комментариев пока нет. Будьте первым!
                </p>
              </div>
            ) : (
              <div>
                {comments.map((comment) => (
                  <div key={comment.id} style={{
                    background: '#f8f9fa',
                    borderRadius: '16px',
                    padding: '24px',
                    marginBottom: '20px',
                    border: '1px solid #e9ecef',
                    transition: 'all 0.3s ease'
                  }} onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.1)';
                  }} onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: '1' }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          marginBottom: '12px'
                        }}>
                          <span style={{
                            color: '#667eea',
                            fontWeight: '600',
                            fontSize: '16px',
                            marginRight: '12px'
                          }}>
                            👤 {comment.author || 'Аноним'}
                          </span>
                          <span style={{
                            color: '#6c757d',
                            fontSize: '13px'
                          }}>
                             {formatDate(comment.created_at)}
                          </span>
                        </div>
                        <p style={{
                          color: '#2c3e50',
                          fontSize: '16px',
                          lineHeight: '1.6',
                          margin: '0'
                        }}>
                          {comment.text}
                        </p>
                      </div>
                      
                      {currentUser && (
                        <button
                          className="btn"
                          onClick={() => handleDeleteComment(comment.id)}
                          style={{
                            background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
                            border: 'none',
                            color: 'white',
                            padding: '6px 12px',
                            borderRadius: '15px',
                            fontWeight: '500',
                            fontSize: '12px',
                            transition: 'all 0.3s ease',
                            marginLeft: '16px'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 4px 15px rgba(255, 107, 107, 0.4)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = 'none';
                          }}
                        >
                          🗑 Удалить
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default NewsDetail
