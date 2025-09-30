from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uuid
import json
from typing import Dict
from manager import ConnectionManager
from models import User, Message

app = FastAPI(title="Chat Roulette API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

manager = ConnectionManager()

# WebSocket соединения
active_websockets: Dict[str, WebSocket] = {}


@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    await websocket.accept()
    active_websockets[user_id] = websocket
    
    try:
        # Подключаем пользователя
        user = await manager.connect(user_id)
        
        # Отправляем статус
        await websocket.send_json({
            "type": "status",
            "status": user.status,
            "connected_to": user.connected_to
        })
        
        while True:
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            if message_data["type"] == "message":
                # Отправляем сообщение
                message = await manager.add_message(user_id, message_data["content"])
                if message:
                    # Отправляем сообщение собеседнику
                    room = manager.get_room_by_user(user_id)
                    if room:
                        other_user_id = room.user2_id if room.user1_id == user_id else room.user1_id
                        if other_user_id in active_websockets:
                            await active_websockets[other_user_id].send_json({
                                "type": "message",
                                "content": message_data["content"],
                                "user_id": user_id,
                                "timestamp": message.timestamp.isoformat()
                            })
            
            elif message_data["type"] == "next":
                # Запрос на следующий чат
                await manager.next_chat(user_id)
                await websocket.send_json({
                    "type": "status",
                    "status": "searching",
                    "message": "Поиск нового собеседника..."
                })
                
    except WebSocketDisconnect:
        pass
    except Exception as e:
        print(f"WebSocket error: {e}")
    finally:
        # Очистка при отключении
        if user_id in active_websockets:
            del active_websockets[user_id]
        await manager.disconnect(user_id)


# REST API endpoints
@app.post("/users/", response_model=User)
async def create_user(username: str = None):
    """Создает нового пользователя"""
    user_id = str(uuid.uuid4())
    user = await manager.connect(user_id, username)
    return user


@app.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str):
    """Возвращает информацию о пользователе"""
    user = manager.get_user_status(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@app.post("/users/{user_id}/next")
async def next_chat(user_id: str):
    """Переключает на следующего собеседника"""
    await manager.next_chat(user_id)
    return {"message": "Searching for next chat partner"}


@app.get("/users/{user_id}/messages")
async def get_messages(user_id: str):
    """Возвращает историю сообщений текущего чата"""
    room = manager.get_room_by_user(user_id)
    if not room:
        return {"messages": []}
    
    messages = await manager.get_room_messages(room.id)
    return {"messages": messages}


@app.delete("/users/{user_id}")
async def delete_user(user_id: str):
    """Удаляет пользователя"""
    await manager.disconnect(user_id)
    return {"message": "User disconnected"}


@app.get("/stats")
async def get_stats():
    """Возвращает статистику сервера"""
    return {
        "active_users": len(manager.active_connections),
        "waiting_users": len(manager.waiting_users),
        "active_chats": len(manager.chat_rooms),
        "total_connections": len(manager.active_connections)
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)