export function bindInput(game, actions) {
  document.getElementById('board').addEventListener('click', event => { const button=event.target.closest('[data-tile]'); if(button) actions.select(Number(button.dataset.tile)); });
  document.getElementById('submit-button').addEventListener('click', actions.submit);
  document.getElementById('start-button').addEventListener('click', actions.start);
  document.getElementById('again-button').addEventListener('click', actions.start);
  document.getElementById('quit-button').addEventListener('click', () => actions.end('Round ended by player.'));
  window.addEventListener('keydown', event => {
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.key==='Enter'){event.preventDefault();actions.submit();return;}
    if(event.key==='Backspace'){event.preventDefault();actions.undo();return;}
    if(event.key==='Escape'){actions.clear();return;}
    if(/^[a-z]$/i.test(event.key)) actions.type(event.key.toUpperCase());
  });
}
