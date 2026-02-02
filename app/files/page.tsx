'use client'

import { useState, useEffect } from 'react'
import { Folder, File, ArrowLeft, Home, Trash2, Search, RefreshCw } from 'lucide-react'

const API_URL = '/api/proxy?path='

export default function FileExplorer() {
  const [currentPath, setCurrentPath] = useState('/root/clawd')
  const [files, setFiles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadFiles()
  }, [currentPath])

  const loadFiles = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/files?path=${encodeURIComponent(currentPath)}`)
      const data = await res.json()
      setFiles(data.files || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const deleteFile = async (path: string, name: string) => {
    if (!confirm(`Supprimer "${name}" ?`)) return
    try {
      await fetch(`${API_URL}/files`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path })
      })
      loadFiles()
    } catch (e) {
      alert('Erreur lors de la suppression')
    }
  }

  const goBack = () => {
    if (currentPath === '/root/clawd') return
    const parent = currentPath.split('/').slice(0, -1).join('/') || '/root/clawd'
    setCurrentPath(parent)
  }

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
    return (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB'
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Folder className="w-6 h-6" />
            Explorateur de fichiers VPS
          </h1>
        </div>

        {/* Toolbar */}
        <div className="border-b p-3 flex items-center gap-3 bg-gray-50">
          <button 
            onClick={() => setCurrentPath('/root/clawd')}
            className="p-2 hover:bg-gray-200 rounded"
            title="Accueil"
          >
            <Home className="w-5 h-5" />
          </button>
          <button 
            onClick={goBack}
            className="p-2 hover:bg-gray-200 rounded"
            disabled={currentPath === '/root/clawd'}
            title="Retour"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={loadFiles}
            className="p-2 hover:bg-gray-200 rounded"
            title="Actualiser"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          <div className="flex-1 px-3 py-2 bg-white border rounded text-sm font-mono truncate">
            {currentPath}
          </div>
          <div className="flex items-center gap-2 bg-white border rounded px-3 py-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="outline-none text-sm w-40"
            />
          </div>
        </div>

        {/* File List */}
        <div className="divide-y">
          {/* Header row */}
          <div className="flex items-center p-3 bg-gray-100 text-sm font-medium text-gray-600">
            <div className="flex-1">Nom</div>
            <div className="w-32 text-right">Taille</div>
            <div className="w-40 text-right">Modifié</div>
            <div className="w-16"></div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500">Chargement...</div>
          ) : filteredFiles.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              {searchTerm ? 'Aucun fichier trouvé' : 'Dossier vide'}
            </div>
          ) : (
            filteredFiles.map((file) => (
              <div 
                key={file.path}
                className="flex items-center p-3 hover:bg-blue-50 cursor-pointer group"
              >
                <div 
                  className="flex-1 flex items-center gap-3"
                  onClick={() => file.isDirectory && setCurrentPath(file.path)}
                >
                  {file.isDirectory ? (
                    <Folder className="w-5 h-5 text-yellow-500" />
                  ) : (
                    <File className="w-5 h-5 text-blue-500" />
                  )}
                  <span className={file.isDirectory ? 'text-blue-600 font-medium' : ''}>
                    {file.name}
                  </span>
                </div>
                <div className="w-32 text-right text-sm text-gray-500">
                  {file.isDirectory ? '--' : formatSize(file.size)}
                </div>
                <div className="w-40 text-right text-sm text-gray-500">
                  {new Date(file.modified).toLocaleDateString()}
                </div>
                <div className="w-16 text-right">
                  <button
                    onClick={() => deleteFile(file.path, file.name)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-3 text-sm text-gray-500 border-t">
          {filteredFiles.length} élément(s) | {files.filter(f => f.isDirectory).length} dossier(s)
        </div>
      </div>
    </div>
  )
}
