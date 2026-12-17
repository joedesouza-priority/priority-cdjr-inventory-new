// Optional parent-page integration. Place this script on the Priority CDJR
// page containing the inventory iframe. It needs no lead API credentials.
(function(){
  'use strict';
  if(location.origin!=='https://prioritycdjr.com')return;
  if(window.__pcdjInventoryBridge)return;
  window.__pcdjInventoryBridge=true;
  const style=document.createElement('style');style.textContent="/* Scoped modal styles (also used by the optional parent-page integration). */\n.pcdj-inquiry, .pcdj-inquiry * { box-sizing:border-box; }\n.pcdj-inquiry[open] { display:flex; flex-direction:column; }\n.pcdj-inquiry { border:0; border-radius:14px; padding:0; width:min(720px,calc(100% - 28px)); max-width:none; max-height:min(92vh,850px); background:#fff; color:#151515; margin:auto; font-family:Arial,Helvetica,sans-serif; box-shadow:0 24px 80px #0005; z-index:2147483647; }\n.pcdj-inquiry::backdrop {background:rgba(15,18,22,.70);}\n.pcdj-inquiry-head {display:flex;justify-content:space-between;gap:16px;align-items:flex-start;padding:22px 24px 18px;border-bottom:1px solid #dedede;}\n.pcdj-inquiry-head p{margin:0 0 7px;color:#656565;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em}\n.pcdj-inquiry-head h2{font-size:22px;line-height:1.18;font-weight:800;margin:0 0 8px}\n.pcdj-inquiry-vin{font-size:12px;color:#555;overflow-wrap:anywhere}\n.pcdj-close{flex:none;border:1px solid #dadada;background:white;color:#111;border-radius:50%;width:38px;height:38px;line-height:1;font-size:25px;cursor:pointer;padding:0}\n.pcdj-inquiry-body{overflow:auto;padding:16px 24px 22px;overscroll-behavior:contain}\n.pcdj-inquiry-note{margin:0 0 12px;color:#555;font-size:13px;line-height:1.45}\n.pcdj-inquiry-note:empty{display:none}\n.pcdj-form-frame{width:100%;height:570px;display:block;border:1px solid #dedede;border-radius:6px;background:white}\n.pcdj-form-frame[hidden],.pcdj-fallback[hidden]{display:none!important}\n.pcdj-fallback {margin-top:12px}\n.pcdj-fallback p{font-size:12px;color:#555;margin:0 0 8px;line-height:1.45;}\n.pcdj-inquiry-details{display:block;width:100%;resize:vertical;min-height:72px;border:1px solid #d3d3d3;border-radius:6px;padding:9px;background:#f7f7f7;font:12px/1.45 Arial,Helvetica,sans-serif;color:#252525}\n.pcdj-inquiry-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}\n.pcdj-inquiry-actions button,.pcdj-inquiry-actions a{display:flex;align-items:center;justify-content:center;min-height:43px;padding:11px 15px;border:1px solid #222;border-radius:6px;background:#fff;color:#151515;font:700 13px Arial,Helvetica,sans-serif;text-decoration:none;cursor:pointer;flex:1 1 160px;text-align:center}\n.pcdj-inquiry-actions .pcdj-open-form{background:#181818;color:#fff}\n.pcdj-inquiry-actions button:hover{background:#eee}\n.pcdj-inquiry :focus-visible{outline:3px solid #d91b25;outline-offset:2px}\n@media(max-width:500px){.pcdj-inquiry{width:calc(100% - 16px);border-radius:10px;max-height:calc(100dvh - 16px)}.pcdj-inquiry-head{padding:16px}.pcdj-inquiry-head h2{font-size:18px}.pcdj-inquiry-body{padding:13px 16px 16px}.pcdj-form-frame{height:62dvh;min-height:320px}}\n";
  document.head.append(style);
  // Creates the inquiry dialog in the current document (inventory or parent page).
// The form is never submitted or replicated by this script.
function makeInquiryDialog() {
  const FORM_URL = 'https://prioritycdjr.com/priority-cdjr-new-inventory-form';
  const FORM_ORIGIN = new URL(FORM_URL).origin;
  const COMMENT_ID = '131030-FormTextArea';
  const dialog = document.createElement('dialog');
  dialog.className = 'pcdj-inquiry';
  dialog.setAttribute('aria-labelledby','pcdj-inquiry-title');
  dialog.innerHTML = `
    <div class="pcdj-inquiry-head">
      <div><p>Vehicle inquiry</p><h2 id="pcdj-inquiry-title"></h2><div class="pcdj-inquiry-vin"></div></div>
      <button type="button" class="pcdj-close" aria-label="Close inquiry">×</button>
    </div>
    <div class="pcdj-inquiry-body">
      <p class="pcdj-inquiry-note" role="status"></p>
      <iframe class="pcdj-form-frame" title="Priority CDJR vehicle inquiry form" hidden></iframe>
      <div class="pcdj-fallback">
        <p>Use these vehicle details in the Comments field of the inquiry form.</p>
        <textarea class="pcdj-inquiry-details" aria-label="Selected vehicle details" readonly rows="3"></textarea>
        <div class="pcdj-inquiry-actions">
          <button type="button" class="pcdj-copy">Copy vehicle details</button>
          <a class="pcdj-open-form" href="${FORM_URL}" target="_blank" rel="noopener noreferrer">Open inquiry form</a>
        </div>
      </div>
    </div>`;
  document.body.append(dialog);
  const close = dialog.querySelector('.pcdj-close');
  const frame = dialog.querySelector('iframe');
  const note = dialog.querySelector('.pcdj-inquiry-note');
  const details = dialog.querySelector('textarea');
  const copy = dialog.querySelector('.pcdj-copy');
  const fallback = dialog.querySelector('.pcdj-fallback');
  let cleanup = () => {};
  let restore = null;
  let lastScroll = '';
  function dismiss() { if (dialog.open) dialog.close(); }
  close.addEventListener('click', dismiss);
  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      const rect=dialog.getBoundingClientRect();
      if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) dismiss();
    }
  });
  dialog.addEventListener('close', () => {
    cleanup(); cleanup = () => {};
    frame.removeAttribute('src');
    dialog.querySelector('.pcdj-inquiry-body').scrollTop = 0;
    document.documentElement.style.overflow = lastScroll;
    if (restore && restore.isConnected) restore.focus({preventScroll:true});
  });
  copy.addEventListener('click', async () => {
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(details.value);
      copy.textContent = 'Copied';
    } catch {
      details.focus(); details.select();
      try {
        if(document.execCommand('copy')) copy.textContent='Copied';
        else copy.textContent='Select and copy text';
      } catch { copy.textContent='Select and copy text'; }
    }
  });
  function show(vehicle) {
    cleanup(); cleanup=()=>{};
    const fullname = String(vehicle.title).slice(0,180);
    const vin = String(vehicle.vin).slice(0,17);
    const text = String(vehicle.comments).slice(0,500);
    dialog.querySelector('h2').textContent=fullname;
    dialog.querySelector('.pcdj-inquiry-vin').textContent='VIN: '+vin;
    details.value=text;
    copy.textContent='Copy vehicle details';
    fallback.hidden=false;
    frame.hidden=true;
    note.textContent='';
    if(!dialog.open){
      restore=document.activeElement; lastScroll=document.documentElement.style.overflow;
      dialog.showModal(); document.documentElement.style.overflow='hidden'; close.focus();
    }

    // The live form currently allows same-origin framing. Only read the form
    // from the exact Priority CDJR origin. External hosts use the parent bridge
    // or a copy/open fallback, never an attempt to bypass browser restrictions.
    if(location.origin !== FORM_ORIGIN) {
      note.textContent='The form opens on Priority CDJR’s website.';
      return;
    }

    frame.hidden=false;
    note.textContent='Loading inquiry form…';
    let stopped=false, edited=false, attempts=0, interval=null, observed=null;
    const stop=()=>{ stopped=true; clearInterval(interval); if(observed) observed.removeEventListener('input',userEdit); };
    function userEdit(e){if(e.isTrusted){edited=true;stop();}}
    function fill() {
      if (stopped || edited || !dialog.open) return;
      attempts++;
      if(attempts>40){stop();return;}
      try {
        const doc=frame.contentDocument;
        const win=frame.contentWindow;
        if(!doc || !win) return;
        const field=doc.getElementById(COMMENT_ID) || Array.from(doc.querySelectorAll('textarea')).find(el=>{
          const label=el.id && doc.querySelector('label[for="'+CSS.escape(el.id)+'"]');
          return /comment/i.test([el.name,el.placeholder,el.getAttribute('aria-label'),label?.textContent].join(' '));
        });
        if(!field) return;
        if(observed!==field){
          if(observed) observed.removeEventListener('input',userEdit);
          observed=field; field.addEventListener('input',userEdit);
        }
        if(field.value && field.value!==text){ stop(); return; }
        if(field.value!==text) {
          const setter=Object.getOwnPropertyDescriptor(win.HTMLTextAreaElement.prototype,'value')?.set;
          if(setter)setter.call(field,text); else field.value=text;
          field.dispatchEvent(new win.Event('input',{bubbles:true}));
          field.dispatchEvent(new win.Event('change',{bubbles:true}));
        }
        if(field.value===text){
          note.textContent='Vehicle details added to Comments.';
          fallback.hidden=true;
          frame.hidden=false;
          if(!doc.documentElement.dataset.pcdjScrolled){
            const form=field.closest('form');
            if(form){form.scrollIntoView({block:'start',behavior:'instant'});doc.documentElement.dataset.pcdjScrolled='1';}
          }
        }
      } catch { /* form unavailable or cross-origin redirect: manual fallback stays visible */ }
      if(attempts>=40)stop();
    }
    const onload=()=>{attempts=0;fill();clearInterval(interval);interval=setInterval(fill,250);};
    frame.addEventListener('load',onload);
    frame.src=FORM_URL;
    // Loading failure or a provider-side change must not trap the shopper.
    const timeout=setTimeout(()=>{
      if(note.textContent==='Loading inquiry form…'){
        note.textContent='If the form does not appear, use Open inquiry form below.';
      }
    },7000);
    cleanup=()=>{stop();clearTimeout(timeout);frame.removeEventListener('load',onload);};
  }
  return {show};
}

  let inquiry=null;
  let focusFrame=null;
  const getApprovedFrame=event=>{
    for(const iframe of document.querySelectorAll('iframe[data-priority-inventory]')){
      if(event.source!==iframe.contentWindow)continue;
      try{
        const approvedOrigin=new URL(iframe.getAttribute('src'),document.baseURI).origin;
        if(event.origin===approvedOrigin && /^https?:/.test(event.origin))return iframe;
      }catch{}
    }
    return null;
  };
  window.addEventListener('message',event=>{
    const iframe=getApprovedFrame(event);
    if(!iframe || !event.data || typeof event.data!=='object')return;
    const data=event.data;
    if(data.type==='priority-cdjr:resize' && iframe.dataset.autoHeight==='true'){
      const h=Number(data.height);
      if(Number.isFinite(h) && h>=100 && h<=100000)iframe.style.height=Math.ceil(h)+'px';
      return;
    }
    if(data.type!=='priority-cdjr:open-inquiry')return;
    const v=data.vehicle;
    if(!v || typeof v.title!=='string'||v.title.length>180||typeof v.vin!=='string'||!/^[A-HJ-NPR-Z0-9]{17}$/.test(v.vin)
      ||typeof v.comments!=='string'||v.comments.length>500||!v.comments.includes(v.vin)||typeof data.requestId!=='string')return;
    if(!inquiry)inquiry=makeInquiryDialog();
    focusFrame=iframe;
    inquiry.show({title:v.title,vin:v.vin,comments:v.comments});
    event.source.postMessage({type:'priority-cdjr:inquiry-opened',requestId:data.requestId},event.origin);
  });
})();
