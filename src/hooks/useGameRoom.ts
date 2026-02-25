import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";
import {
  createInitialGameState,
  getMovesForPiece,
  applyMove,
  checkWinner,
  type GameState,
  type Position,
  type PieceColor,
  type Board,
} from "@/lib/checkers";
import type { ChatMessage } from "@/components/game/GameChat";

interface RoomPlayer {
  username: string;
  color: PieceColor;
}

interface UseGameRoomReturn {
  gameState: GameState;
  playerColor: PieceColor | null;
  players: RoomPlayer[];
  chatMessages: ChatMessage[];
  roomId: string;
  isConnected: boolean;
  opponentDisconnected: boolean;
  handleCellClick: (pos: Position) => void;
  sendChatMessage: (text: string) => void;
  restartGame: () => void;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
}

export function useGameRoom(roomId: string, username: string, isBotGame = false): UseGameRoomReturn {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState());
  const [playerColor, setPlayerColor] = useState<PieceColor | null>(isBotGame ? 'white' : null);
  const [players, setPlayers] = useState<RoomPlayer[]>(isBotGame ? [{ username, color: 'white' }] : []);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(isBotGame);
  const [opponentDisconnected, setOpponentDisconnected] = useState(false);
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (isBotGame) return;

    const channel = supabase.channel(`room-${roomId}`, {
      config: { presence: { key: username } },
    });

    channelRef.current = channel;

    channel.on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState();
      const usernames = Object.keys(state);
      const newPlayers: RoomPlayer[] = usernames.map((name, i) => ({
        username: name,
        color: (i === 0 ? 'white' : 'black') as PieceColor,
      }));
      setPlayers(newPlayers);
      const me = newPlayers.find(p => p.username === username);
      if (me) setPlayerColor(me.color);
      if (newPlayers.length < 2 && players.length >= 2) setOpponentDisconnected(true);
    });

    channel.on('broadcast', { event: 'game-move' }, ({ payload }) => {
      if (payload) {
        setGameState(prev => ({
          ...prev,
          board: payload.board as Board,
          currentTurn: payload.currentTurn as PieceColor,
          winner: payload.winner as PieceColor | null,
          selectedPiece: null,
          validMoves: [],
          moveHistory: payload.moveHistory || prev.moveHistory,
        }));
      }
    });

    channel.on('broadcast', { event: 'chat-message' }, ({ payload }) => {
      if (payload) setChatMessages(prev => [...prev, payload as ChatMessage]);
    });

    channel.on('broadcast', { event: 'game-restart' }, () => {
      setGameState(createInitialGameState());
    });

    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        setIsConnected(true);
        await channel.track({ username });
      }
    });

    return () => { channel.unsubscribe(); };
  }, [roomId, username, isBotGame]);

  const handleCellClick = useCallback((pos: Position) => {
    if (!playerColor || gameState.winner) return;
    if (gameState.currentTurn !== playerColor) return;

    const { board, selectedPiece, validMoves } = gameState;

    if (selectedPiece && validMoves.length > 0) {
      const move = validMoves.find(m => m.to.row === pos.row && m.to.col === pos.col);
      if (move) {
        const newBoard = applyMove(board, move);
        const nextTurn: PieceColor = playerColor === 'white' ? 'black' : 'white';
        const winner = checkWinner(newBoard, playerColor);
        const newHistory = [...gameState.moveHistory, { from: move.from, to: move.to }];

        const newState = { board: newBoard, currentTurn: nextTurn, winner, moveHistory: newHistory };

        setGameState(prev => ({ ...prev, ...newState, selectedPiece: null, validMoves: [] }));

        if (!isBotGame) {
          channelRef.current?.send({ type: 'broadcast', event: 'game-move', payload: newState });
        }
        return;
      }
    }

    const piece = board[pos.row][pos.col];
    if (piece && piece.color === playerColor) {
      const moves = getMovesForPiece(board, pos, playerColor);
      setGameState(prev => ({ ...prev, selectedPiece: pos, validMoves: moves }));
    } else {
      setGameState(prev => ({ ...prev, selectedPiece: null, validMoves: [] }));
    }
  }, [gameState, playerColor, isBotGame]);

  const sendChatMessage = useCallback((text: string) => {
    const msg: ChatMessage = { id: `${Date.now()}-${Math.random()}`, username, text, timestamp: Date.now() };
    setChatMessages(prev => [...prev, msg]);
    channelRef.current?.send({ type: 'broadcast', event: 'chat-message', payload: msg });
  }, [username]);

  const restartGame = useCallback(() => {
    setGameState(createInitialGameState());
    if (!isBotGame) {
      channelRef.current?.send({ type: 'broadcast', event: 'game-restart', payload: {} });
    }
  }, [isBotGame]);

  return {
    gameState, playerColor, players, chatMessages, roomId, isConnected, opponentDisconnected,
    handleCellClick, sendChatMessage, restartGame, setGameState,
  };
}
