from pydantic import BaseModel
from typing import Optional, Dict, Any
from enum import Enum
import uuid
from datetime import datetime


class ConnectionStatus(str, Enum):
    SEARCHING = "searching"
    CONNECTED = "connected"
    DISCONNECTED = "disconnected"


class User(BaseModel):
    id: str
    username: Optional[str] = None
    status: ConnectionStatus = ConnectionStatus.SEARCHING
    connected_to: Optional[str] = None
    created_at: datetime


class Message(BaseModel):
    id: str
    user_id: str
    content: str
    timestamp: datetime


class ChatRoom(BaseModel):
    id: str
    user1_id: str
    user2_id: str
    messages: list[Message] = []
    created_at: datetime
    is_active: bool = True