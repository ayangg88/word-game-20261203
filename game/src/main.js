import { createBoard, spawnRow, crumbleExpired, removeTiles, pickTile, boardIsFull } from './board.js';
import { isPlayableWord, spellTray } from './words.js';
import { scoreWord, crumblePenalty } from './scoring.js';
import { bindInput } from './input.js';
import { showScreen, renderGame, renderEnd, feedback } from './render.js';
import { stageShot } from './shots.js';

const ROUND_SECONDS=90;
export function createGame(){
  const game={columns:[],tray:[],words:[],score:0,chain:0,bestChain:0,bestWord:'',timeLeft:ROUND_SECONDS,elapsed:0,spawnClock:0,spawnEvery:2.15,playing:false,ended:false,rng:Math.random,shotFeedback:'',pendingWild:null,reset(rng=Math.random){this.columns=createBoard(rng,0);this.tray=[];this.words=[];this.score=0;this.chain=0;this.bestChain=0;this.bestWord='';this.timeLeft=ROUND_SECONDS;this.elapsed=0;this.spawnClock=0;this.spawnEvery=2.15;this.playing=false;this.ended=false;this.rng=rng;this.shotFeedback='';this.pendingWild=null;},
    rescue(tiles,now=this.elapsed){const word=spellTray(tiles).toUpperCase();const last=tiles.filter(t=>12-(now-t.born)<=3).length;const result=scoreWord(tiles,this.chain,last);removeTiles(this.columns,tiles);this.tray=[];this.chain=result.nextChain;this.bestChain=Math.max(this.bestChain,this.chain);this.score+=result.points;this.words.push({word,points:result.points});if(word.length>this.bestWord.length)this.bestWord=word;return result;},
    finish(reason){if(this.ended)return;this.ended=true;this.playing=false;renderEnd(this,reason);showScreen('end');}};
  game.reset();return game;
}
const game=createGame();let previous=0;let frame=0;
function start(){game.reset();game.playing=true;showScreen('play');feedback('Click tiles or type letters to rescue a word.');previous=performance.now();requestAnimationFrame(loop);}
function end(reason){game.finish(reason);}
function selectedTile(tile){if(game.tray.includes(tile))return; if(game.tray.length>=8){feedback('Tray full — submit or remove a tile.','bad');return;}game.tray.push(tile);feedback(`${spellTray(game.tray).toUpperCase()} · ${game.tray.length}/8 letters`,'');renderGame(game,game.elapsed);}
function select(id){const found=pickTile(game.columns,id);if(!found)return;if(found.tile.golden){game.pendingWild=found.tile;feedback('GOLD WILD — type the letter it becomes.','gold');return;}selectedTile(found.tile);}
function type(letter){if(game.pendingWild){game.pendingWild.letter=letter;const wild=game.pendingWild;game.pendingWild=null;selectedTile(wild);return;}let tile=null;for(const column of game.columns){tile=column.find(t=>!game.tray.includes(t)&&!t.golden&&t.letter===letter);if(tile)break;}if(!tile){feedback(`No ${letter} tile ready — choose a tile or use GOLD as a wild.`,'bad');return;}selectedTile(tile);}
function undo(){game.tray.pop();renderGame(game,game.elapsed);feedback(game.tray.length?spellTray(game.tray).toUpperCase():'Tray cleared.');}
function clearTray(){game.tray=[];renderGame(game,game.elapsed);feedback('Tray cleared.');}
function submit(){if(!game.playing)return;if(game.pendingWild){feedback('Choose the gold tile’s letter first.','gold');return;}const word=spellTray(game.tray).toUpperCase();if(!isPlayableWord(game.tray)){game.chain=0;game.tray=[];const panel=document.querySelector('.board-panel');panel.classList.remove('shake');void panel.offsetWidth;panel.classList.add('shake');feedback(word.length<3?'Need 3–8 letters — try again':'Not a word — try again','bad');renderGame(game,game.elapsed);return;}const result=game.rescue(game.tray.slice());const bonus=result.lastSecondBonus?' · LAST-SECOND ×2':'';const gold=result.goldBonus?' · GOLD ×2':'';feedback(`${word} rescued · +${result.points} points · chain ×${result.multiplier}${bonus}${gold}`,'good');renderGame(game,game.elapsed);}
function update(dt){game.timeLeft-=dt;game.elapsed+=dt;game.spawnEvery=Math.max(.72,2.15-game.elapsed*.012);game.spawnClock+=dt;if(game.spawnClock>=game.spawnEvery){game.spawnClock-=game.spawnEvery;if(spawnRow(game.columns,game.rng,game.elapsed)){end('A letter reached the top of its column.');return;}}
  const lost=crumbleExpired(game.columns,game.elapsed);if(lost.length){game.score=Math.max(0,game.score+crumblePenalty()*lost.length);if(lost.some(item=>game.tray.includes(item.tile))){game.tray=game.tray.filter(tile=>!lost.some(item=>item.tile===tile));}feedback(`Fuse expired · −${15*lost.length} points`,'bad');}
  if(game.timeLeft<=0){game.timeLeft=0;end('The 90-second rescue window closed.');return;}if(boardIsFull(game.columns))end('A letter reached the top of its column.');}
function loop(now){if(!game.playing)return;const dt=Math.min(.05,(now-previous)/1000);previous=now;update(dt);renderGame(game,game.elapsed);if(game.playing)frame=requestAnimationFrame(loop);}
bindInput(game,{start,select,submit,undo,clear:clearTray,end});
const shot=new URLSearchParams(location.search).get('shot');if(shot){stageShot(shot,game);if(shot==='start'){showScreen('start');}else{game.playing=true;showScreen('play');feedback(game.shotFeedback,'good');renderGame(game,game.elapsed);if(shot==='end')showScreen('end');}}
else showScreen('start');
