import asyncio
import uuid
from typing import Dict, Optional, List
from datetime import datetime
from models import User, ChatRoom, ConnectionStatus, Message


class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, User] = {}
        self.waiting_users: List[str] = []
        self.chat_rooms: Dict[str, ChatRoom] = {}
        self.user_rooms: Dict[str, str] = {}  # user_id -> room_id

    async def connect(self, user_id: str, username: Optional[str] = None):
        """Добавляет пользователя в систему"""
        user = User(
            id=user_id,
            username=username,
            status=ConnectionStatus.SEARCHING,
            created_at=datetime.now()
        )
        self.active_connections[user_id] = user
        self.waiting_users.append(user_id)
        
        # Пытаемся найти пару
        await self._try_match_users()
        return user

    async def disconnect(self, user_id: str):
        """Удаляет пользователя из системы"""
        if user_id in self.active_connections:
            del self.active_connections[user_id]
        
        if user_id in self.waiting_users:
            self.waiting_users.remove(user_id)
        
        # Если пользователь был в чате, отключаем собеседника
        if user_id in self.user_rooms:
            room_id = self.user_rooms[user_id]
            await self._close_room(room_id, user_id)

    async def _try_match_users(self):
        """Пытается соединить двух случайных пользователей из очереди"""
        if len(self.waiting_users) >= 2:
            # Берем двух пользователей из начала очереди
            user1_id = self.waiting_users.pop(0)
            user2_id = self.waiting_users.pop(0)
            
            await self._create_chat_room(user1_id, user2_id)

    async def _create_chat_room(self, user1_id: str, user2_id: str):
        """Создает чат-комнату для двух пользователей"""
        room_id = str(uuid.uuid4())
        
        room = ChatRoom(
            id=room_id,
            user1_id=user1_id,
            user2_id=user2_id,
            created_at=datetime.now()
        )
        
        self.chat_rooms[room_id] = room
        self.user_rooms[user1_id] = room_id
        self.user_rooms[user2_id] = room_id
        
        # Обновляем статусы пользователей
        if user1_id in self.active_connections:
            self.active_connections[user1_id].status = ConnectionStatus.CONNECTED
            self.active_connections[user1_id].connected_to = user2_id
        
        if user2_id in self.active_connections:
            self.active_connections[user2_id].status = ConnectionStatus.CONNECTED
            self.active_connections[user2_id].connected_to = user1_id

    async def _close_room(self, room_id: str, disconnected_user_id: str):
        """Закрывает чат-комнату и уведомляет второго пользователя"""
        if room_id in self.chat_rooms:
            room = self.chat_rooms[room_id]
            room.is_active = False
            
            # Определяем кто остался в чате
            other_user_id = room.user2_id if room.user1_id == disconnected_user_id else room.user1_id
            
            # Обновляем статус оставшегося пользователя
            if other_user_id in self.active_connections:
                self.active_connections[other_user_id].status = ConnectionStatus.SEARCHING
                self.active_connections[other_user_id].connected_to = None
                self.waiting_users.append(other_user_id)
                # Удаляем связь с комнатой
                if other_user_id in self.user_rooms:
                    del self.user_rooms[other_user_id]
            
            # Удаляем связь отключившегося пользователя
            if disconnected_user_id in self.user_rooms:
                del self.user_rooms[disconnected_user_id]
            
            # Удаляем комнату
            del self.chat_rooms[room_id]

    async def add_message(self, user_id: str, content: str) -> Optional[Message]:
        """Добавляет сообщение в чат"""
        if user_id not in self.user_rooms:
            return None
        
        room_id = self.user_rooms[user_id]
        if room_id not in self.chat_rooms:
            return None
        
        room = self.chat_rooms[room_id]
        message = Message(
            id=str(uuid.uuid4()),
            user_id=user_id,
            content=content,
            timestamp=datetime.now()
        )
        
        room.messages.append(message)
        return message

    async def get_room_messages(self, room_id: str) -> List[Message]:
        """Возвращает сообщения из комнаты"""
        if room_id in self.chat_rooms:
            return self.chat_rooms[room_id].messages
        return []

    async def next_chat(self, user_id: str):
        """Переключает пользователя на следующий чат"""
        if user_id in self.user_rooms:
            room_id = self.user_rooms[user_id]
            await self._close_room(room_id, user_id)
        
        # Добавляем пользователя обратно в очередь поиска
        if user_id in self.active_connections:
            self.active_connections[user_id].status = ConnectionStatus.SEARCHING
            self.active_connections[user_id].connected_to = None
        
        if user_id not in self.waiting_users:
            self.waiting_users.append(user_id)
        
        await self._try_match_users()

    def get_user_status(self, user_id: str) -> Optional[User]:
        """Возвращает статус пользователя"""
        return self.active_connections.get(user_id)

    def get_room_by_user(self, user_id: str) -> Optional[ChatRoom]:
        """Возвращает комнату пользователя"""
        if user_id in self.user_rooms:
            return self.chat_rooms.get(self.user_rooms[user_id])
        return None