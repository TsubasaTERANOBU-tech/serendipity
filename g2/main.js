import {waitForEvenAppBridge,TextContainerProperty,CreateStartUpPageContainer,TextContainerUpgrade} from '@evenrealities/even_hub_sdk';
import {quests} from './quests.js';
const $=id=>document.getElementById(id);
let bridge,ready=false,busy=false,queue=quests,i=0,step=0,active=false,quiet=false,hint=false,done=false;
const status=t=>$('status').textContent=t;
function content(){if(quiet)return ' ';if(!active)return 'SERENDIPITY\n世界の見え方を変える、小さな冒険。\n\nタップで冒険を始める';if(done)return '今日の冒険、ひと区切り。\n世界はまだ続いている。\n\nタップで最初へ';const q=queue[i];return 'DISCOVERY '+(i+1)+'/'+queue.length+'  '+(step+1)+'/3\n'+q.title+'\n'+(step===0?q.intro+'\n'+q.task:step===1?q.q+(hint?'\nヒント：'+q.hint:''):q.fact)+'\n\nタップ：次へ';}
async function draw(){const t=content();$('screen').textContent=t;if(ready){try{const ok=await bridge.textContainerUpgrade(new TextContainerUpgrade({containerID:1,containerName:'quest',content:t}));if(!ok)status('G2表示更新に失敗');}catch(e){status(String(e));}}}
function start(){const m=$('mood').value;queue=quests.filter(q=>m==='おまかせ'||q.tags.includes(m));i=step=0;active=true;done=quiet=hint=false;$('answer').value='';}
function skip(){if(!active||done)return;i++;step=0;hint=false;$('answer').value='';if(i>=queue.length)done=true;}
function next(){if(quiet){quiet=false;return}if(!active||done){start();return}if(step<2){step++;return}try{const key='serendipity-g2-journal';const a=JSON.parse(localStorage.getItem(key)||'[]');a.push({date:new Date().toISOString(),title:queue[i].title,answer:$('answer').value});localStorage.setItem(key,JSON.stringify(a));}catch(e){status('記録保存失敗: '+e)}skip();}
async function act(fn){if(busy)return;busy=true;try{fn();await draw()}finally{busy=false}}
$('start').onclick=()=>act(start);$('next').onclick=()=>act(next);$('hint').onclick=()=>act(()=>{hint=!hint});$('skip').onclick=()=>act(skip);$('quiet').onclick=()=>act(()=>{quiet=!quiet});
draw();
try{bridge=await waitForEvenAppBridge();const code=await bridge.createStartUpPageContainer(new CreateStartUpPageContainer({containerTotalNum:1,textObject:[new TextContainerProperty({xPosition:0,yPosition:0,width:576,height:288,borderWidth:0,paddingLength:4,containerID:1,containerName:'quest',content:content(),isEventCapture:1})]}));if(code!==0)throw Error('startup: '+code);ready=true;status('G2接続成功');bridge.onEvenHubEvent(e=>{if(!e.sysEvent)return;const t=e.sysEvent.eventType??0;if(t===0)act(next);if(t===3)act(()=>{quiet=!quiet});});}catch(e){status('G2接続未確認: '+e);}
