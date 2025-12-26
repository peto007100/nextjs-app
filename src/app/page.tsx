'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

interface Friend {
  id: number
  nome: string
  segredo: string | null
  temsegredo: boolean
}

export default function Home() {
  const [allFriends, setAllFriends] = useState<Friend[]>([])
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null)
  const [showProgress, setShowProgress] = useState(false)
  const [drawnName, setDrawnName] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAllFriends = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('friends')
      .select('*')
    if (error) {
      setError(error.message)
    } else {
      setAllFriends(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAllFriends()
  }, [])

  const drawSecret = async () => {
    if (!selectedFriend) return

    // Fetch all friends to get available names
    const { data: allFriendsData, error: fetchError } = await supabase
      .from('friends')
      .select('nome, segredo')

    if (fetchError) {
      alert('Erro ao buscar amigos: ' + fetchError.message)
      return
    }

    if (!allFriendsData) return

    // Get taken names: distinct segredo values
    const takenNames = new Set(allFriendsData.map(f => f.segredo).filter(s => s))

    // All names except taken and own
    const availableNames = allFriendsData
      .map(f => f.nome)
      .filter(nome => !takenNames.has(nome) && nome !== selectedFriend.nome)

    if (availableNames.length === 0) {
      alert('Não há amigos secretos disponíveis.')
      return
    }

    // Random pick
    const picked = availableNames[Math.floor(Math.random() * availableNames.length)]

    // Update the friend's row
    const { error: updateError } = await supabase
      .from('friends')
      .update({ segredo: picked, temsegredo: true })
      .eq('id', selectedFriend.id)

    if (updateError) {
      alert('Erro ao salvar: ' + updateError.message)
    } else {
      setDrawnName(picked)
      // Refetch
      fetchAllFriends()
    }
  }

  const viewProgress = () => {
    setShowProgress(true)
  }

  if (loading) return <div className="flex min-h-screen items-center justify-center">Carregando...</div>
  if (error) return <div className="flex min-h-screen items-center justify-center text-red-500">Erro: {error}</div>

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">Amigo Secreto</h1>
        
        {!selectedFriend ? (
          <div className="space-y-4">
            <p className="text-sm font-medium text-gray-700 text-center">Selecione quem você é:</p>
            <div className="grid grid-cols-1 gap-3">
              {allFriends.filter(friend => !friend.temsegredo).map(friend => (
                <button
                  key={friend.id}
                  onClick={() => setSelectedFriend(friend)}
                  className="w-full p-4 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md text-left transition duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <span className="text-lg font-medium text-gray-800">{friend.nome}</span>
                </button>
              ))}
            </div>
          </div>
        ) : drawnName ? (
          <div className="text-center space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-md p-4">
              <p className="text-lg text-gray-700">Seu amigo secreto é:</p>
              <p className="text-2xl font-bold text-green-600">{drawnName}</p>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-4">
            <p className="text-lg text-gray-700">Olá, <span className="font-semibold">{selectedFriend.nome}</span>!</p>
            <button
              onClick={drawSecret}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-md transition duration-200 shadow-md"
            >
              Sortear Amigo Secreto
            </button>
          </div>
        )}

        <div className="mt-6">
          <button
            onClick={viewProgress}
            className="w-full bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-md transition duration-200"
          >
            Ver Progresso do Sorteio
          </button>
        </div>

        {showProgress && (
          <div className="mt-6 bg-gray-50 rounded-md p-4">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Progresso do Sorteio</h2>
            <ul className="space-y-2">
              {allFriends.map(friend => (
                <li key={friend.id} className="flex items-center justify-between py-1">
                  <span className="text-gray-700">{friend.nome}</span>
                  <span className="text-lg">{friend.temsegredo ? '✅' : '❌'}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
