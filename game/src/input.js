// Keyboard and mouse input, kept apart from the game logic so the loop
// only ever asks "what is the player doing right now".
//
//   Space / ArrowUp / W / click ......... jump (or start / restart)
//   ArrowDown / S ....................... duck and slide (hide in a bush)
//   R ................................... restart from an end screen
//   M ................................... mute / unmute
//   P ................................... pause

export function createInput(onJump, onRestart, onToggleMute, onPause) {
  const keys = new Set();
  let ducking = false;

  function press(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') onJump();
    if (code === 'KeyR') onRestart();
    if (code === 'KeyM') onToggleMute();
    if (code === 'KeyP') onPause();
  }

  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) e.preventDefault();
    if (!e.repeat) press(e.code);
    keys.add(e.code);
    ducking = keys.has('ArrowDown') || keys.has('KeyS');
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    ducking = keys.has('ArrowDown') || keys.has('KeyS');
  });
  window.addEventListener('mousedown', () => onJump());
  window.addEventListener('blur', () => {
    keys.clear();
    ducking = false;
  });

  return {
    isDucking() {
      return ducking;
    },
  };
}
