import asyncio, json, subprocess, os
import edge_tts
lines = json.loads(subprocess.check_output(['node','-e',"import('./js/data.js').then(m=>console.log(JSON.stringify(m.NARRATION)))"]))
async def one(k,t):
    out=f'audio/{k}.mp3'
    if os.path.exists(out): return
    c=edge_tts.Communicate(t.replace('₹','rupees '),'en-IN-NeerjaNeural',rate='-4%',pitch='+12Hz')
    await c.save(out)
async def main():
    for k,t in lines.items():
        for i in range(3):
            try: await one(k,t); break
            except Exception as e: print('retry',k,e)
asyncio.run(main())
print(len(os.listdir('audio')))
