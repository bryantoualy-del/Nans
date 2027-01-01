/* RPG Connect DS-NAV v1.0. Presentation only: invoke native navigation and preserve native game state. */
(() => {
  const name = document.body.dataset.dsCompanion;
  const config = {
    brackmard:{nav:'nav.tabs',v3:true,sub:'[data-combat-subtab]',power:['resources','maneuvers'],defaultPower:'resources'},
    nans:{nav:'nav.tabs',v3:true,sub:'[data-combat-tab]',power:['horn'],defaultPower:'horn'},
    kentaro:{nav:'nav.tabs',native:'tab',groups:{combat:[['combat','Attaques'],['defense','Défenses']],powers:[['spells','Sorts'],['spectre','Spectre']],social:[['social','Profil'],['items','Inventaire']],journal:[['journal','Journal']]}},
    zephyr:{nav:'nav.nav',native:'nav',groups:{combat:[['combat','Combat']],powers:[['arsenal','Sorts'],['binah','BINAH']],social:[['social','Social']],journal:[['journal','Journal']]}},
    samoth:{nav:'nav.samoth-desktop-nav',native:'desktopGroup',groups:{combat:[['combat','Combat']],powers:[['powers','Sorts & pouvoirs']],social:[['social','Social']],journal:[['history','Journal']]}}
  }[name];
  if (!config) return;
  const nav = document.querySelector(config.nav);
  if (!nav) return;
  const tablet=matchMedia('(min-width:960px) and (orientation:landscape)');
  const icons={combat:'nav.combat.png',powers:'nav.grimoire.webp',social:'nav.social.webp',journal:'nav.journal.webp',group:'nav.group.webp'};
  const titles={combat:'Combat',powers:'Sorts & pouvoirs',social:'Social',journal:'Journal',group:'Groupe'};
  const main={};
  let powers=null;
  const nativeButtons=[...nav.querySelectorAll(':scope > button')];
  function decorate(button,key){
    main[key]=button;
    button.dataset.dsSection=key;
    button.innerHTML='<img class="ds-nav-icon" src="assets/icons/shared/v1.0.0/'+icons[key]+'" alt="" aria-hidden="true"><span>'+titles[key]+'</span>';
  }
  if(config.v3){
    main.combat=nav.querySelector('[data-tab=combat]');
    powers=document.createElement('button');powers.type='button';powers.className='tab';powers.dataset.dsAdapterOnly='';
    main.combat.after(powers);
    decorate(main.combat,'combat');decorate(powers,'powers');
    decorate(nav.querySelector('[data-v3-tab=social]'),'social');
    decorate(nav.querySelector('[data-v3-tab=notes]'),'journal');
    powers.addEventListener('click',()=>{
      main.combat.click();
      [...document.querySelectorAll(config.sub)].find(b=>(b.dataset.combatTab||b.dataset.combatSubtab)===config.defaultPower)?.click();
    });
  }else{
    for(const [key,items] of Object.entries(config.groups)){
      const [first,...rest]=items;
      const button=nativeButtons.find(b=>b.dataset[config.native]===first[0]);
      decorate(button,key);
      for(const [id] of rest){const extra=nativeButtons.find(b=>b.dataset[config.native]===id);if(extra)extra.dataset.dsSecondary='';}
    }
  }
  decorate(nav.querySelector('[data-rpg-group-tab]'),'group');
  nav.classList.add('rpg-ds-nav');
  const context=document.createElement('div');context.className='rpg-ds-context';context.hidden=true;
  const secondary=document.createElement('nav');secondary.className='rpg-ds-secondary';secondary.setAttribute('aria-label','Sous-sections');secondary.hidden=true;context.append(secondary);
  if(config.v3){
    const original=document.querySelector(name==='nans'?'.combat-tabs':'.combat-subtabs');
    context.classList.add('rpg-ds-native-context');
    original.before(context);context.append(original);
  }else nav.after(context);
  const connect=document.querySelector('.rpg-connect');
  const connectHome=connect?.parentElement;
  const settings=document.querySelector('[data-combat-saves]');
  const settingsHome=settings?.parentElement;
  const tools=document.querySelector('.rpg-combat-tools');
  const toolsHome=tools?.parentElement;
  // Do not move dialog hosts or change network events. The original widget is always used.
  function place(){
    if(!config.v3&&context.parentElement!==nav.parentElement)nav.after(context);
    if(connect&&!connect.closest('dialog')){
      const target=tablet.matches?nav:connectHome;
      if(target&&connect.parentElement!==target)target.append(connect);
    }
    if(name!=='samoth'){
      if(settings){const target=tablet.matches?context:settingsHome;if(settings.parentElement!==target)target.append(settings);}
      if(tools){const target=tablet.matches?context:toolsHome;if(tools.parentElement!==target)target.append(tools);}
    }
  }
  let last='';
  function refresh(){
    place();
    let group='combat',id='';
    if(document.body.classList.contains('rpg-group-visible'))group='group';
    else if(config.v3){
      if(main.social.classList.contains('active')||!document.querySelector('#v3-inventory')?.hidden)group='social';
      else if(main.journal.classList.contains('active'))group='journal';
      else{
        const sub=[...document.querySelectorAll(config.sub)].find(b=>b.classList.contains('active'));
        id=sub?.dataset.combatTab||sub?.dataset.combatSubtab||'';
        group=config.power.includes(id)?'powers':'combat';
      }
      for(const b of document.querySelectorAll(config.sub)){
        const value=b.dataset.combatTab||b.dataset.combatSubtab;
        b.toggleAttribute('data-ds-pane-hidden',tablet.matches&&(group==='powers'||group==='combat')&&config.power.includes(value)!==(group==='powers'));
      }
      if(name==='nans'){const horn=document.querySelector('[data-combat-tab=horn]');if(horn&&horn.textContent!=='Cor')horn.textContent='Cor';}
    }else{
      const active=nativeButtons.find(b=>b.classList.contains('active'));
      id=active?.dataset[config.native]||'';
      group=Object.keys(config.groups).find(k=>config.groups[k].some(([value])=>value===id))||'combat';
    }
    for(const [key,b] of Object.entries(main)){
      if(key===group)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    }
    const items=config.groups?.[group]||[];
    const showSubs=items.length>1;
    const showTools=group==='combat'&&name!=='samoth'&&(settings||tools);
    context.hidden=config.v3?false:!(tablet.matches&&(showSubs||showTools));
    if(settings&&name!=='samoth')settings.hidden=tablet.matches&&group!=='combat';
    if(tools&&name!=='samoth')tools.hidden=tablet.matches&&group!=='combat';
    secondary.hidden=!showSubs;
    if(last!==group+':'+id){
      secondary.replaceChildren();
      if(showSubs)for(const [value,title] of items){
        const button=document.createElement('button');button.type='button';button.textContent=title;
        button.classList.toggle('active',value===id);button.setAttribute('aria-pressed',String(value===id));
        button.addEventListener('click',()=>nativeButtons.find(b=>b.dataset[config.native]===value)?.click());
        secondary.append(button);
      }
      last=group+':'+id;
    }
  }
  // Narrow observer: only native navigation state and connection reparenting, never whole UI animation tree.
  const observer=new MutationObserver(refresh);
  observer.observe(nav,{subtree:true,attributes:true,attributeFilter:['class']});
  observer.observe(document.body,{attributes:true,attributeFilter:['class'],childList:true});
  if(config.v3){for(const b of document.querySelectorAll(config.sub))observer.observe(b,{attributes:true,attributeFilter:['class']});const inventory=document.querySelector('#v3-inventory');if(inventory)observer.observe(inventory,{attributes:true,attributeFilter:['hidden']});}
  if(connectHome&&connectHome!==document.body)observer.observe(connectHome,{childList:true});
  tablet.addEventListener('change',refresh);
  nav.addEventListener('click',()=>queueMicrotask(refresh));
  refresh();
})();
