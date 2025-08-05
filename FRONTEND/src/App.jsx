import React, { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(false)
  const [currentView, setCurrentView] = useState('home')
  const [selectedPost, setSelectedPost] = useState(null)
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    adminCode: ''
  })
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  })
  const [blogForm, setBlogForm] = useState({
    title: '',
    content: ''
  })

  const API_BASE = 'http://localhost:5000'

  // Check if user is logged in on app start
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      // You might want to validate the token with your backend
      setUser(JSON.parse(localStorage.getItem('user')))
    }
  }, [])

  // Fetch posts when user is logged in
  useEffect(() => {
    if (user) {
      fetchPosts()
    }
  }, [user])

  const fetchPosts = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${API_BASE}/api/posts`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setPosts(data)
      }
    } catch (error) {
      console.error('Error fetching posts:', error)
    }
    setLoading(false)
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })
      if (response.ok) {
        const data = await response.json()
        alert('Registration successful! Please login.')
        setFormData({ username: '', email: '', password: '', adminCode: '' })
        setCurrentView('login')
      } else {
        const error = await response.json()
        alert(error.message || 'Registration failed')
      }
    } catch (error) {
      alert('Registration failed')
    }
    setLoading(false)
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginData)
      })
      if (response.ok) {
        const data = await response.json()
        localStorage.setItem('token', data.tokens[data.tokens.length - 1].token)
        localStorage.setItem('user', JSON.stringify(data))
        setUser(data)
        setLoginData({ email: '', password: '' })
        setCurrentView('home')
      } else {
        const error = await response.json()
        alert(error.message || 'Login failed')
      }
    } catch (error) {
      alert('Login failed')
    }
    setLoading(false)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setPosts([])
    setCurrentView('home')
  }

  const handleCreatePost = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${API_BASE}/api/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(blogForm)
      })
      if (response.ok) {
        const newPost = await response.json()
        setPosts([...posts, newPost])
        setBlogForm({ title: '', content: '' })
        setCurrentView('home')
        alert('Post created successfully!')
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to create post')
      }
    } catch (error) {
      alert('Failed to create post')
    }
    setLoading(false)
  }

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return
    
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${API_BASE}/api/posts/${postId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        setPosts(posts.filter(post => post._id !== postId))
        alert('Post deleted successfully!')
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to delete post')
      }
    } catch (error) {
      alert('Failed to delete post')
    }
    setLoading(false)
  }

  const viewPost = async (slug) => {
    try {
      const response = await fetch(`${API_BASE}/api/posts/${slug}`)
      if (response.ok) {
        const post = await response.json()
        setSelectedPost(post)
        setCurrentView('post')
      }
    } catch (error) {
      alert('Failed to load post')
    }
  }

  const renderHome = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-serif font-bold text-brown-900 mb-6">
          Welcome to
          <span className="block text-brown-600">Blog Platform</span>
        </h1>
        <p className="text-xl text-brown-700 mb-8 max-w-3xl mx-auto">
          Share your thoughts and stories with the world. A beautiful platform for bloggers and readers alike.
        </p>
        {!user && (
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => setCurrentView('login')}
              className="bg-brown-600 hover:bg-brown-700 text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200 shadow-lg hover:shadow-xl"
            >
              Login
            </button>
            <button 
              onClick={() => setCurrentView('register')}
              className="border-2 border-brown-600 text-brown-600 hover:bg-brown-600 hover:text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200"
            >
              Register
            </button>
          </div>
        )}
      </div>

      {user && (
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-serif font-bold text-brown-900">Recent Posts</h2>
            {user.isAdmin && (
              <button 
                onClick={() => setCurrentView('create')}
                className="bg-brown-600 hover:bg-brown-700 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200"
              >
                Create New Post
              </button>
            )}
          </div>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brown-600"></div>
            </div>
          ) : posts.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <div key={post._id} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 border border-brown-200">
                  <h3 className="text-xl font-serif font-semibold text-brown-900 mb-3">{post.title}</h3>
                  <p className="text-brown-700 mb-4 line-clamp-3">
                    {post.content.substring(0, 150)}...
                  </p>
                  <div className="flex justify-between items-center">
                    <button 
                      onClick={() => viewPost(post.slug)}
                      className="text-brown-600 hover:text-brown-800 font-medium transition-colors"
                    >
                      Read More
                    </button>
                    {user.isAdmin && (
                      <button 
                        onClick={() => handleDeletePost(post._id)}
                        className="text-red-600 hover:text-red-800 font-medium transition-colors"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-brown-700 text-lg">No posts found. {user.isAdmin && 'Create your first post!'}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )

  const renderLogin = () => (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="bg-white rounded-xl p-8 shadow-lg border border-brown-200">
        <h2 className="text-3xl font-serif font-bold text-brown-900 mb-6 text-center">Login</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-brown-700 font-medium mb-2">Email</label>
            <input
              type="email"
              value={loginData.email}
              onChange={(e) => setLoginData({...loginData, email: e.target.value})}
              className="w-full px-4 py-2 border border-brown-300 rounded-lg focus:ring-2 focus:ring-brown-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-brown-700 font-medium mb-2">Password</label>
            <input
              type="password"
              value={loginData.password}
              onChange={(e) => setLoginData({...loginData, password: e.target.value})}
              className="w-full px-4 py-2 border border-brown-300 rounded-lg focus:ring-2 focus:ring-brown-500 focus:border-transparent"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brown-600 hover:bg-brown-700 text-white py-3 rounded-lg font-medium transition-colors duration-200 disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="text-center mt-4 text-brown-700">
          Don't have an account?{' '}
          <button 
            onClick={() => setCurrentView('register')}
            className="text-brown-600 hover:text-brown-800 font-medium"
          >
            Register here
          </button>
        </p>
      </div>
    </div>
  )

  const renderRegister = () => (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="bg-white rounded-xl p-8 shadow-lg border border-brown-200">
        <h2 className="text-3xl font-serif font-bold text-brown-900 mb-6 text-center">Register</h2>
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-brown-700 font-medium mb-2">Username</label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              className="w-full px-4 py-2 border border-brown-300 rounded-lg focus:ring-2 focus:ring-brown-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-brown-700 font-medium mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-4 py-2 border border-brown-300 rounded-lg focus:ring-2 focus:ring-brown-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-brown-700 font-medium mb-2">Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full px-4 py-2 border border-brown-300 rounded-lg focus:ring-2 focus:ring-brown-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-brown-700 font-medium mb-2">Admin Code (Optional)</label>
            <input
              type="password"
              value={formData.adminCode}
              onChange={(e) => setFormData({...formData, adminCode: e.target.value})}
              className="w-full px-4 py-2 border border-brown-300 rounded-lg focus:ring-2 focus:ring-brown-500 focus:border-transparent"
              placeholder="Leave empty for regular user"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brown-600 hover:bg-brown-700 text-white py-3 rounded-lg font-medium transition-colors duration-200 disabled:opacity-50"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="text-center mt-4 text-brown-700">
          Already have an account?{' '}
          <button 
            onClick={() => setCurrentView('login')}
            className="text-brown-600 hover:text-brown-800 font-medium"
          >
            Login here
          </button>
        </p>
      </div>
    </div>
  )

  const renderCreatePost = () => (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-xl p-8 shadow-lg border border-brown-200">
        <h2 className="text-3xl font-serif font-bold text-brown-900 mb-6">Create New Post</h2>
        <form onSubmit={handleCreatePost} className="space-y-6">
          <div>
            <label className="block text-brown-700 font-medium mb-2">Title</label>
            <input
              type="text"
              value={blogForm.title}
              onChange={(e) => setBlogForm({...blogForm, title: e.target.value})}
              className="w-full px-4 py-3 border border-brown-300 rounded-lg focus:ring-2 focus:ring-brown-500 focus:border-transparent text-lg"
              required
            />
          </div>
          <div>
            <label className="block text-brown-700 font-medium mb-2">Content (Markdown supported)</label>
            <textarea
              value={blogForm.content}
              onChange={(e) => setBlogForm({...blogForm, content: e.target.value})}
              className="w-full px-4 py-3 border border-brown-300 rounded-lg focus:ring-2 focus:ring-brown-500 focus:border-transparent h-64 resize-none"
              required
            />
          </div>
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="bg-brown-600 hover:bg-brown-700 text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Post'}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className="border-2 border-brown-600 text-brown-600 hover:bg-brown-600 hover:text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )

  const renderPost = () => (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-xl p-8 shadow-lg border border-brown-200">
        <button 
          onClick={() => setCurrentView('home')}
          className="text-brown-600 hover:text-brown-800 font-medium mb-6 flex items-center"
        >
          ← Back to Posts
        </button>
        {selectedPost && (
          <div>
            <h1 className="text-4xl font-serif font-bold text-brown-900 mb-4">{selectedPost.title}</h1>
            <div className="prose prose-lg max-w-none text-brown-700" 
                 dangerouslySetInnerHTML={{ __html: selectedPost.html }} />
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-brown-50 to-cream-100">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-brown-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button 
                onClick={() => setCurrentView('home')}
                className="text-2xl font-serif font-bold text-brown-800 hover:text-brown-600 transition-colors"
              >
                Blog Platform
              </button>
            </div>
            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <span className="text-brown-700">
                    Welcome, {user.username} {user.isAdmin && '(Admin)'}
                  </span>
                  <button 
                    onClick={handleLogout}
                    className="text-brown-700 hover:text-brown-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => setCurrentView('login')}
                    className="text-brown-700 hover:text-brown-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    Login
                  </button>
                  <button 
                    onClick={() => setCurrentView('register')}
                    className="bg-brown-600 hover:bg-brown-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    Register
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      {currentView === 'home' && renderHome()}
      {currentView === 'login' && renderLogin()}
      {currentView === 'register' && renderRegister()}
      {currentView === 'create' && renderCreatePost()}
      {currentView === 'post' && renderPost()}
    </div>
  )
}

export default App
