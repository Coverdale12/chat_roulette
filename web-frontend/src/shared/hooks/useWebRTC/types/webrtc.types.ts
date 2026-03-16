// Базовые типы для WebRTC сигналов
export interface OfferSignal {
  type: 'offer';
  sdp: RTCSessionDescriptionInit;
}

export interface AnswerSignal {
  type: 'answer';
  sdp: RTCSessionDescriptionInit;
}

export interface CandidateSignal {
  type: 'candidate';
  candidate: RTCIceCandidateInit;
}

// Объединенный тип Signal
export type Signal = OfferSignal | AnswerSignal | CandidateSignal;