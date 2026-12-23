import captureSound from "../assets/captureSound.mp3";
import notifySound from "../assets/notifySound.mp3";

const SOUNDS = { move: [captureSound, 0.35], capture: [captureSound, 0.9], end: [notifySound, 0.6] };

export const playSound = (name) => {
  const [file, volume] = SOUNDS[name];
  const audio = new Audio(file);
  audio.volume = volume;
  audio.play().catch(() => {}); // Browsers block sound until the first click
};
