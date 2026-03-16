export type useWebRTCProps = {
  localStream: MediaStream;
  remoteVideoRef: React.RefObject<HTMLVideoElement | null>;
}