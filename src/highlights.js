(function(root){
'use strict';
function mount(article, lessonId, progress){
 const blocks=[...article.querySelectorAll('p, li, .step > div, .formula')].filter(el=>!el.closest('#practice, #sources')&&el.children.length===0);
 const all=()=>progress.state.highlights||(progress.state.highlights={});
 function list(){return all()[lessonId]||(all()[lessonId]=[]);}
 function save(){progress.save();}
 function draw(){
  close();
  blocks.forEach((block,i)=>{
   const plain=block.dataset.originalText??block.textContent;block.dataset.originalText=plain;
   const marks=list().filter(x=>x.block===i&&x.original===plain).sort((a,b)=>a.start-b.start);
   if(!marks.length&&!block.querySelector('mark'))return;
   block.replaceChildren();let offset=0;
   for(const h of marks){if(h.start<offset||h.end>plain.length)continue;block.append(document.createTextNode(plain.slice(offset,h.start)));const mark=document.createElement('mark');mark.textContent=plain.slice(h.start,h.end);mark.tabIndex=0;mark.setAttribute('role','button');mark.setAttribute('aria-label','Abrir anotação do trecho grifado');mark.dataset.highlight=h.id;block.append(mark);offset=h.end;}
   block.append(document.createTextNode(plain.slice(offset)));
  });
 }
 function close(){document.querySelector('.annotation-popover')?.remove();}
 function open(mark){close();const item=list().find(x=>x.id===mark.dataset.highlight);if(!item)return;const box=document.createElement('div');box.className='annotation-popover';box.innerHTML='<label>Minha anotação<textarea maxlength="8000" placeholder="Escreva sua anotação"></textarea></label><button type="button">Fechar</button>';mark.closest('p, li, div').insertAdjacentElement('afterend',box);const area=box.querySelector('textarea');area.value=item.note;area.addEventListener('input',()=>{item.note=area.value;save();});box.querySelector('button').onclick=close;area.focus();}
 article.addEventListener('click',e=>{const mark=e.target.closest('mark[data-highlight]');if(mark&&getSelection().isCollapsed)open(mark);});
 article.addEventListener('keydown',e=>{const mark=e.target.closest('mark[data-highlight]');if(mark&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open(mark);}if(e.key==='Escape')close();});
 function selected(){const selection=getSelection();if(!selection||selection.isCollapsed||!selection.rangeCount)return;const range=selection.getRangeAt(0);const block=blocks.find(b=>b.contains(range.startContainer)&&b.contains(range.endContainer));if(!block)return;const before=document.createRange();before.selectNodeContents(block);before.setEnd(range.startContainer,range.startOffset);const start=before.toString().length,end=start+range.toString().length;if(start===end||!range.toString().trim())return;const index=blocks.indexOf(block),existing=list().filter(x=>x.block===index&&x.original===block.dataset.originalText&&x.start<end&&x.end>start);if(existing.length){all()[lessonId]=list().filter(x=>!existing.includes(x));}else{list().push({id:crypto.randomUUID(),block:index,start,end,original:block.dataset.originalText,note:''});}selection.removeAllRanges();save();draw();}
 article.addEventListener('mouseup',selected);article.addEventListener('touchend',()=>setTimeout(selected,100));article.addEventListener('keyup',e=>{if(e.shiftKey)selected();});draw();
}
root.Highlights={mount};
})(window);
