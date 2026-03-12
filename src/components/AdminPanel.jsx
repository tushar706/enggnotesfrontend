import { useState, useRef, useCallback } from 'react'
import { api } from '../services/api'
import './AdminPanel.css'

let _id = 9000
const nid = () => ++_id

// ── Cloudinary credentials (saved in browser) ─────────────────────────────
const getCreds = () => ({
  cloudName:    localStorage.getItem('cld_cloud')  || '',
  uploadPreset: localStorage.getItem('cld_preset') || '',
})
const saveCreds = (cn, up) => {
  localStorage.setItem('cld_cloud',  cn)
  localStorage.setItem('cld_preset', up)
}

// ── Upload one file to Cloudinary ─────────────────────────────────────────
async function uploadToCloudinary(file, cloudName, uploadPreset, onProgress) {
  const fd = new FormData()
  fd.append('file', file)
  fd.append('upload_preset', uploadPreset)
  fd.append('folder', 'enggnotes')

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`)
    xhr.upload.onprogress = e => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      if (xhr.status === 200) {
        const d = JSON.parse(xhr.responseText)
        resolve({ url: d.secure_url, publicId: d.public_id })
      } else {
        const e = JSON.parse(xhr.responseText)
        reject(new Error(e?.error?.message || 'Upload failed'))
      }
    }
    xhr.onerror = () => reject(new Error('Network error'))
    xhr.send(fd)
  })
}

// ─────────────────────────────────────────────────────────────────────────────
export default function AdminPanel({ db, setDb, onBack }) {
  const [unlocked, setUnlocked] = useState(false)
  const [pwd, setPwd]           = useState('')
  const [pwdErr, setPwdErr]     = useState('')
  const [sel, setSel]           = useState({ bId: null, chId: null, tpId: null })
  const [modal, setModal]       = useState(null)
  const [toast, setToast]       = useState('')
  const [tab, setTab]           = useState('tree')

  const boom = msg => { setToast(msg); setTimeout(() => setToast(''), 2500) }
  const B  = db.find(b => b.id === sel.bId)
  const CH = B?.chapters.find(c => c.id === sel.chId)
  const TP = CH?.topics.find(t => t.id === sel.tpId)
  const refresh = async () => {
    try {
      const res = await api.getBranches()
      setDb(res.data || [])
    } catch(e) { boom('❌ Refresh failed: ' + e.message) }
  }

  const ops = {
    addB:  async (n,i,c) => { try { await api.createBranch(n,i,c); await refresh(); boom(`"${n}" added ✓`) } catch(e) { boom('❌ '+e.message) } },
    editB: async (id,n,i,c) => { try { await api.updateBranch(id,n,i,c); await refresh(); boom('Updated ✓') } catch(e) { boom('❌ '+e.message) } },
    delB:  async (id) => { try { await api.deleteBranch(id); await refresh(); setSel({bId:null,chId:null,tpId:null}); boom('Deleted') } catch(e) { boom('❌ '+e.message) } },
    addCh: async (bId,n) => { try { await api.createChapter(n,bId); await refresh(); boom('Chapter added ✓') } catch(e) { boom('❌ '+e.message) } },
    editCh: async (bId,chId,n) => { try { await api.updateChapter(chId,n,bId); await refresh(); boom('Updated ✓') } catch(e) { boom('❌ '+e.message) } },
    delCh: async (bId,chId) => { try { await api.deleteChapter(chId); await refresh(); setSel(p=>({...p,chId:null,tpId:null})); boom('Deleted') } catch(e) { boom('❌ '+e.message) } },
    addTp: async (bId,chId,n) => { try { await api.createTopic(n,chId); await refresh(); boom('Topic added ✓') } catch(e) { boom('❌ '+e.message) } },
    editTp: async (bId,chId,tId,n) => { try { await api.updateTopic(tId,n,chId); await refresh(); boom('Updated ✓') } catch(e) { boom('❌ '+e.message) } },
    delTp: async (bId,chId,tId) => { try { await api.deleteTopic(tId); await refresh(); setSel(p=>({...p,tpId:null})); boom('Deleted') } catch(e) { boom('❌ '+e.message) } },
    addN:  async (bId,chId,tId,title,content,images) => { try { await api.createNote(title,content,tId,images); await refresh(); boom('Note published ✓') } catch(e) { boom('❌ '+e.message) } },
    editN: async (bId,chId,tId,nId,title,content,images) => { try { await api.updateNote(nId,title,content,tId,images); await refresh(); boom('Note updated ✓') } catch(e) { boom('❌ '+e.message) } },
    delN:  async (bId,chId,tId,nId) => { try { await api.deleteNote(nId); await refresh(); boom('Deleted') } catch(e) { boom('❌ '+e.message) } },
  }

  const tryLogin = async () => {
    try {
      await api.login('admin', pwd)
      setUnlocked(true)
      setPwdErr('')
    } catch(e) {
      setPwdErr('Wrong password!')
    }
  }

  if (!unlocked) return (
    <div className="ap-gate">
      <div className="gate-box">
        <div className="gate-ico">⚙️</div>
        <h2>Admin Panel</h2>
        <p>Enter password to continue</p>
        <input autoFocus type="password" placeholder="Password"
          value={pwd} className={pwdErr ? 'err' : ''}
          onChange={e=>{setPwd(e.target.value);setPwdErr('')}}
          onKeyDown={e=>e.key==='Enter'&&tryLogin()} />
        {pwdErr && <div className="gate-err">{pwdErr}</div>}
        <div className="gate-btns">
          <button onClick={onBack}>← Back</button>
          <button className="prim" onClick={tryLogin}>Enter</button>
        </div>
      </div>
    </div>
  )

  const jsonOut = () => !TP
    ? '// Select a topic to export'
    : JSON.stringify({branch:B.name,branch_id:B.id,chapter:CH.name,chapter_id:CH.id,topic:TP.name,topic_id:TP.id,notes:TP.notes},null,2)

  return (
    <div className="ap-root">
      {toast && <div className="ap-toast">{toast}</div>}
      {modal && <NoteModal modal={modal} close={()=>setModal(null)} ops={ops} boom={boom} />}

      <header className="ap-header">
        <span className="ap-logo">⚙ EnggNotesHub <span className="ap-chip">Admin</span></span>
        <button className="ap-back" onClick={onBack}>← View Site</button>
      </header>

      <div className="ap-tabs">
        {[['tree','📝 Content'],['json','{ } JSON'],['settings','☁️ Cloudinary'],['guide','📋 Guide']].map(([k,l])=>(
          <button key={k} className={`ap-tab${tab===k?' on':''}`} onClick={()=>setTab(k)}>{l}</button>
        ))}
      </div>

      {tab==='tree' && (
        <div className="ap-layout">
          <div className="ap-tree">
            <div className="ap-ph">
              <span>Structure</span>
              <button className="ap-ico" onClick={()=>setModal({type:'addB'})}>+</button>
            </div>
            {db.map(b=>(
              <div key={b.id}>
                <div className={`ap-row${sel.bId===b.id?' on':''}`}
                  style={sel.bId===b.id?{borderLeftColor:b.color}:{}}
                  onClick={()=>setSel({bId:b.id,chId:null,tpId:null})}>
                  <span>{b.icon} {b.name}</span>
                  <div className="ap-ra">
                    <button className="ap-mini" onClick={e=>{e.stopPropagation();setModal({type:'editB',data:b})}}>✏</button>
                    <button className="ap-mini d" onClick={e=>{e.stopPropagation();ops.delB(b.id)}}>🗑</button>
                    <button className="ap-mini" onClick={e=>{e.stopPropagation();setModal({type:'addCh',bId:b.id})}}>+ch</button>
                  </div>
                </div>
                {sel.bId===b.id && b.chapters.map(ch=>(
                  <div key={ch.id}>
                    <div className={`ap-row ap-r2${sel.chId===ch.id?' on':''}`}
                      onClick={()=>setSel(p=>({...p,chId:ch.id,tpId:null}))}>
                      <span>📖 {ch.name}</span>
                      <div className="ap-ra">
                        <button className="ap-mini" onClick={e=>{e.stopPropagation();setModal({type:'editCh',data:ch,bId:b.id})}}>✏</button>
                        <button className="ap-mini d" onClick={e=>{e.stopPropagation();ops.delCh(b.id,ch.id)}}>🗑</button>
                        <button className="ap-mini" onClick={e=>{e.stopPropagation();setModal({type:'addTp',bId:b.id,chId:ch.id})}}>+tp</button>
                      </div>
                    </div>
                    {sel.chId===ch.id && ch.topics.map(tp=>(
                      <div key={tp.id}
                        className={`ap-row ap-r3${sel.tpId===tp.id?' on':''}`}
                        style={sel.tpId===tp.id?{borderLeftColor:'#a78bfa',color:'#c4b5fd'}:{}}
                        onClick={()=>setSel(p=>({...p,tpId:tp.id}))}>
                        <span>• {tp.name}</span>
                        <div className="ap-ra">
                          <button className="ap-mini" onClick={e=>{e.stopPropagation();setModal({type:'editTp',data:tp,bId:b.id,chId:ch.id})}}>✏</button>
                          <button className="ap-mini d" onClick={e=>{e.stopPropagation();ops.delTp(b.id,ch.id,tp.id)}}>🗑</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="ap-notes">
            {TP ? (<>
              <div className="ap-ph">
                <span>Notes — <b>{TP.name}</b></span>
                <button className="ap-btn prim" onClick={()=>setModal({type:'addN',bId:sel.bId,chId:sel.chId,tpId:sel.tpId})}>+ Add Note</button>
              </div>
              {TP.notes.length===0 && <div className="ap-empty">No notes yet — click "+ Add Note"</div>}
              {TP.notes.map(n=>(
                <div key={n.id} className="ap-nrow">
                  <div className="ap-nnum" style={{background:B?.color}}>{n.displayOrder}</div>
                  <div style={{flex:1,minWidth:0}}>
                    <div className="ap-ntitle">{n.title}</div>
                    <div className="ap-nprev">{n.content?.replace(/<[^>]+>/g,'').slice(0,90)}…</div>
                    {n.images?.length>0 && (
                      <div className="ap-nimg-row">
                        {n.images.slice(0,4).map((img,i)=>(
                          <img key={i} src={img.url} alt={img.caption} className="ap-nthumb" title={img.caption}/>
                        ))}
                        <span className="ap-nimg-count">🖼 {n.images.length} image{n.images.length>1?'s':''}</span>
                      </div>
                    )}
                  </div>
                  <div className="ap-ra" style={{opacity:1,flexShrink:0}}>
                    <button className="ap-mini" onClick={()=>setModal({type:'editN',data:n,bId:sel.bId,chId:sel.chId,tpId:sel.tpId})}>✏</button>
                    <button className="ap-mini d" onClick={()=>ops.delN(sel.bId,sel.chId,sel.tpId,n.id)}>🗑</button>
                  </div>
                </div>
              ))}
            </>) : <div className="ap-empty">← Select a topic to manage its notes.</div>}
          </div>
        </div>
      )}

      {tab==='json' && (
        <div className="ap-pad">
          <p className="ap-hint">Select a topic in Content tab then copy the JSON below.</p>
          <div className="ap-btabs">
            {db.map(b=>(<button key={b.branch_id} className={`ap-tab${sel.bId===b.branch_id?' on':''}`}
              onClick={()=>{const ch=b.chapters[0];setSel({bId:b.branch_id,chId:ch?.chapter_id,tpId:ch?.topics[0]?.topic_id})}}>{b.icon} {b.branch}</button>))}
          </div>
          {B && <div className="ap-btabs">
            {B.chapters.flatMap(ch=>ch.topics.map(t=>(<button key={t.topic_id}
              className={`ap-tab${sel.tpId===t.topic_id?' on':''}`}
              onClick={()=>setSel(p=>({...p,chId:ch.chapter_id,tpId:t.topic_id}))}>{t.topic}</button>)))}
          </div>}
          <pre className="ap-json">{jsonOut()}</pre>
        </div>
      )}

      {tab==='settings' && <CloudinarySettings boom={boom} />}

      {tab==='guide' && (
        <div className="ap-pad" style={{maxWidth:640}}>
          <h2 className="ap-guide-title">📋 Admin Guide</h2>
          {[
            ['1️⃣ Cloudinary Setup (1 baar)','☁️ Cloudinary tab pe jao → 3 steps follow karo → Cloud Name aur Preset daalo → Save. Sirf ek baar karna hai!'],
            ['2️⃣ Branch/Chapter/Topic','+ se branch add karo → +ch se chapter → +tp se topic.'],
            ['3️⃣ Note likhna','Topic select karo → "+ Add Note" → Title likho → Content likho → Scroll down → Images add karo → Publish.'],
            ['4️⃣ Image Upload karna','📷 wale box pe click karo → apne phone ya computer se photo select karo → Cloudinary pe automatically upload hoga → Caption likho.'],
            ['5️⃣ Image Reorder karna','Images upload hone ke baad, ⠿ handle ko drag karke order change karo. Jo order yahaan dikhega, wahi students ko dikhega.'],
            ['6️⃣ Formula likhna','Content mein: <span class="formula">ΔU = Q − W</span> → golden box mein dikhega.'],
            ['7️⃣ Image Tips','White paper pe likha diagram clearly photo lo. Natural light best hai. 10MB tak ka file accept hota hai.'],
          ].map(([t,b])=>(
            <div key={t} className="ap-guide-card">
              <div className="ap-gc-title">{t}</div>
              <div className="ap-gc-body">{b}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Cloudinary Settings ───────────────────────────────────────────────────────
function CloudinarySettings({ boom }) {
  const creds = getCreds()
  const [cn,  setCn]  = useState(creds.cloudName)
  const [up,  setUp]  = useState(creds.uploadPreset)
  const [testing, setTesting]   = useState(false)
  const [testResult, setTestResult] = useState(null) // 'success' | 'fail: msg'

  const save = () => {
    if (!cn.trim() || !up.trim()) { boom('⚠️ Dono fields bharo!'); return }
    saveCreds(cn.trim(), up.trim())
    boom('✅ Credentials save ho gaye!')
    setTestResult(null)
  }

  const test = async () => {
    if (!cn.trim() || !up.trim()) { boom('⚠️ Pehle credentials save karo!'); return }
    setTesting(true); setTestResult(null)
    // tiny 1×1 PNG as test
    const b64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
    const blob = await fetch(b64).then(r=>r.blob())
    const file = new File([blob], 'test.png', {type:'image/png'})
    try {
      await uploadToCloudinary(file, cn.trim(), up.trim(), ()=>{})
      setTestResult('success')
    } catch(e) {
      setTestResult('fail: ' + e.message)
    }
    setTesting(false)
  }

  return (
    <div className="ap-pad" style={{maxWidth:600}}>
      <h2 className="ap-guide-title">☁️ Cloudinary Setup</h2>
      <p style={{color:'#6e7681',fontSize:13,marginBottom:20}}>
        Cloudinary ek free image hosting service hai. Ek baar setup karo, phir images directly admin panel se upload kar sakte ho — koi server chahiye nahi.
      </p>

      <div className="cld-steps">
        <div className="cld-step">
          <div className="cld-step-num">1</div>
          <div>
            <div className="cld-step-title">Free Account Banao</div>
            <div className="cld-step-body">
              <a href="https://cloudinary.com/users/register_free" target="_blank" rel="noreferrer" className="cld-link">
                👉 cloudinary.com pe click karo
              </a>{' '}→ Sign Up Free → Email verify karo → Login karo
            </div>
          </div>
        </div>

        <div className="cld-step">
          <div className="cld-step-num">2</div>
          <div>
            <div className="cld-step-title">Cloud Name Dhundo</div>
            <div className="cld-step-body">
              Dashboard pe login karo → Top-left corner mein <strong>"Cloud Name"</strong> dikhega<br/>
              Example: <code className="cld-code">my-notes-2024</code> → woh copy karo
            </div>
          </div>
        </div>

        <div className="cld-step">
          <div className="cld-step-num">3</div>
          <div>
            <div className="cld-step-title">Upload Preset Banao</div>
            <div className="cld-step-body">
              Dashboard → <strong>Settings (⚙️)</strong> → <strong>Upload</strong> tab → scroll karo →{' '}
              <strong>"Add upload preset"</strong> click karo<br/>
              → <strong>Signing mode: Unsigned</strong> select karo → <strong>Save Preset</strong><br/>
              → Jo <strong>Preset name</strong> dikhega (e.g. <code className="cld-code">ml_default</code>) → woh copy karo
            </div>
          </div>
        </div>
      </div>

      <div className="cld-form">
        <div className="cld-field">
          <label className="ap-lbl">Cloud Name</label>
          <input className="ap-inp" value={cn} onChange={e=>setCn(e.target.value)} placeholder="e.g. my-notes-2024"/>
        </div>
        <div className="cld-field">
          <label className="ap-lbl">Upload Preset Name</label>
          <input className="ap-inp" value={up} onChange={e=>setUp(e.target.value)} placeholder="e.g. ml_default"/>
        </div>
        <div style={{display:'flex',gap:10}}>
          <button className="ap-btn prim" onClick={save} style={{flex:1}}>💾 Save</button>
          <button className="ap-btn ghost" onClick={test} disabled={testing}>
            {testing ? '⏳ Testing…' : '🧪 Test Connection'}
          </button>
        </div>
        {testResult && (
          <div className={`cld-result ${testResult==='success'?'ok':'fail'}`}>
            {testResult==='success'
              ? '✅ Sab kuch sahi hai! Ab images upload kar sakte ho.'
              : `❌ Error: ${testResult.replace('fail: ','')}\n\nCheck karo: Cloud Name sahi hai? Preset "Unsigned" hai? Preset name bilkul wahi hai jo Cloudinary pe likha hai?`
            }
          </div>
        )}
      </div>

      <div className="cld-note">
        🔐 Ye credentials sirf tumhare browser mein save hote hain (localStorage). Free plan: 25GB storage + 25GB bandwidth/month — bahut zyada hai normal use ke liye.
      </div>
    </div>
  )
}

// ── Note Modal with Cloudinary upload + drag-to-reorder ───────────────────────
function NoteModal({ modal, close, ops, boom }) {
  const [f1,   setF1]  = useState(modal.data?.branch||modal.data?.chapter||modal.data?.topic||modal.data?.title||'')
  const [f2,   setF2]  = useState(modal.data?.icon||'')
  const [f3,   setF3]  = useState(modal.data?.color||'#f59e0b')
  const [cnt,  setCnt] = useState(modal.data?.content||'')
  const [imgs, setImgs]= useState(modal.data?.images||[])
  const [dropOver, setDropOver] = useState(false)
  const [dragIdx, setDragIdx]   = useState(null)
  const fileRef    = useRef(null)
  const reorderRef = useRef(null)

  const isB = modal.type==='addB'||modal.type==='editB'
  const isN = modal.type==='addN'||modal.type==='editN'
  const LABELS = {addB:'Add Branch',editB:'Edit Branch',addCh:'Add Chapter',editCh:'Edit Chapter',addTp:'Add Topic',editTp:'Edit Topic',addN:'Add Note',editN:'Edit Note'}

  // ── Upload files ─────────────────────────────────────────────────────────
  const handleFiles = useCallback(async (fileList) => {
    const creds = getCreds()
    if (!creds.cloudName || !creds.uploadPreset) {
      boom('⚠️ Pehle ☁️ Cloudinary tab mein credentials save karo!')
      return
    }
    const valid = ['image/jpeg','image/jpg','image/png','image/gif','image/webp','image/svg+xml']
    const files = Array.from(fileList).filter(f => {
      if (!valid.includes(f.type)) { boom(`❌ "${f.name}" — sirf images allowed hain`); return false }
      if (f.size > 10*1024*1024)  { boom(`❌ "${f.name}" — 10MB se bada hai`); return false }
      return true
    })
    for (const file of files) {
      const tmpId = `tmp_${Date.now()}_${Math.random()}`
      setImgs(p=>[...p, {id:tmpId, url:null, caption:file.name.replace(/\.[^/.]+$/,''), uploading:true, progress:0}])
      try {
        const res = await uploadToCloudinary(file, creds.cloudName, creds.uploadPreset,
          pct => setImgs(p=>p.map(i=>i.id===tmpId ? {...i, progress:pct} : i))
        )
        setImgs(p=>p.map(i=>i.id===tmpId ? {...i, url:res.url, uploading:false, progress:100} : i))
      } catch(err) {
        setImgs(p=>p.map(i=>i.id===tmpId ? {...i, uploading:false, error:err.message} : i))
        boom(`❌ Upload fail: ${err.message}`)
      }
    }
  }, [boom])

  const onDrop = e => { e.preventDefault(); setDropOver(false); handleFiles(e.dataTransfer.files) }
  const removeImg = id => setImgs(p=>p.filter(i=>i.id!==id))
  const setCaption = (id,v) => setImgs(p=>p.map(i=>i.id===id?{...i,caption:v}:i))

  // ── Drag to reorder ──────────────────────────────────────────────────────
  const onReorderStart = (e, idx) => {
    reorderRef.current = idx; setDragIdx(idx)
    e.dataTransfer.effectAllowed = 'move'
  }
  const onReorderOver = (e, idx) => {
    e.preventDefault()
    const from = reorderRef.current
    if (from==null || from===idx) return
    setImgs(p => {
      const a = [...p]; const [m] = a.splice(from,1); a.splice(idx,0,m)
      reorderRef.current = idx; return a
    })
  }
  const onReorderEnd = () => { reorderRef.current=null; setDragIdx(null) }

  // ── Submit ───────────────────────────────────────────────────────────────
  const submit = () => {
    if (!f1.trim()) return
    if (imgs.some(i=>i.uploading)) { boom('⏳ Images abhi upload ho rahi hain, thoda ruko…'); return }
    const clean = imgs.filter(i=>i.url && !i.error)
    const t = modal.type
    if(t==='addB')  ops.addB(f1,f2||'📚',f3)
    else if(t==='editB')  ops.editB(modal.data.branch_id,f1,f2||modal.data.icon,f3)
    else if(t==='addCh')  ops.addCh(modal.bId,f1)
    else if(t==='editCh') ops.editCh(modal.bId,modal.data.chapter_id,f1)
    else if(t==='addTp')  ops.addTp(modal.bId,modal.chId,f1)
    else if(t==='editTp') ops.editTp(modal.bId,modal.chId,modal.data.topic_id,f1)
    else if(t==='addN')   ops.addN(modal.bId,modal.chId,modal.tpId,f1,cnt,clean)
    else if(t==='editN')  ops.editN(modal.bId,modal.chId,modal.tpId,modal.data.id,f1,cnt,clean)
    close()
  }

  const creds = getCreds()
  const cldReady = creds.cloudName && creds.uploadPreset

  return (
    <div className="ap-ovl" onClick={close}>
      <div className="ap-mod ap-mod-wide" onClick={e=>e.stopPropagation()}>
        <div className="ap-modh">
          <span>{LABELS[modal.type]}</span>
          <button className="ap-modx" onClick={close}>✕</button>
        </div>
        <div className="ap-modbody">

          <label className="ap-lbl">Title / Name</label>
          <input className="ap-inp" value={f1} onChange={e=>setF1(e.target.value)} autoFocus
            onKeyDown={e=>e.key==='Enter'&&!isN&&submit()}
            placeholder={isN?'e.g. "Bending Moment Diagram"':'Name'}/>

          {isB && <>
            <label className="ap-lbl">Icon (emoji)</label>
            <input className="ap-inp" value={f2} onChange={e=>setF2(e.target.value)} placeholder="e.g. ⚙️"/>
            <label className="ap-lbl">Color</label>
            <div style={{display:'flex',gap:8,alignItems:'center'}}>
              <input className="ap-inp" value={f3} onChange={e=>setF3(e.target.value)} style={{flex:1}}/>
              <input type="color" value={f3} onChange={e=>setF3(e.target.value)} style={{width:38,height:36,border:'none',borderRadius:6,cursor:'pointer'}}/>
            </div>
          </>}

          {isN && <>
            <label className="ap-lbl">
              Content
              <span style={{fontWeight:400,fontSize:11,textTransform:'none',letterSpacing:0,color:'#475569'}}>
                {' '}(formula: &lt;span class="formula"&gt;ΔU=Q-W&lt;/span&gt;)
              </span>
            </label>
            <textarea className="ap-ta" rows={6} value={cnt} onChange={e=>setCnt(e.target.value)}
              placeholder={'Write notes here...\n\nFormula example:\n<span class="formula">ΔU = Q − W</span>'}/>
            {cnt && <>
              <div className="ap-pvw-label">👁 Preview:</div>
              <div className="ap-pvw" dangerouslySetInnerHTML={{__html:cnt}}/>
            </>}

            {/* ─ IMAGE SECTION ─ */}
            <div className="img-sec-title">
              🖼️ Images / Diagrams
              {imgs.length>0 && <span className="img-count-badge">{imgs.filter(i=>i.url).length} uploaded</span>}
            </div>

            {!cldReady && (
              <div className="cld-warn">
                ⚠️ Cloudinary setup nahi hua. Pehle <strong>Admin → ☁️ Cloudinary</strong> tab mein credentials save karo, tabhi images upload hogi.
              </div>
            )}

            {/* Drop zone */}
            <div
              className={`img-dropzone ${dropOver?'drag-over':''} ${!cldReady?'dz-disabled':''}`}
              onDragOver={e=>{if(!cldReady)return;e.preventDefault();setDropOver(true)}}
              onDragLeave={()=>setDropOver(false)}
              onDrop={onDrop}
              onClick={()=>cldReady && fileRef.current?.click()}
            >
              <input ref={fileRef} type="file" multiple accept="image/*"
                style={{display:'none'}} onChange={e=>handleFiles(e.target.files)}/>
              <div className="dz-ico">📷</div>
              <div className="dz-main">{cldReady ? 'Click karke image select karo' : 'Cloudinary setup ke baad available hoga'}</div>
              <div className="dz-hint">ya apne computer se drag karke yahan drop karo</div>
              <div className="dz-types">JPG · PNG · GIF · WEBP · SVG — Max 10MB</div>
              {dropOver && <div className="dz-overlay">Yahan drop karo! 📥</div>}
            </div>

            {/* Image cards */}
            {imgs.length>0 && (
              <div className="img-list">
                <div className="img-list-hdr">
                  <span>⠿ Drag karke images reorder karo</span>
                  <span>{imgs.filter(i=>i.url).length}/{imgs.length} uploaded</span>
                </div>
                {imgs.map((img,idx)=>(
                  <div key={img.id}
                    className={`img-item ${dragIdx===idx?'img-dragging':''} ${img.error?'img-err-state':''}`}
                    draggable={!img.uploading && !!img.url}
                    onDragStart={e=>onReorderStart(e,idx)}
                    onDragOver={e=>onReorderOver(e,idx)}
                    onDragEnd={onReorderEnd}
                  >
                    {/* Drag handle */}
                    <div className="img-handle" title="Drag to reorder">⠿</div>

                    {/* Thumb / status */}
                    <div className="img-thumb-box">
                      {img.uploading ? (
                        <div className="img-uploading">
                          <div className="upload-spinner"/>
                          <div className="upload-pct">{img.progress}%</div>
                          <div className="upload-bar"><div className="upload-fill" style={{width:`${img.progress}%`}}/></div>
                          <div className="upload-lbl">Uploading…</div>
                        </div>
                      ) : img.error ? (
                        <div className="img-err-box">
                          <div style={{fontSize:22}}>❌</div>
                          <div style={{fontSize:11,color:'#fca5a5',marginTop:4}}>{img.error}</div>
                        </div>
                      ) : (
                        <img src={img.url} alt={img.caption} className="img-thumb"/>
                      )}
                    </div>

                    {/* Meta */}
                    <div className="img-meta">
                      <div className="img-order-lbl">Image {idx+1}</div>
                      {img.url && !img.error && (<>
                        <label className="ap-lbl" style={{marginTop:6}}>Caption</label>
                        <input className="ap-inp" value={img.caption}
                          onChange={e=>setCaption(img.id,e.target.value)}
                          placeholder="e.g. Fig 1: Bending Moment Diagram"/>
                        <a href={img.url} target="_blank" rel="noreferrer" className="img-cld-link">☁️ Cloudinary pe dekho ↗</a>
                      </>)}
                    </div>

                    <button className="img-del" onClick={()=>removeImg(img.id)} title="Remove">✕</button>
                  </div>
                ))}
              </div>
            )}
          </>}

          <div className="ap-mod-btns">
            <button className="ap-btn ghost" onClick={close}>Cancel</button>
            <button className="ap-btn prim" onClick={submit}>
              {isN ? (imgs.some(i=>i.uploading) ? '⏳ Uploading…' : '📤 Publish') : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
