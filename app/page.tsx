'use client'

import { useState, useEffect } from 'react'
import { 
  Cpu, HardDrive, MemoryStick, Activity, 
  Folder, File, Trash2, RefreshCw, Server,
  Terminal, AlertCircle, ChevronRight, Home,
  ArrowLeft, X, Play
} from 'lucide-react'

const API_URL = 'http://82.25.112.179:3003/api'

export default function VPSDashboard() {
  const [metrics, setMetrics] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [files, setFiles] = useState<any[]>([])
  const [currentPath, setCurrentPath] = useState('/root/clawd')
  const [activeTab, setActiveTab] = useState<'overview' | 'files' | 'terminal'>('overview')
  const [terminalInput, setTerminalInput] = useState('')
  const [terminalOutput, setTerminalOutput] = useState<string[]>([
    'Bienvenue sur le terminal VPS',
    'Commandes disponibles: ls, pwd, df, free, ps, cat, head, tail',
    ''
  ])

  useEffect(() => {
    fetchMetrics()
    const interval = setInterval(fetchMetrics, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (activeTab === 'files') {
      fetchFiles()
    }
  }, [activeTab, currentPath])

  const fetchMetrics = async () => {
    try {
      const res = await fetch(`${API_URL}/metrics/current`)
      const data = await res.json()
      setMetrics(data)
      setError('')
    } catch (e) {
      setError('Impossible de se connecter au VPS')
    } finally {
      setLoading(false)
    }
  }

  const fetchFiles = async () => {
    try {
      const res = await fetch(`${API_URL}/files?path=${encodeURIComponent(currentPath)}`)
      const data = await res.json()
      setFiles(data.files || [])
    } catch (e) {
      console.error(e)
    }
  }

  const deleteFile = async (filePath: string) => {
    if (!confirm('Supprimer ' + filePath + ' ?')) return
    try {
      await fetch(`${API_URL}/files`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: filePath })
      })
      fetchFiles()
    } catch (e) {
      alert('Erreur lors de la suppression')
    }
  }

  const runCommand = async () => {
    if (!terminalInput.trim()) return
    const cmd = terminalInput.trim()
    setTerminalOutput(prev => [...prev, `root@vps:~$ ${cmd}`])
    
    try {
      const res = await fetch(`${API_URL}/terminal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: cmd })
      })
      const data = await res.json()
      setTerminalOutput(prev => [...prev, data.output || data.error || ''])
    } catch (e) {
      setTerminalOutput(prev => [...prev, 'Erreur de connexion'])
    }
    setTerminalInput('')
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
    return (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <Server className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">VPS Dashboard</h1>
                <p className="text-sm text-gray-500">82.25.112.179 {error ? '• Déconnecté' : '• En ligne'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={fetchMetrics} className="p-2 text-gray-500 hover:text-blue-600 transition">
                <RefreshCw className="w-5 h-5" />
              </button>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${error ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {error ? '● Hors ligne' : '● Connecté'}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
        )}

        <div className="flex gap-2 mb-8">
          <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={Activity} label="Vue d'ensemble" />
          <TabButton active={activeTab === 'files'} onClick={() => setActiveTab('files')} icon={Folder} label="Fichiers" />
          <TabButton active={activeTab === 'terminal'} onClick={() => setActiveTab('terminal')} icon={Terminal} label="Terminal" />
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MetricCard icon={Cpu} title="CPU" value={metrics?.cpu.toFixed(1) + '%'} color="blue" percent={metrics?.cpu} loading={loading} />
            <MetricCard icon={MemoryStick} title="RAM" value={metrics?.ram.percent + '%'} sub={`${metrics?.ram.used} / ${metrics?.ram.total} MB`} color="purple" percent={metrics?.ram.percent} loading={loading} />
            <MetricCard icon={HardDrive} title="Disque" value={metrics?.disk.percent + '%'} sub={`${metrics?.disk.used} / ${metrics?.disk.total} GB`} color="green" percent={metrics?.disk.percent} loading={loading} />
            
            <div className="md:col-span-3 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Projets actifs</h2>
              <div className="space-y-3">
                {[
                  { name: 'raccourc.io', url: 'https://raccourcio-338jd1odm-unders-projects-daec5230.vercel.app' },
                  { name: 'facture.moi', url: 'https://facture-gdqahoioy-unders-projects-daec5230.vercel.app' },
                  { name: 'en-maintenance.fr', url: 'https://en-maintenance-39tssgbyz-unders-projects-daec5230.vercel.app' },
                  { name: 'VPS Dashboard', url: 'https://vps-dashboard-2j0lbj93u-unders-projects-daec5230.vercel.app' },
                ].map(p => (
                  <div key={p.name} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full" />
                      <span className="font-medium text-gray-900">{p.name}</span>
                    </div>
                    <a href={p.url} target="_blank" className="text-sm text-blue-600 hover:underline">Voir →</a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'files' && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center gap-2">
              <button onClick={() => setCurrentPath('/root/clawd')} className="p-1 hover:bg-gray-200 rounded"><Home className="w-4 h-4 text-gray-500" /></button>
              {currentPath !== '/root/clawd' && (
                <button onClick={() => setCurrentPath(currentPath.split('/').slice(0, -1).join('/') || '/root/clawd')} className="p-1 hover:bg-gray-200 rounded">
                  <ArrowLeft className="w-4 h-4 text-gray-500" />
                </button>
              )}
              <ChevronRight className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-mono text-gray-600">{currentPath}</span>
            </div>
            <div className="divide-y divide-gray-100">
              {files.length === 0 ? (
                <div className="p-8 text-center text-gray-500">Chargement...</div>
              ) : (
                files.map(f => (
                  <div key={f.path} className="flex items-center p-4 hover:bg-gray-50 group">
                    <div onClick={() => f.isDirectory && setCurrentPath(f.path)} className="flex items-center flex-1 cursor-pointer">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center mr-4">
                        {f.isDirectory ? <Folder className="w-5 h-5 text-yellow-500" /> : <File className="w-5 h-5 text-blue-500" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{f.name}</p>
                        <p className="text-xs text-gray-500">{new Date(f.modified).toLocaleString()}</p>
                      </div>
                      <span className="text-sm text-gray-500 mr-4">{f.isDirectory ? '--' : formatSize(f.size)}</span>
                    </div>
                    <button onClick={() => deleteFile(f.path)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'terminal' && (
          <div className="bg-gray-900 rounded-2xl overflow-hidden">
            <div className="p-3 bg-gray-800 border-b border-gray-700 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-400">Terminal</span>
            </div>
            <div className="p-4 font-mono text-sm text-green-400 h-96 overflow-auto">
              {terminalOutput.map((line, i) => (
                <div key={i} className="whitespace-pre-wrap">{line}</div>
              ))}
              <div className="flex items-center gap-2 mt-2">
                <span className="text-blue-400">root@vps:~$</span>
                <input 
                  type="text" 
                  value={terminalInput}
                  onChange={e => setTerminalInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && runCommand()}
                  className="flex-1 bg-transparent text-white outline-none"
                  placeholder="Tapez une commande..."
                  autoFocus
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function TabButton({ active, onClick, icon: Icon, label }: any) {
  return (
    <button onClick={onClick} className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${active ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>
      <Icon className="w-4 h-4" />
      {label}
    </button>
  )
}

function MetricCard({ icon: Icon, title, value, sub, color, percent, loading }: any) {
  const colors: any = { blue: 'bg-blue-50 text-blue-600', purple: 'bg-purple-50 text-purple-600', green: 'bg-green-50 text-green-600' }
  const barColors: any = { blue: 'bg-blue-600', purple: 'bg-purple-600', green: 'bg-green-600' }
  
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colors[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <span className="text-sm text-gray-500">{title}</span>
      </div>
      {loading ? <div className="h-8 bg-gray-100 rounded animate-pulse" /> : (
        <>
          <div className="text-3xl font-bold text-gray-900">{value}</div>
          {sub && <div className="text-sm text-gray-500 mt-1">{sub}</div>}
          <div className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full ${barColors[color]} rounded-full transition-all duration-500`} style={{ width: `${Math.min(percent || 0, 100)}%` }} />
          </div>
        </>
      )}
    </div>
  )
}
