import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { AppDispatch, RootState } from '../features/store'
import { fetchNews, deleteNews } from '../features/newsSlice'
import { News } from '../features/newsSlice'

const NewsList = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { news, loading, error } = useSelector((state: RootState) => state.news)
  const currentUser = useSelector((state: RootState) => state.user.currentUser)

  useEffect(() => {
    dispatch(fetchNews())
  }, [dispatch])

  const handleDelete = (id: number) => {
    if (window.confirm('Вы уверены, что хотите удалить эту новость?')) {
      dispatch(deleteNews(id))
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
      <div className="text-center" style={{ padding: '60px 0' }}>
        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">Загрузка...</span>
        </div>
        <p className="mt-3 text-muted">Загружаем новости...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert" style={{
        borderRadius: '12px',
        border: 'none',
        background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
        color: 'white',
        padding: '20px',
        margin: '20px 0'
      }}>
        <strong> Ошибка:</strong> {error}
      </div>
    )
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="d-flex justify-content-between align-items-center mb-5">
        <div>
          <h1 style={{
            fontSize: '36px',
            fontWeight: '700',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '8px'
          }}>
             Последние новости
          </h1>
          <p className="text-muted" style={{ fontSize: '16px', margin: '0' }}>
            Будьте в курсе всех событий
          </p>
        </div>
        <Link to="/add" className="btn" style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: 'none',
          color: 'white',
          padding: '12px 24px',
          borderRadius: '25px',
          fontWeight: '600',
          fontSize: '16px',
          textDecoration: 'none',
          transition: 'all 0.3s ease',
          boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
        }} onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-3px)';
          e.currentTarget.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.6)';
        }} onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
        }}>
          ✏ Добавить новость
        </Link>
      </div>

      {news.length === 0 ? (
        <div className="text-center" style={{ padding: '80px 0' }}>
          <div style={{
            fontSize: '64px',
            marginBottom: '20px',
            opacity: '0.5'
          }}>

          </div>
                      <h3 style={{ color: '#ffffff', marginBottom: '10px', fontWeight: '600' }}>Новостей пока нет</h3>
          <p style={{ color: '#ffffff', fontSize: '16px', fontWeight: '500' }}>Будьте первым, кто поделится новостью!</p>
        </div>
      ) : (
        <div className="row">
          {news.map((item: News) => (
            <div key={item.id} className="col-md-6 col-lg-4 mb-4">
              <div className="card h-100" style={{
                border: 'none',
                borderRadius: '16px',
                boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
                transition: 'all 0.3s ease',
                overflow: 'hidden'
              }} onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 15px 40px rgba(0,0,0,0.15)';
              }} onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.1)';
              }}>
                {item.image_path ? (
                  <div style={{ position: 'relative', overflow: 'hidden' }}>
                    <img 
                      src={item.image_path} 
                      className="card-img-top" 
                      alt={item.title}
                      style={{ 
                        height: '220px', 
                        objectFit: 'cover',
                        transition: 'transform 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      background: 'rgba(0,0,0,0.7)',
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}>

                    </div>
                  </div>
                ) : (
                  <div 
                    className="card-img-top d-flex align-items-center justify-content-center"
                    style={{ 
                      height: '220px',
                      background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                      color: 'white',
                      fontSize: '48px'
                    }}
                  >

                  </div>
                )}
                
                <div className="card-body" style={{ padding: '24px' }}>
                  <h5 className="card-title" style={{
                    fontSize: '20px',
                    fontWeight: '600',
                    marginBottom: '12px',
                    lineHeight: '1.4',
                    color: '#2c3e50'
                  }}>{item.title}</h5>
                  
                  <div style={{ marginBottom: '16px' }}>
                    <p style={{
                      color: '#667eea',
                      fontSize: '14px',
                      fontWeight: '500',
                      margin: '0 0 4px 0'
                    }}>
                      👤 {item.author || 'Аноним'}
                    </p>
                    <p style={{
                      color: '#6c757d',
                      fontSize: '13px',
                      margin: '0'
                    }}>
                       {formatDate(item.published_at)}
                    </p>
                  </div>
                </div>
                
                <div className="card-footer" style={{
                  background: 'transparent',
                  border: 'none',
                  padding: '0 24px 24px 24px'
                }}>
                  <div className="d-flex justify-content-between align-items-center">
                    <Link 
                      to={`/news/${item.id}`} 
                      className="btn"
                      style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        border: 'none',
                        color: 'white',
                        padding: '10px 20px',
                        borderRadius: '20px',
                        fontWeight: '500',
                        fontSize: '14px',
                        textDecoration: 'none',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                       Читать
                    </Link>
                    
                    {currentUser && (
                      <button
                        className="btn"
                        onClick={() => handleDelete(item.id)}
                        style={{
                          background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
                          border: 'none',
                          color: 'white',
                          padding: '8px 16px',
                          borderRadius: '20px',
                          fontWeight: '500',
                          fontSize: '13px',
                          transition: 'all 0.3s ease'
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
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default NewsList
