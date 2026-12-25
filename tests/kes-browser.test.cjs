const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const root=path.resolve(__dirname,'..')
let originDown=false
const server=http.createServer((req,res)=>{
  if(originDown)return req.socket.destroy()
  const pathname=new URL(req.url,'http://localhost').pathname
  const file=path.join(root,pathname+(pathname.endsWith('/')?'index.html':''))
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return res.writeHead(404).end()
  res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webp':'image/webp','.woff':'font/woff'})[path.extname(file)]||'application/octet-stream')
  res.end(fs.readFileSync(file))
})
server.listen(0,'127.0.0.1',async()=>{
  const safari=process.env.WEBKIT==='1'
  const browser=safari?await webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM})
  try{
    const base='http://127.0.0.1:'+server.address().port+'/'
    fs.mkdirSync('shots',{recursive:true})
    for(const [width,height,mode] of safari?[[390,844,0]]:[[390,844,0],[320,568,1],[412,915,2],[1366,900,0]]){
      const ctx=await browser.newContext({viewport:{width,height},isMobile:width<800,hasTouch:width<800,reducedMotion:'reduce',permissions:safari?[]:['clipboard-write','clipboard-read']})
      await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
      const p=await ctx.newPage(),errors=[]
      p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
      p.setDefaultTimeout(3500)
      const shot=async id=>{await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'shots/'+(safari?'wk-':'')+width+'-'+id+'.jpg',quality:77,fullPage:true})}
      const el=id=>p.locator('dialog[open] [data-do="'+id+'"],body:not(:has(dialog[open])) main [data-do="'+id+'"]').first()
      const check=async id=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width+' '+id)
      const act=async(...ids)=>{for(const id of ids){await el(id).click();await check(id)}}
      await p.goto(base);await shot('hub')
      await p.locator('[href="kes/"]').click()
      await p.getByText('Jom investigate').waitFor();await act('mode:'+mode);await shot('start');await act('start');await shot('overview');await act('help')
      for(let j=0;j<[4,2,0][mode];j++)await act('hint')
      assert.equal(await el('hint').count(),0)
      await act('close','list');await shot('list')
      await p.getByText('Lab report',{exact:true}).waitFor();await act('doc:0','zoom:0','close','pin:0','pin:0','pin:0','compare:0','pickDoc:1')
      await shot('compare')
      await act('zoom:1','close','compare','pickDoc:0','pickDoc:0','list','doc:4','present:4','showTo:0','person:0','ask:0','challenge:0','give:1','person:0','challenge:0','give:4','doc:5')
      await act('sus','person:1','ask:3','ask:4','ask:5');await shot('interview');await act('person:2','ask:6','ask:7','ask:8')
      if(mode===2)await act('challenge:2','give:5','close')
      await act('person:0','ask:1','ask:2','list','doc:2')
      await shot('photo')
      if(mode===0)await act('pair:2')
      await act('list','doc:3','zoom:3','close','board','format','auto','auto','mark:0','mark:0','undo','redo')
      assert((await el('mark:0').textContent()).includes('✓'))
      await act('section:1','mark:9','clear','section:2','section:0','timeline','ref:4','close','board')
      await p.locator('#notes').fill('Catatan <ujian>')
      await p.reload()
      assert.equal(await p.locator('#notes').inputValue(),'Catatan <ujian>')
      await shot('board')
      await act('home','start','accuse','who:0','choose:3','choose:6','submit','close','who:1','choose:5','choose:8')
      await shot('accuse');await act('submit')
      await p.getByText('Ngam! You cracked it.').waitFor()
      await shot('end');await act('share')
      const msg=await p.locator('dialog a').getAttribute('href')
      assert(!/Lina|yellow|right/i.test(msg))
      await act(safari?'close':'copy','reset','close','home','start','reset','confirm','start','accuse','who:0','choose:4','choose:7','submit','spoil','reveal')
      await p.getByText('Here’s what happened.').waitFor()
      await p.evaluate(()=>Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise((_,fail)=>setTimeout(()=>fail(Error('Offline cache not ready')),8000))]))
      if(safari){
        // Simulate actual origin failure instead of using WebKit automation offline mode.
        await ctx.unrouteAll()
        originDown=true
      }else await ctx.setOffline(true)
      await p.reload()
      await p.getByText('Here’s what happened.').waitFor()
      assert.deepEqual(errors,[])
      console.log('PASS '+width+' mobile/desktop, hints, interviews, board, storage, accusation, share, offline')
      await ctx.close()
    }
  }catch(e){console.error(e);process.exitCode=1}finally{await browser.close();server.close()}
})
