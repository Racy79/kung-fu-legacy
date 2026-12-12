import { NextRequest, NextResponse } from 'next/server'
import { addNote, APPRENTICE_STATUS, apprenticeStoreEnabled, readApprentices } from '@/lib/automation/apprentices'
import { practiceNoteEmail } from '@/lib/automation/apprenticeEmails'
import { sendEmail } from '@/lib/automation/emails'
import { isSignedIn, notSignedIn, redirectTo, sameOrigin, sifuPage } from '@/lib/automation/sifuPage'
import { escapeHtml, firstName, nowCentral } from '@/lib/automation/text'
import { draftFromAudio } from '@/lib/automation/voiceNote'

// Practice note after a class (spec Block 2).
// Rafael records himself; the AI writes a draft from his words only; he reads
// it, edits if he wants, and presses Send. Nothing is sent without that press.
// The recording is never saved: it goes to the AI once and is forgotten.

const MAX_AUDIO_BASE64 = 12_000_000 // about 6 minutes of 16 kHz mono WAV

// The browser records in whatever format the phone uses, then converts it to
// a small WAV (16 kHz, mono) so every AI model can read it.
const RECORDER_JS = `
var rec,chunks=[],stream,timer,secs=0;
var btn=document.getElementById('rec'),st=document.getElementById('status'),ta=document.getElementById('note'),who=document.getElementById('who');
function say(t){st.textContent=t}
btn.onclick=async function(){
  if(rec&&rec.state==='recording'){rec.stop();return}
  if(!who.value){say('Choose the apprentice first.');return}
  try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){say('The microphone is blocked. Allow it for this site, or type the note instead.');return}
  chunks=[];rec=new MediaRecorder(stream);
  rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data)};
  rec.onstop=async function(){
    clearInterval(timer);stream.getTracks().forEach(function(t){t.stop()});
    btn.textContent='Record';btn.className='dark';btn.disabled=true;say('Writing the draft…');
    try{
      var buf=await new Blob(chunks).arrayBuffer();
      var ctx=new (window.AudioContext||window.webkitAudioContext)();
      var audio=await ctx.decodeAudioData(buf);ctx.close&&ctx.close();
      var rate=16000,len=Math.ceil(audio.duration*rate);
      var off=new OfflineAudioContext(1,len,rate),src=off.createBufferSource();
      src.buffer=audio;src.connect(off.destination);src.start();
      var pcm=(await off.startRendering()).getChannelData(0);
      var wav=new DataView(new ArrayBuffer(44+pcm.length*2));
      function s(o,t){for(var i=0;i<t.length;i++)wav.setUint8(o+i,t.charCodeAt(i))}
      s(0,'RIFF');wav.setUint32(4,36+pcm.length*2,true);s(8,'WAVEfmt ');wav.setUint32(16,16,true);
      wav.setUint16(20,1,true);wav.setUint16(22,1,true);wav.setUint32(24,rate,true);wav.setUint32(28,rate*2,true);
      wav.setUint16(32,2,true);wav.setUint16(34,16,true);s(36,'data');wav.setUint32(40,pcm.length*2,true);
      for(var i=0;i<pcm.length;i++){var v=Math.max(-1,Math.min(1,pcm[i]));wav.setInt16(44+i*2,v<0?v*0x8000:v*0x7fff,true)}
      var bytes=new Uint8Array(wav.buffer),bin='';for(var j=0;j<bytes.length;j+=32768)bin+=String.fromCharCode.apply(null,bytes.subarray(j,j+32768));
      var res=await fetch('/sifu/note',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:who.value,audio:btoa(bin)})});
      var out=await res.json();
      if(out.error){say(out.error)}else{ta.value=out.draft;say('Draft ready. Read it, change anything you like, then press Send.');
        document.getElementById('heard').textContent=out.transcript;document.getElementById('heardbox').style.display='block'}
    }catch(e){say('Something went wrong with the recording. You can type the note instead.')}
    btn.disabled=false;
  };
  rec.start();secs=0;btn.textContent='Stop';btn.className='';say('Recording… 0:00');
  timer=setInterval(function(){secs++;say('Recording… '+Math.floor(secs/60)+':'+('0'+secs%60).slice(-2));if(secs>=300)rec.stop()},1000);
};
document.getElementById('send').onsubmit=function(){if(!ta.value.trim()){say('The note is empty.');return false}
  return confirm('Send this note to '+who.options[who.selectedIndex].text+'?')};
`

