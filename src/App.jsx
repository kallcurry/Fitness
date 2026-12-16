import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Workout from './pages/Workout'
import Library from './pages/Library'
import ActionDetail from './pages/ActionDetail'
import Progress from './pages/Progress'
import Profile from './pages/Profile'
import SmartPlan from './pages/SmartPlan'
import FormCoach from './pages/FormCoach'
import BodyFat from './pages/BodyFat'
import Community from './pages/Community'

const TABS = [
  { id: 'home', name: '今日', icon: '☀️' },
  { id: 'workout', name: '训练', icon: '🏋️' },
  { id: 'library', name: '动作库', icon: '📚' },
  { id: 'progress', name: '进度', icon: '📈' },
  { id: 'profile', name: '我的', icon: '👤' },
  { id: 'plan', name: '计划', icon: '📋' },
  { id: 'coach', name: 'AI纠错', icon: '🤖' },
  { id: 'bodyfat', name: '体脂', icon: '⚖️' },
  { id: 'community', name: '社区', icon: '💬' },
]

export default function App() {
  const navigate = useNavigate()
  const location = useLocation()

  const activeTab = TABS.find(t => location.pathname.startsWith('/' + t.id))?.id
  const isDetail = location.pathname.startsWith('/action/')

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col">
      <main className="flex-1 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/workout" element={<Workout />} />
          <Route path="/library" element={<Library />} />
          <Route path="/action/:id" element={<ActionDetail />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/plan" element={<SmartPlan />} />
          <Route path="/coach" element={<FormCoach />} />
          <Route path="/bodyfat" element={<BodyFat />} />
          <Route path="/community" element={<Community />} />
        </Routes>
      </main>
      {!isDetail && (
        <nav className="sticky bottom-0 bg-card/95 backdrop-blur border-t border-white/5">
          <div className="flex py-2 gap-1 overflow-x-auto px-1 [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => navigate('/' + t.id)}
                className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl shrink-0 transition-colors ${
                  activeTab === t.id ? 'text-primary' : 'text-t2'
                }`}
              >
                <span className="text-lg">{t.icon}</span>
                <span className="text-[10px] font-medium">{t.name}</span>
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  )
}
