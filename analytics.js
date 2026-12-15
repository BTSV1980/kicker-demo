(() => {
  const query=new URLSearchParams(location.search), cfg=window.DEMO_CONFIG;
  const forced=query.get('variant'); window.demoMode=['control','treatment'].includes(forced)?forced:'native';
  window.demoOrigin=query.get('origin')==='bot_preview'?'bot_preview':'live_demo';
  let uid=localStorage.getItem('kicker-demo-user');
  if(!uid){uid='kicker-live-'+crypto.randomUUID();localStorage.setItem('kicker-demo-user',uid);}
  window.demoUser=uid; window.demoEvents=[]; window.demoSdkStatus='Loading';
  const a=window.amplitude;
  if(!a){window.demoSdkStatus='SDK unavailable';window.demoReady=Promise.resolve();return;}
  a.add({name:'kicker-provenance',type:'enrichment',execute:async e=>{if(e.event_type==='$impression'&&e.event_properties?.flag_key===cfg.flagKey&&['control','treatment'].includes(e.event_properties?.variant))window.demoAssignedVariant=e.event_properties.variant;if(e.user_id&&e.user_id!==window.demoUser){window.demoUser=e.user_id;localStorage.setItem('kicker-demo-user',e.user_id);}e.event_properties={...e.event_properties,synthetic:true,data_origin:window.demoOrigin,dataset_version:'kicker-live-v1',surface:'web',demo_variant:window.demoMode==='native'?(window.demoAssignedVariant||'native_pending'):window.demoMode,presentation_mode:window.demoMode==='native'?'experiment':'forced_preview',journey_id:window.demoUser+'-web-live'};return e;}});
  if(window.sessionReplay)a.add(window.sessionReplay.plugin({sampleRate:1}));
  if(window.engagement)a.add(window.engagement.plugin());
  window.demoReady=a.init(cfg.apiKey,window.demoOrigin==='bot_preview'?undefined:uid,{serverZone:'US',autocapture:{sessions:true,pageViews:true,formInteractions:false,elementInteractions:true,frustrationInteractions:true},fetchRemoteConfig:true,flushIntervalMillis:1000,flushQueueSize:5}).promise.then(()=>{
    window.demoSdkStatus='Connected';
    a.identify(new a.Identify().set('Reader Segment',localStorage.getItem('kicker-reader')||'Casual reader').set('Device Category',innerWidth<768?'Mobile':'Desktop').set('synthetic',true).set('language','en'));
    // Load the native Web Experiment tag only in experiment mode.
    if(window.demoMode==='native'){const s=document.createElement('script');s.src='https://cdn.amplitude.com/script/'+cfg.apiKey+'.experiment.js';document.head.appendChild(s);}
  }).catch(()=>{window.demoSdkStatus='Connection failed';});
  window.demoTrack=(name,props={})=>{window.demoEvents.push({name,props,time:Date.now()});return a.track(name,{'Reader Segment':localStorage.getItem('kicker-reader')||'Casual reader','Device Category':innerWidth<768?'Mobile':'Desktop','Article Topic':'Bundesliga','Entry Source':'Demo site',...props});};
  window.addEventListener('pagehide',()=>{a.setTransport('beacon');a.flush();});
})();
