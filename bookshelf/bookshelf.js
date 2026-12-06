(()=>{'use strict';const {works,stories,portraits,hooks}=window.BOOKSHELF_DATA;const assetBase=document.body.dataset.bookshelfBase||'';const qs=new URLSearchParams(location.search);const $=s=>document.querySelector(s);const e=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};function link(text,href,cls){text=text.replace(/\s*[→↗←]\s*/g,' ').trim();const a=e('a',cls,text);a.href=assetBase&&!/^(?:[a-z]+:|#|\/)/i.test(href)?assetBase+href:href;if(/^https:/.test(href)){a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',text+'（新しいタブで開きます）');}return a;}const platformNames={narou:'なろう',kakuyomu:'カクヨム',alphapolis:'アルファポリス'};function readingButtons(item){const row=e('div','reading-links');const entries=item.readLinks||(item.url?[{platform:'narou',url:item.url}]:[]);entries.forEach(p=>{const name=platformNames[p.platform];if(!name)return;row.append(link(name+'で'+(p.firstUrl?'第1話を読む':'読む')+' ↗',p.firstUrl||p.url,'read-button'));});return row;}function portrait(id,name,full=false){if(full){const img=e('img','full-person');img.src=assetBase+portraits[id];img.alt=name;return img;}const box=e('span','portrait');const img=e('img');img.src=assetBase+portraits[id];img.alt=name;box.append(img);return box;}function cover(w){if(w.cover){const img=e('img','image-cover');img.src=assetBase+w.cover;img.alt=w.coverAlt||w.title+'の正式表紙';img.width=500;img.height=711;return img;}const c=e('div','book-cover '+w.color);if(w.id==='konoyaba'){c.classList.add('with-art');const img=e('img','cover-art');img.src=assetBase+portraits.yato;img.alt='';c.append(img);}c.append(e('small','cover-note',w.id==='konoyaba'?'GACHA × SHARED LIFE':'遊域かなとの物語'));const short=w.id==='mutoryu'?'格闘家が超絶不人気だった件':w.id==='maou-kunizukuri'?'今度こそ仲間と暮らしたいです':w.id==='konoyaba'?'このスキル、やばスギル。':w.id==='story-6fddfd99'?'ねこたまの願いごと':w.id==='elna'?'勇者を辞めて故郷へ帰ろうと思います':w.title;const coverTitle=e('strong','',short);if(w.id==='story-8f3cb7a0')displayTitle(coverTitle,w);c.append(coverTitle,e('small','','遊域かなと'));return c;}
function displayTitle(node,work){
  if(work.titlePhrases?.join("")===work.title){node.replaceChildren(...work.titlePhrases.map(part=>e("span","title-phrase",part)));return node;}
  if(!['maou-kunizukuri','story-8f3cb7a0','seiron-punchman','rwf'].includes(work.id))return node;
  const split=work.title.search(/[ 　]～/u);
  if(split<0)return node;
  node.classList.add('long-work-title');
  const separator=e('span','',work.title[split]);
  separator.hidden=true;
  node.replaceChildren(e('span','title-main',work.title.slice(0,split)),separator,e('span','title-sub',work.title.slice(split+1)));
  if(work.id==='rwf'){
    const segments=[['.title-main',['復帰した','元世界王者は','新しい楽しみ方を知る']],['.title-sub',['～リアルワールド','ファンタジア～']]];
    for(const [selector,parts] of segments){
      const line=node.querySelector(selector);
      if(line.textContent===parts.join(''))line.replaceChildren(...parts.map(part=>e('span','title-phrase',part)));
    }
  }
  return node;
}

const editions=window.BOOKSHELF_DATA.editions;
function editionLabel(route){return 'このやばシリーズ第'+route.number+'作';}
function seriesGuide(section){
  const routes=e('ul','series-routes');
  for(const route of editions){
    const item=e('li');
    item.append(link(editionLabel(route)+'　'+route.title,route.url),e('span','',route.hero+'の物語'));
    routes.append(item);
  }
  const details=e('details','series-origins');
  details.append(e('summary','','人物から来歴譚を選ぶ'));
  const list=e('ul');
  for(const story of stories.filter(s=>s.scope)){
    const item=e('li');
    item.append(link(story.name,'story?id='+story.id),e('span','',story.scope));
    list.append(item);
  }
  details.append(list,link('本編とのつながりを地図で見る','map','text-link'));
  section.replaceChildren(e('h2','','このやばシリーズ'),e('p','','夜斗版と朝斗版は、どちらからでも読めます。'),routes,details);
}
if($('#series-guide'))seriesGuide($('#series-guide'));

function card(w){const a=e('article','book-card');const shelf=link('',`work?id=${encodeURIComponent(w.id)}`,'cover-link cover-shelf');shelf.setAttribute('aria-label',w.title+'の紹介を見る');shelf.append(cover(w));const h=e('h3');h.append(displayTitle(link(w.title,`work?id=${encodeURIComponent(w.id)}`),w));a.append(shelf,e('p','availability',w.id==='konoyaba'?editionLabel(editions[0])+'｜夜斗版　'+w.availability:w.availability),h,e('p','blurb',w.desc),e('p','tags',w.tags),link('作品紹介 →',`work?id=${encodeURIComponent(w.id)}`,'text-link'));return a;}
if($('#books')){let mood='all',availability='all';function draw(){const items=works.filter(w=>(mood==='all'||w.moods.includes(mood))&&(availability==='all'||Boolean(w.url)));const published=items.filter(w=>Boolean(w.url||w.readLinks?.length)),pending=items.filter(w=>!published.includes(w));$('#books').replaceChildren(...published.map(card));$('#books').dataset.count=String(published.length);document.querySelector('#yk-pending')?.remove();const heading=$('#books').parentElement.querySelector('.section-head h2');if(heading)heading.textContent=published.length?'今すぐ読める作品':'このテーマの作品';if(pending.length){const details=e('details','yk-pending');details.id='yk-pending';details.open=published.length===0;details.append(e('summary','','制作中・掲載先を確認中の作品（'+pending.length+'作品）'),e('p','','作品の紹介をご覧いただけます。掲載先を確認できたものから、読む入口を追加します。'));const grid=e('div','books');grid.append(...pending.map(card));details.append(grid);$('#books').after(details)}$('#result-count').textContent=(published.length||pending.length)+'作品';$('#empty').hidden=items.length>0;}document.querySelectorAll('[data-mood]').forEach(b=>b.addEventListener('click',()=>{mood=b.dataset.mood;document.querySelectorAll('[data-mood]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();}));document.querySelectorAll('[data-availability]').forEach(b=>b.addEventListener('click',()=>{availability=b.dataset.availability;document.querySelectorAll('[data-availability]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();}));draw();}
if($('#work-detail') && (!$('#work-detail').dataset.rendered || $('#work-detail').dataset.rendered!==qs.get('id'))){const box=$('#work-detail'),w=works.find(x=>x.id===qs.get('id'));if(!w){box.append(e('h1','','作品が見つかりません'),link('本棚に戻る','./'));return;}document.title=w.title+'｜遊域工房';box.append(link('← 作品一覧へ戻る','./','back'));const hero=e('section','work-hero'),info=e('div');info.append(e('p','availability',w.id==='konoyaba'?editionLabel(editions[0])+'｜夜斗版　'+w.availability:w.availability),displayTitle(e('h1','',w.title),w),e('p','catch',w.desc),e('p','tags',w.tags));if(w.publicationTitle&&w.publicationTitle!==w.title)info.append(e('p','tags','掲載先の題名：'+w.publicationTitle));hero.append(cover(w),info);box.append(hero);
if(w.id==='story-8f3cb7a0'){
  const art=window.GALLERY_ARTWORKS?.find(entry=>entry.id==='ducal-siblings-ep03-found-it' && entry.workId===w.id);
  if(art){
    const figure=e('figure','scene-preview');
    const open=e('a','scene-preview-link');
    open.href='../gallery/?art='+encodeURIComponent(art.id);
    open.setAttribute('aria-label',art.part+'の挿絵「'+art.title+'」を大きく見る');
    const image=e('img');
    image.src='../gallery/art/'+art.asset;
    image.alt=art.scene;
    image.width=art.width;
    image.height=art.height;
    const caption=e('span','scene-preview-caption');
    const label=e('span','scene-preview-label');
    label.append(e('strong','',art.caption),e('span','',art.part.replace(/^本編\s*/, '')+'より'));
    caption.append(label,e('span','scene-preview-action','拡大して見る'));
    // The caption and the illustration share one focusable link.
    open.append(image,caption);
    figure.append(open);
    box.append(figure);
  }
}
if(w.url||w.readLinks?.length)box.append(readingButtons(w));if(w.id==='konoyaba'){const joys=e('section','section');joys.append(e('p','eyebrow','WHAT YOU WILL ENJOY'),e('h2','','この物語で楽しめること'));const grid=e('div','pleasures');[['回したい。でも認めたくない。','生活のため、戦力のため。「あと一回」を正当化する夜斗と仲間のツッコミ。'],['一人ずつ違う、近づき方。','紅茶の約束、預ける警戒。暮らしの中で育つ、彼女たちとの距離感。'],['逃げ場所が、家になる。','水も寝床もない空間から、得意なことを持ち寄り、皆で暮らしを整える。']].forEach(([title,text])=>{const a=e('article');a.append(e('h3','',title),e('p','',text));grid.append(a);});joys.append(grid);box.append(joys);const synopsis=e('section','section reading');synopsis.append(e('p','eyebrow','STORY'),e('h2','','引くのはガチャ。迎えるのは、一人の人。'));['異世界へ転移した黒瀬夜斗が得たのは、欲望から生まれる石で、異世界の女性を召喚するスキル《淫獄の王》。','誰が来るかは選べない。現れるのは、過去も感情も、自分の意思も持つ一人の人間だ。召喚したからといって、好かれるわけでも、従ってくれるわけでもない。','安全な拠点を整え、迎えた彼女たちと暮らしを築く。その一方で――生活のため。戦力のため。だから、あと一回だけ。','ガチャは回したい。でも、沼には堕ちたくない。誘惑と出会いのたびに、夜斗の暮らしは広がっていく。'].forEach(t=>synopsis.append(e('p','',t)));const tone=e('div','tone');tone.append(e('h3','','物語の雰囲気'),e('p','','軽妙な掛け合いと、少しずつ育つ親しさ。彼女たちの過去や、外の世界の危険に向き合う場面もあります。'));synopsis.append(tone,readingButtons(w));box.append(synopsis);const entry=e('section','map-entry');entry.id='character-stories';entry.append(e('p','eyebrow','BEFORE THEY MET'),e('h2','','その言葉の理由を、\n出会う前の物語で。'),e('p','','本編で見せる仕草も、譲れない思いも。彼らが歩いてきた日々を知ると、次に会うのが少し楽しみになる。'));const featuredIds=['minette','eurio','elna'];const previews=e('div','entry-stories');featuredIds.forEach(id=>{const d=stories.find(s=>s.id===id);const card=link('','story?id='+id,'entry-story');card.append(portrait(id,d.name));const copy=e('div');copy.append(e('small','entry-kind',id==='elna'?'独立長編':'来歴譚'),e('h3','',d.name),e('p','',hooks[id]||d.hook),e('span','entry-invite','物語の紹介へ →'));card.append(copy);previews.append(card);});entry.append(previews,e('p','entry-more-label','気になる、あの人も。'));const others=e('div','entry-people');stories.filter(d=>d.group&&!featuredIds.includes(d.id)).forEach(d=>{const person=link('','story?id='+d.id,'entry-person');person.setAttribute('aria-label',d.name+'の来歴譚を紹介する');person.append(portrait(d.id,d.name),e('span','',d.short));others.append(person);});entry.append(others,e('p','entry-map-note','9つの来歴譚とエルナの独立長編。\n本編・別版とのつながりも、マップからたどれます。'),link('人物と来歴譚の関係マップへ →','map','outline-button'));box.append(entry);}else{const summary=e('section','section reading');if(w.synopsis){summary.append(e('h2','','あらすじ'));w.synopsis.split(/\n\s*\n/).filter(Boolean).forEach(text=>summary.append(e('p','',text)));}else if(!w.url)summary.append(e('h2','','掲載について'));if(w.id==='elna')summary.append(link('エルナの物語と本編の関係を見る →','story?id=elna','outline-button'));if(!w.url)summary.append(e('p','copy','掲載先の案内は準備中です。'));if(summary.childNodes.length)box.append(summary);}const related=e('section','section');related.append(e('h2','','この楽しさが好きなら'));const grid=e('div','related');works.filter(x=>x.id!==w.id&&x.moods.some(m=>w.moods.includes(m))).slice(0,3).forEach(x=>grid.append(link(x.title,`work?id=${x.id}`)));if(grid.childElementCount){related.append(grid);box.append(related);}}
if($('#story-groups')){const editions=$('#editions');window.BOOKSHELF_DATA.editions.forEach(route=>{const {id,title,hero,url}=route;const a=e('article','edition'+(id==='asato'?' alternative':''));const img=e('img');img.src=assetBase+portraits[id];img.alt=id==='yato'?'黒瀬夜斗':'白瀬朝斗';a.append(img,e('p','availability',editionLabel(route)),e('h3','',title),e('p','',hero+'の物語'),link('作品を紹介する →',url,'text-link'));editions.append(a);});const groups=[['summoned','召喚前の物語','それぞれの世界で生きていた彼女たち。夜斗版では召喚をきっかけに出会います。'],['local','現地で出会う人物の過去','ガチャで召喚された人物ではありません。出会う前の人生を描きます。'],['king','別の王、その出会い以前','召喚直前ではなく、夜斗との接触より前の暮らしの一幕。'],['independent','独立長編として読む','人物の来歴に連なる長編を、独立した作品として案内します。']];groups.forEach(([id,title,note])=>{const items=stories.filter(s=>s.group===id);const d=e('details','story-group');d.open=true;const s=e('summary','',title+' ');s.append(e('small','',items.length+(id==='independent'?'作品':'来歴譚')));d.append(s,e('p','',note));const branches=e('div','story-branches');items.forEach(x=>{const a=link('',`story?id=${x.id}`,'person-card');a.append(portrait(x.id,x.name));const text=e('div');text.append(e('h3','',x.name),e('p','tags',x.scope),e('p','',hooks[x.id]||x.hook),e('small','','全'+x.count+'話'),e('span','invite',id==='independent'?'独立長編の紹介へ →':'この人の来歴譚へ →'));a.append(text);branches.append(a);});d.append(branches);$('#story-groups').append(d);});}
if($('#story-detail') && (!$('#story-detail').dataset.rendered || $('#story-detail').dataset.rendered!==qs.get('id'))){const d=stories.find(x=>x.id===qs.get('id')),box=$('#story-detail');if(!d){box.append(e('h1','','物語が見つかりません'),link('関係マップへ','map'));return;}document.title=d.name+'の物語｜遊域工房';box.append(link('← 関係マップへ戻る','map','back'));const hero=e('section','person-hero');hero.append(portrait(d.id,d.name,true));const text=e('div');text.append(e('p','availability',d.scope?d.kind+'｜'+d.scope:editionLabel(editions.find(route=>route.id===d.id))),e('h1','',d.id==='asato'?'朝斗版（LIMIT BREAK）':d.name),e('h2','',hooks[d.id]||d.hook));if(d.count)text.append(e('p','tags','全'+d.count+'話'));hero.append(text);box.append(hero);const story=e('div','section reading');story.append(e('p','',d.desc));const c=e('div','connection');c.append(e('p','eyebrow','本編とのつながり'),e('p','',d.relation));story.append(c);if(d.url||d.readLinks?.length)story.append(readingButtons(d));else story.append(e('p','copy','掲載先の案内は準備中です。'));story.append(link('ほかの人物の物語を探す →','map','outline-button detailbottom'));box.append(story);}
})();
