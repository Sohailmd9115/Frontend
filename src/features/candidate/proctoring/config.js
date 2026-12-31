// Candidate proctoring switches (set in .env, then restart `npm run dev`).
//   VITE_PROCTORING=off   turns the camera and microphone check off completely (default: on)
//   VITE_RECORDING=on     records the interview video and uploads it to S3 (default: off until the
//                         backend team confirms the S3 recording endpoints, see RECORDING_ENDPOINTS)
export const PROCTORING = import.meta.env.VITE_PROCTORING !== 'off';
export const RECORDING = PROCTORING && import.meta.env.VITE_RECORDING === 'on';
//   VITE_LIVEKIT=off      turns live video (LiveKit) off for candidates and interviewers (default: on)
export const LIVEKIT = PROCTORING && import.meta.env.VITE_LIVEKIT !== 'off';