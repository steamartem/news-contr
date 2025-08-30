import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../features/store'
import { setUser, logout } from '../features/userSlice'
import { useState } from 'react'

const Header = () => {
  const dispatch = useDispatch()
  const currentUser = useSelector((state: RootState) => state.user.currentUser)
  const [username, setUsername] = useState('')

  const handleLogin = () => {
    if (username.trim()) {
      dispatch(setUser({ username: username.trim(), role: 'user' }))
      setUsername('')
    }
  }

  const handleLogout = () => {
    dispatch(logout())
  }

  return (
    <nav className="navbar navbar-expand-lg" style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      padding: '16px 0',
      borderBottom: '1px solid rgba(255,255,255,0.1)'
    }}>
      <div className="container">
        <Link className="navbar-brand" to="/" style={{
          fontSize: '28px',
          fontWeight: '700',
          color: '#ffffff',
          textDecoration: 'none',
          textShadow: '0 2px 4px rgba(0,0,0,0.3)',
          transition: 'all 0.3s ease'
        }}>
           Новостной портал
        </Link>
        
        <div className="navbar-nav ms-auto d-flex align-items-center">
          <Link className="nav-link" to="/" style={{
            color: '#ffffff',
            fontWeight: '500',
            margin: '0 16px',
            padding: '8px 16px',
            borderRadius: '8px',
            transition: 'all 0.3s ease',
            textDecoration: 'none'
          }} onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }} onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.transform = 'translateY(0)';
          }}>
             Главная
          </Link>
          <Link className="nav-link" to="/add" style={{
            color: '#ffffff',
            fontWeight: '500',
            margin: '0 16px',
            padding: '8px 16px',
            borderRadius: '8px',
            transition: 'all 0.3s ease',
            textDecoration: 'none'
          }} onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }} onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.transform = 'translateY(0)';
          }}>
            ✏ Добавить новость
          </Link>
          
          {currentUser ? (
            <div className="d-flex align-items-center" style={{ marginLeft: '24px' }}>
              <span style={{
                color: '#ffffff',
                fontWeight: '500',
                marginRight: '16px',
                padding: '8px 16px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '20px',
                fontSize: '14px'
              }}>
                 Привет, {currentUser.username}!
              </span>
              <button 
                className="btn"
                onClick={handleLogout}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: '#ffffff',
                  padding: '8px 20px',
                  borderRadius: '20px',
                  fontWeight: '500',
                  transition: 'all 0.3s ease',
                  fontSize: '14px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                 Выйти
              </button>
            </div>
          ) : (
            <div className="d-flex align-items-center" style={{ marginLeft: '24px' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Ваше имя"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{
                  width: '180px',
                  marginRight: '12px',
                  borderRadius: '20px',
                  border: '1px solid rgba(255,255,255,0.3)',
                  background: 'rgba(255,255,255,0.1)',
                  color: '#ffffff',
                  padding: '8px 16px',
                  fontSize: '14px'
                }}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
              <button 
                className="btn"
                onClick={handleLogin}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: '#ffffff',
                  padding: '8px 20px',
                  borderRadius: '20px',
                  fontWeight: '500',
                  transition: 'all 0.3s ease',
                  fontSize: '14px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                 Войти
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Header
