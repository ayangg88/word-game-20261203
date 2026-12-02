import { spawnRow } from './board.js';
export function stageShot(name, game) {
  const seed = Number(new URLSearchParams(location.search).get('seed') || 1) >>> 0;
  let n=seed||1; const rng=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};
  game.reset(rng);
  if(name==='play'||name==='end'){
    let now=0;
    const rowCount=name==='play'?7:13;
    for(let i=0;i<rowCount;i++){spawnRow(game.columns,rng,now,{goldenChance:0});now+=1.8;}
    if(name==='play'){
      // Arrange three known words on real tiles, then resolve each with the game's scoring and gravity rules.
      const groups=[[[0,0],[1,0],[2,0]],[[3,0],[4,0],[5,0]],[[4,1],[5,1],[6,1]]]
        .map(group=>group.map(([column,row])=>game.columns[column][row]));
      const letters='CATDOGSUN';
      groups.flat().forEach((tile,index)=>{tile.letter=letters[index];tile.golden=false;});
      game.columns[6].at(-1).golden=true;game.columns[6].at(-1).letter='?';
      const words=['CAT','DOG','SUN'];
      for(let index=0;index<words.length;index++){
        const tiles=groups[index];
        if(index===2)tiles.forEach(tile=>tile.born=now-10);
        game.rescue(tiles,now);
      }
      game.elapsed=now;game.timeLeft=90-now;
    }else{
      for(const word of ['star','word','rain','glow','fire','stone']){
        const tiles=[];
        for(const letter of word.toUpperCase()){
          let found=game.columns.flat().find(tile=>!tile.golden&&!tiles.includes(tile)&&tile.letter===letter);
          if(!found){spawnRow(game.columns,rng,now,{goldenChance:0});now+=.2;found=game.columns.flat().find(tile=>tile.letter===letter&&!tile.golden&&!tiles.includes(tile));}
          if(found)tiles.push(found);
        }
        if(tiles.length===word.length)game.rescue(tiles,now);
      }
    }
    const latest=game.words.at(-1);
    game.shotFeedback=name==='play'&&latest?`${latest.word} rescued · +${latest.points} points · chain ×${Math.max(1,game.chain)} · LAST-SECOND ×2`:'Round complete · every fuse counted.';
    if(name==='end'){game.timeLeft=0;game.finish('The 90-second rescue window closed.');}
  }
  return name;
}