async function page(message = '', error = '', keep = { id: '', note: '' }) {
  const active = (await readApprentices()).filter((a) => a.status === APPRENTICE_STATUS.active)
  if (!active.length) return sifuPage('/sifu/note', 'Practice note', '<p>No active apprentices yet.</p>')
  const options = active.map((a) => `<option value="${escapeHtml(a.id)}"${a.id === keep.id ? ' selected' : ''}>${escapeHtml(a.name)}</option>`).join('')
  return sifuPage(
    '/sifu/note',
    'Practice note',
    `${message ? `<div class="ok">${escapeHtml(message)}</div>` : ''}${error ? `<div class="warn">${escapeHtml(error)}</div>` : ''}
    <form method="POST" id="send">
      <label>Apprentice</label>
      <select name="id" id="who" required>${active.length === 1 ? '' : '<option value="">Choose…</option>'}${options}</select>
      <p class="muted">Tap Record and talk as you would to him: what you saw, and the one thing to work on. Tap Stop when done.</p>
      <p class="row"><button type="button" class="dark" id="rec">Record</button><span class="muted" id="status"></span></p>
      <label>The note he will receive (you can type or edit here)</label>
      <textarea name="note" id="note">${escapeHtml(keep.note)}</textarea>
      <div id="heardbox" style="display:none" class="muted"><p><strong>What you said:</strong></p><p id="heard"></p></div>
      <p class="muted">He receives it as “Your practice this week”, with your signature. Nothing is sent until you press Send.</p>
      <p><button type="submit">Send</button></p>
    </form>
    <script>${RECORDER_JS}</script>`,
  )
}

export async function GET(req: NextRequest) {
  if (!isSignedIn(req)) return notSignedIn(req)
  if (!apprenticeStoreEnabled()) return sifuPage('/sifu/note', 'Practice note', '<div class="warn">The Google Sheet is not connected on the server.</div>')
  const sent = req.nextUrl.searchParams.get('sent')
  return page(sent ? `Sent to ${sent}. It is saved in the Practice notes tab.` : '')
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return new NextResponse('Forbidden', { status: 403 })
  if (!isSignedIn(req)) return notSignedIn(req)

  // The recording, sent by the page's script: return a draft, send nothing.
  if ((req.headers.get('content-type') || '').includes('application/json')) {
    try {
      const { id, audio } = (await req.json()) as { id?: string; audio?: string }
      if (!audio || audio.length > MAX_AUDIO_BASE64) return NextResponse.json({ error: 'The recording is empty or too long (5 minutes at most).' })
      const a = (await readApprentices()).find((x) => x.id === id)
      if (!a) return NextResponse.json({ error: 'Choose the apprentice first.' })
      const result = await draftFromAudio(audio, firstName(a.name))
      if (!result.draft) return NextResponse.json({ error: 'No words were heard. Please try again, closer to the phone.' })
      return NextResponse.json(result)
    } catch (err) {
      console.error('Voice draft failed:', err)
      return NextResponse.json({ error: 'The draft could not be written just now. You can type the note instead.' })
    }
  }

  // Rafael pressed Send.
  const f = await req.formData()
  const note = String(f.get('note') || '').trim().slice(0, 6000)
  const a = (await readApprentices()).find((x) => x.id === String(f.get('id') || ''))
  if (!a || a.status !== APPRENTICE_STATUS.active) return page('', 'Choose an active apprentice.', { id: '', note })
  if (!note) return page('', 'The note is empty.')
  try {
    await sendEmail(practiceNoteEmail(a, note))
  } catch (err) {
    console.error('Practice note email failed:', err)
    return page('', 'The note could not be sent just now. Nothing was sent; your words are kept below, please try again.', { id: a.id, note })
  }
  try {
    await addNote({ sent: nowCentral(), apprenticeId: a.id, name: a.name, note })
  } catch (err) {
    console.error('Saving the practice note failed:', err)
  }
  return redirectTo(req, `/sifu/note?sent=${encodeURIComponent(firstName(a.name))}`)
}
